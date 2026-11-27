import type { CandidateProfile, Preferences } from "@vento/core";

// Response shapes of the API. Keep in sync with docs/API.md.

export type { CandidateProfile, Preferences };

export interface Profile {
  parsed: CandidateProfile | null;
  preferences: Partial<Preferences>;
  consent_at: string | null;
  cv_path: string | null;
  matches_computed_at: string | null;
  updated_at: string;
}

export interface JobSummary {
  id: string;
  title: string;
  company_name: string;
  location: string | null;
  remote: boolean | null;
  apply_url: string;
  published_at: string | null;
}

export interface Match {
  score: number;
  reason: string;
  feedback: 1 | -1 | null;
  computed_at: string;
  callable: boolean;
}

export interface MatchWithJob extends Match {
  job: JobSummary;
}

export interface JobDetail extends JobSummary {
  description: string;
  active: boolean;
}

export interface StartedCall {
  call_id: string;
  conversation_id: string;
  conversation_token: string;
  dynamic_variables: Record<string, string>;
}

export type CallStatus = "created" | "done" | "failed";

export interface CallSummary {
  id: string;
  status: CallStatus;
  summary: string | null;
  duration_secs: number | null;
  created_at: string;
  ended_at: string | null;
  job: { id: string; title: string; company_name: string } | null;
}

export interface TranscriptTurn {
  role: string;
  message: string;
  time_in_call_secs: number | null;
}

export interface CallDetail extends CallSummary {
  transcript: TranscriptTurn[] | null;
  data_collection: Record<string, unknown> | null;
  job: { id: string; title: string; company_name: string; apply_url: string } | null;
}
