import { Link } from "react-router";
import { Card, ErrorBox, formatDate, formatDuration, PageTitle, Spinner } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import type { CallStatus } from "../lib/types.ts";
import { useApi } from "../lib/useApi.ts";

export const STATUS_LABELS: Record<CallStatus, string> = {
  created: "In elaborazione",
  done: "Completata",
  failed: "Non completata",
};

export function CallsPage() {
  const { data, error, loading, reload } = useApi(() => api.listCalls());

  return (
    <div>
      <PageTitle title="Le tue chiamate" />
      <ErrorBox error={error} onRetry={reload} />
      {loading && !data && <Spinner label="Caricamento…" />}
      {data && data.calls.length === 0 && (
        <Card>
          <p className="text-sm text-slate-600">
            Non hai ancora fatto chiamate. Scegli un'offerta dalla pagina{" "}
            <Link to="/matches" className="text-brand-700 underline">
              Match
            </Link>{" "}
            e premi "Chiamami".
          </p>
        </Card>
      )}
      <ul className="space-y-3">
        {data?.calls.map((call) => (
          <li key={call.id}>
            <Link to={`/calls/${call.id}`} className="block">
              <Card className="hover:ring-brand-500">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-medium">{call.job?.title ?? "Posizione rimossa"}</span>
                  <span className="shrink-0 text-xs text-slate-500">{formatDate(call.created_at)}</span>
                </div>
                <div className="mt-0.5 text-sm text-slate-500">
                  {call.job?.company_name} · {STATUS_LABELS[call.status]}
                  {call.duration_secs != null && ` · ${formatDuration(call.duration_secs)}`}
                </div>
                {call.summary && <p className="mt-2 line-clamp-2 text-sm text-slate-700">{call.summary}</p>}
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
