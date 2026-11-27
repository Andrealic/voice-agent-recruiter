import { supabase } from "./supabase.ts";
import type {
  CallDetail,
  CallSummary,
  CandidateProfile,
  JobDetail,
  Match,
  MatchWithJob,
  Preferences,
  Profile,
  StartedCall,
} from "./types.ts";

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8787";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

async function request<T>(path: string, init: { method?: string; json?: unknown; body?: BodyInit } = {}): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const headers: Record<string, string> = {};
  if (data.session) headers.authorization = `Bearer ${data.session.access_token}`;
  let body = init.body;
  if (init.json !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(init.json);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method: init.method ?? "GET", headers, body });
  } catch {
    throw new ApiError(0, "network_error");
  }
  if (res.status === 204) return undefined as T;
  const payload = (await res.json().catch(() => null)) as { error?: string; message?: string } | null;
  if (!res.ok) throw new ApiError(res.status, payload?.error ?? "http_error", payload?.message);
  return payload as T;
}

export const api = {
  getProfile: () => request<{ profile: Profile | null }>("/me/profile"),
  giveConsent: () => request<{ profile: Profile }>("/me/consent", { method: "POST" }),
  uploadCv: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<{ profile: Profile }>("/me/cv", { method: "POST", body: form });
  },
  updateProfile: (patch: { preferences?: Partial<Preferences>; parsed?: CandidateProfile }) =>
    request<{ profile: Profile }>("/me/profile", { method: "PATCH", json: patch }),
  deleteAccount: () => request<void>("/me", { method: "DELETE" }),

  listMatches: (minScore = 0) => request<{ matches: MatchWithJob[] }>(`/matches?min_score=${minScore}`),
  refreshMatches: () => request<{ status: string }>("/matches/refresh", { method: "POST" }),
  sendFeedback: (jobId: string, value: 1 | -1) =>
    request<void>(`/matches/${jobId}/feedback`, { method: "POST", json: { value } }),
  getJob: (jobId: string) => request<{ job: JobDetail; match: Match | null }>(`/jobs/${jobId}`),

  startCall: (jobId: string) => request<StartedCall>("/calls", { method: "POST", json: { job_id: jobId } }),
  listCalls: () => request<{ calls: CallSummary[] }>("/calls"),
  getCall: (callId: string) => request<{ call: CallDetail }>(`/calls/${callId}`),
};

const MESSAGES: Record<string, string> = {
  network_error: "Non riesco a contattare il server. Controlla la connessione e riprova.",
  unauthorized: "La sessione è scaduta. Accedi di nuovo.",
  consent_required: "Prima della chiamata serve il tuo consenso.",
  cv_required: "Carica il CV per continuare.",
  no_match: "Questa posizione non è abbastanza in linea con il tuo profilo per una chiamata.",
  daily_call_limit: "Hai raggiunto il numero massimo di chiamate per oggi. Riprova domani.",
  file_too_large: "Il file è troppo grande. Il limite è 5 MB.",
  pdf_required: "Carica il CV in formato PDF.",
  job_not_found: "Questa posizione non è più disponibile.",
  call_not_found: "Chiamata non trovata.",
};

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return MESSAGES[error.code] ?? "Qualcosa è andato storto. Riprova.";
  return "Qualcosa è andato storto. Riprova.";
}
