import { check, checkData, db } from "./db.ts";
import { CandidateProfileSchema, rerankJobs } from "./llm.ts";
import { truncate } from "./text.ts";
import { PreferencesSchema } from "./types.ts";

/** How many pre-filtered jobs go to the LLM reranker per user. */
const CANDIDATE_LIMIT = 50;
const DESCRIPTION_CHARS = 1500;

/**
 * Recomputes all matches for one user:
 * 1. Postgres full-text pre-filter with hard location filters (match_candidates).
 * 2. Claude scores the top candidates.
 * 3. Matches are replaced. Feedback is kept for jobs that stay in the list.
 */
export async function computeMatches(userId: string): Promise<{ matches: number }> {
  const profile = check(
    await db().from("profiles").select("parsed, preferences").eq("user_id", userId).maybeSingle(),
  );
  if (!profile?.parsed) return { matches: 0 };

  const candidate = CandidateProfileSchema.parse(profile.parsed);
  const preferences = PreferencesSchema.parse(profile.preferences ?? {});
  const terms = [...new Set([...preferences.target_roles, ...candidate.search_terms])].slice(0, 25);

  const candidates = check(
    await db().rpc("match_candidates", {
      p_terms: terms,
      p_remote_only: preferences.remote_only,
      p_locations: preferences.locations,
      p_limit: CANDIDATE_LIMIT,
    }),
  ) as { job_id: string }[];

  let results: Awaited<ReturnType<typeof rerankJobs>> = [];
  if (candidates.length > 0) {
    const jobs = checkData(
      await db()
        .from("jobs")
        .select("id, title, company_name, location, remote, description")
        .in(
          "id",
          candidates.map((c) => c.job_id),
        ),
    );
    results = await rerankJobs(
      candidate,
      preferences,
      jobs.map((job) => ({
        job_id: job.id,
        title: job.title,
        company: job.company_name,
        location: job.location,
        remote: job.remote,
        description: truncate(job.description, DESCRIPTION_CHARS),
      })),
    );
  }

  const now = new Date().toISOString();
  if (results.length > 0) {
    check(
      await db()
        .from("matches")
        .upsert(
          results.map((r) => ({ user_id: userId, job_id: r.job_id, score: r.score, reason: r.reason, computed_at: now })),
          { onConflict: "user_id,job_id" },
        ),
    );
  }
  // Remove matches that are no longer in the candidate list.
  check(await db().from("matches").delete().eq("user_id", userId).lt("computed_at", now));
  check(await db().from("profiles").update({ matches_computed_at: now }).eq("user_id", userId));

  return { matches: results.length };
}
