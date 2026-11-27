import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { Card, ErrorBox, formatDate, formatDuration, Spinner } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { useApi } from "../lib/useApi.ts";
import { STATUS_LABELS } from "./Calls.tsx";

const POLL_MS = 5000;

// Labels for the data collection fields configured on the agent (docs/voice-agent.md).
const FIELD_LABELS: Record<string, string> = {
  interest_level: "Interesse",
  availability: "Disponibilità",
  salary_expectation: "Retribuzione attesa",
  work_mode: "Modalità di lavoro",
  relevant_experience: "Esperienza rilevante",
  other_processes: "Altri colloqui",
  open_questions: "Domande aperte",
};

/** ElevenLabs returns each field as { value, rationale, ... }. */
function fieldValue(raw: unknown): string | null {
  const value = raw && typeof raw === "object" && "value" in raw ? (raw as { value: unknown }).value : raw;
  if (value == null || value === "") return null;
  return typeof value === "string" ? value : JSON.stringify(value);
}

export function CallDetailPage() {
  const { callId = "" } = useParams();
  const { data, error, loading, reload } = useApi(() => api.getCall(callId), [callId]);
  const processing = data?.call.status === "created";

  // The webhook arrives shortly after the call ends: poll until then.
  useEffect(() => {
    if (!processing) return;
    const timer = setTimeout(() => void reload(), POLL_MS);
    return () => clearTimeout(timer);
  }, [processing, data, reload]);

  if (loading && !data) return <Spinner label="Caricamento…" />;
  if (error || !data) return <ErrorBox error={error} onRetry={reload} />;

  const { call } = data;
  const fields = Object.entries(call.data_collection ?? {})
    .map(([key, raw]) => [FIELD_LABELS[key] ?? key, fieldValue(raw)] as const)
    .filter((entry): entry is readonly [string, string] => entry[1] !== null);

  return (
    <div className="space-y-4">
      <Link to="/calls" className="inline-block text-sm text-slate-500 hover:text-slate-800">
        ← Tutte le chiamate
      </Link>
      <Card>
        <h1 className="text-xl font-semibold">{call.job?.title ?? "Chiamata"}</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          {call.job?.company_name} · {formatDate(call.created_at)} · {STATUS_LABELS[call.status]}
          {call.duration_secs != null && ` · ${formatDuration(call.duration_secs)}`}
        </p>
        {processing && (
          <div className="mt-4">
            <Spinner label="Stiamo preparando il riepilogo della chiamata…" />
          </div>
        )}
        {call.summary && <p className="mt-4 text-sm leading-relaxed text-slate-700">{call.summary}</p>}
        {call.job && (
          <a
            href={call.job.apply_url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Candidati sul sito dell'azienda ↗
          </a>
        )}
      </Card>

      {fields.length > 0 && (
        <Card>
          <h2 className="mb-3 font-medium">Cosa è emerso</h2>
          <dl className="grid gap-3 text-sm sm:grid-cols-[10rem_1fr]">
            {fields.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-slate-500">{label}</dt>
                <dd className="text-slate-800">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}

      {call.transcript && call.transcript.length > 0 && (
        <Card>
          <h2 className="mb-3 font-medium">Trascrizione</h2>
          <ol className="space-y-2">
            {call.transcript
              .filter((turn) => turn.message)
              .map((turn, index) => {
                const isAgent = turn.role === "agent";
                return (
                  <li key={index} className={`flex ${isAgent ? "justify-start" : "justify-end"}`}>
                    <p
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                        isAgent ? "bg-slate-100 text-slate-800" : "bg-brand-600 text-white"
                      }`}
                    >
                      {turn.message}
                    </p>
                  </li>
                );
              })}
          </ol>
        </Card>
      )}
    </div>
  );
}
