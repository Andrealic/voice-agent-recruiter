import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { z } from "zod";
import { check, checkData, db } from "./db.ts";
import { env, matchThreshold, maxCallsPerDay } from "./env.ts";
import { AppError } from "./errors.ts";
import { CandidateProfileSchema } from "./llm.ts";
import { playbookFor } from "./playbooks.ts";
import { truncate } from "./text.ts";
import { PreferencesSchema } from "./types.ts";

// Voice screening calls with an ElevenLabs agent, run in the browser over WebRTC.
// The agent itself (prompt, voice, data collection fields) is configured in the
// ElevenLabs dashboard. See docs/voice-agent.md.

let client: ElevenLabsClient | undefined;
const elevenlabs = () => (client ??= new ElevenLabsClient({ apiKey: env("ELEVENLABS_API_KEY") }));

export interface StartedCall {
  call_id: string;
  conversation_id: string;
  /** Pass to the ElevenLabs client SDK as `conversationToken` (WebRTC). */
  conversation_token: string;
  /** Pass to the ElevenLabs client SDK as `dynamicVariables`. */
  dynamic_variables: Record<string, string>;
}

/** Checks that the user may call about this job, then creates a call and a WebRTC token. */
export async function startCall(userId: string, jobId: string): Promise<StartedCall> {
  const profile = check(
    await db().from("profiles").select("parsed, preferences, consent_at").eq("user_id", userId).maybeSingle(),
  );
  if (!profile?.consent_at) throw new AppError(403, "consent_required");
  if (!profile.parsed) throw new AppError(409, "cv_required");

  const match = check(
    await db().from("matches").select("score, reason").eq("user_id", userId).eq("job_id", jobId).maybeSingle(),
  );
  if (!match || match.score < matchThreshold()) throw new AppError(403, "no_match");

  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const { count, error } = await db()
    .from("calls")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", startOfDay.toISOString());
  if (error) throw new Error(`Database error: ${error.message}`);
  if ((count ?? 0) >= maxCallsPerDay()) throw new AppError(429, "daily_call_limit");

  const job = check(
    await db()
      .from("jobs")
      .select("title, company_name, location, remote, description")
      .eq("id", jobId)
      .eq("active", true)
      .maybeSingle(),
  );
  if (!job) throw new AppError(404, "job_not_found");

  const candidate = CandidateProfileSchema.parse(profile.parsed);
  const preferences = PreferencesSchema.parse(profile.preferences ?? {});
  const playbook = playbookFor(job.title, candidate.seniority);

  const call = checkData(
    await db()
      .from("calls")
      .insert({ user_id: userId, job_id: jobId, playbook: `${playbook.role}:${playbook.level}` })
      .select("id")
      .single(),
  );
  let token: { token: string; conversationId: string };
  try {
    token = await elevenlabs().conversationalAi.conversations.getWebrtcToken({
      agentId: env("ELEVENLABS_AGENT_ID"),
    });
  } catch (error) {
    // Mark the call as failed so it does not stay "created" forever.
    await db().from("calls").update({ status: "failed", ended_at: new Date().toISOString() }).eq("id", call.id);
    throw error;
  }
  check(await db().from("calls").update({ conversation_id: token.conversationId }).eq("id", call.id));

  return {
    call_id: call.id,
    conversation_id: token.conversationId,
    conversation_token: token.token,
    dynamic_variables: {
      call_id: call.id,
      language: preferences.language,
      candidate_name: candidate.full_name ?? "",
      candidate_summary: `${candidate.headline} Skills: ${candidate.skills.slice(0, 15).join(", ")}.`,
      job_title: job.title,
      company_name: job.company_name,
      job_location: [job.location, job.remote ? "remote" : null].filter(Boolean).join(", "),
      job_description: truncate(job.description, 4000),
      match_reason: match.reason,
      screening_playbook: playbook.text,
    },
  };
}

// --- Post-call webhook

const PostCallData = z.object({
  conversation_id: z.string(),
  status: z.string().nullish(),
  transcript: z
    .array(
      z.object({
        role: z.string(),
        message: z.string().nullish(),
        time_in_call_secs: z.number().nullish(),
      }),
    )
    .nullish(),
  metadata: z.object({ call_duration_secs: z.number().nullish() }).nullish(),
  analysis: z
    .object({
      transcript_summary: z.string().nullish(),
      data_collection_results: z.record(z.string(), z.unknown()).nullish(),
      evaluation_criteria_results: z.record(z.string(), z.unknown()).nullish(),
    })
    .nullish(),
  conversation_initiation_client_data: z
    .object({ dynamic_variables: z.record(z.string(), z.unknown()).nullish() })
    .nullish(),
});

/**
 * Verifies the ElevenLabs signature and stores the result of a finished call.
 * Throws when the signature is invalid. Ignores event types other than post_call_transcription.
 */
export async function handleVoiceWebhook(rawBody: string, signature: string): Promise<{ handled: boolean }> {
  const event = await elevenlabs().webhooks.constructEvent(rawBody, signature, env("ELEVENLABS_WEBHOOK_SECRET"));
  if (event?.type !== "post_call_transcription") return { handled: false };

  const data = PostCallData.parse(event.data);
  const update = {
    status: data.status === "done" ? "done" : "failed",
    transcript: (data.transcript ?? []).map((turn) => ({
      role: turn.role,
      message: turn.message ?? "",
      time_in_call_secs: turn.time_in_call_secs ?? null,
    })),
    summary: data.analysis?.transcript_summary ?? null,
    data_collection: data.analysis?.data_collection_results ?? null,
    evaluation: data.analysis?.evaluation_criteria_results ?? null,
    duration_secs: data.metadata?.call_duration_secs ?? null,
    ended_at: new Date().toISOString(),
  };

  const updated = checkData(
    await db().from("calls").update(update).eq("conversation_id", data.conversation_id).select("id"),
  );
  if (updated.length > 0) return { handled: true };

  // Fallback: the conversation id from the token did not match. Use the call_id dynamic variable,
  // but only for a call that has no conversation yet.
  const callId = data.conversation_initiation_client_data?.dynamic_variables?.call_id;
  if (typeof callId !== "string") return { handled: false };
  const fallback = checkData(
    await db()
      .from("calls")
      .update({ ...update, conversation_id: data.conversation_id })
      .eq("id", callId)
      .is("conversation_id", null)
      .select("id"),
  );
  return { handled: fallback.length > 0 };
}
