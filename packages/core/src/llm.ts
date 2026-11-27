import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Preferences } from "./types.ts";

// All Claude calls go through this module. Prompts are versioned with git.

const MODEL = "claude-opus-5-5";

let client: Anthropic | undefined;
const anthropic = () => (client ??= new Anthropic());

/** One structured-output request. Throws on refusal, truncation or unparsable output. */
async function structured<T extends z.ZodType>(
  schema: T,
  system: string,
  content: Anthropic.Beta.BetaContentBlockParam[],
): Promise<z.infer<T>> {
  const response = await anthropic().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    // On a policy refusal the API retries on a fallback model in the same call.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(schema) },
    system,
    messages: [{ role: "user", content }],
  });
  if (response.stop_reason === "refusal") {
    throw new Error(`Claude refused the request (${response.stop_details?.category ?? "no category"})`);
  }
  if (response.stop_reason === "max_tokens") throw new Error("Claude output was truncated at max_tokens");
  if (response.parsed_output == null) throw new Error("Claude output did not match the schema");
  return response.parsed_output as z.infer<T>;
}

// --- CV parsing

export const CandidateProfileSchema = z.object({
  full_name: z.string().nullable(),
  headline: z.string(),
  location: z.string().nullable(),
  seniority: z.enum(["intern", "junior", "mid", "senior", "lead", "principal", "executive"]),
  years_experience: z.number().nullable(),
  roles: z.array(
    z.object({
      title: z.string(),
      company: z.string(),
      start: z.string().nullable(),
      end: z.string().nullable(),
      summary: z.string(),
    }),
  ),
  skills: z.array(z.string()),
  languages: z.array(z.object({ language: z.string(), level: z.string().nullable() })),
  education: z.array(
    z.object({ degree: z.string(), institution: z.string(), year: z.string().nullable() }),
  ),
  search_terms: z.array(z.string()),
});
export type CandidateProfile = z.infer<typeof CandidateProfileSchema>;

const CV_SYSTEM = `You extract a structured candidate profile from a CV.

Use only information present in the CV. Use null or an empty array when a field is absent.
- headline: one sentence describing the candidate, in the CV's language.
- seniority: infer from years of experience and job titles.
- roles: most recent first. Dates as written in the CV (e.g. "2021-03" or "2021").
- skills: technical and domain skills only, no soft skills.
- search_terms: 5 to 15 short English terms a recruiter would type to find suitable jobs for this person: target job titles and core skills (for example "backend engineer", "TypeScript", "Kubernetes").`;

export async function parseCv(pdfBase64: string): Promise<CandidateProfile> {
  return structured(CandidateProfileSchema, CV_SYSTEM, [
    { type: "document", source: { type: "base64", media_type: "application/pdf", data: pdfBase64 } },
    { type: "text", text: "Extract the candidate profile from this CV." },
  ]);
}

// --- Match reranking

const RerankSchema = z.object({
  matches: z.array(z.object({ job_id: z.string(), score: z.number(), reason: z.string() })),
});

export interface RerankJob {
  job_id: string;
  title: string;
  company: string;
  location: string | null;
  remote: boolean | null;
  description: string;
}

export interface RerankResult {
  job_id: string;
  score: number;
  reason: string;
}

const LANGUAGE_NAMES: Record<Preferences["language"], string> = { it: "Italian", en: "English" };

function rerankSystem(language: Preferences["language"]): string {
  return `You are a recruiter. Score how well each job fits the candidate, from 0 to 100.

- 90-100: strong fit, the candidate should apply now.
- 70-89: good fit with minor gaps.
- 40-69: partial fit.
- 0-39: poor fit.

Consider role and seniority alignment, required skills, location or remote work against the candidate's preferences, language requirements, and the salary floor when the job states a salary. Penalize seniority mismatches in both directions.

reason: one or two sentences in ${LANGUAGE_NAMES[language]}, addressed to the candidate in the second person. Name the main reason for the fit and the main gap.

Return exactly one entry per job, with the job_id copied unchanged.`;
}

export async function rerankJobs(
  candidate: CandidateProfile,
  preferences: Preferences,
  jobs: RerankJob[],
): Promise<RerankResult[]> {
  if (jobs.length === 0) return [];
  const input = JSON.stringify({ candidate, preferences, jobs });
  const { matches } = await structured(RerankSchema, rerankSystem(preferences.language), [
    { type: "text", text: input },
  ]);
  const known = new Set(jobs.map((job) => job.job_id));
  return matches
    .filter((match) => known.has(match.job_id))
    .map((match) => ({ ...match, score: Math.round(Math.min(100, Math.max(0, match.score))) }));
}
