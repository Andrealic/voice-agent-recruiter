import { Link, useParams } from "react-router";
import { Badge, Card, ErrorBox, formatDate, ScoreBadge, Spinner } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { useApi } from "../lib/useApi.ts";

export function JobPage() {
  const { jobId = "" } = useParams();
  const { data, error, loading, reload } = useApi(() => api.getJob(jobId), [jobId]);

  if (loading && !data) return <Spinner label="Caricamento…" />;
  if (error || !data) return <ErrorBox error={error} onRetry={reload} />;

  const { job, match } = data;
  return (
    <div className="space-y-4">
      <Link to="/matches" className="inline-block text-sm text-slate-500 hover:text-slate-800">
        ← Tutte le offerte
      </Link>
      <Card>
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold">{job.title}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span>{job.company_name}</span>
              {job.location && <span>· {job.location}</span>}
              {job.remote && <Badge tone="green">Remoto</Badge>}
              {job.published_at && <span>· pubblicata il {formatDate(job.published_at)}</span>}
            </div>
          </div>
          {match && <ScoreBadge score={match.score} />}
        </div>
        {match && <p className="mt-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-700">{match.reason}</p>}
        {!job.active && <p className="mt-4 text-sm text-red-700">Questa posizione non è più aperta.</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {match?.callable && (
            <Link
              to={`/jobs/${job.id}/call`}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Chiamami
            </Link>
          )}
          <a
            href={job.apply_url}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
          >
            Candidati sul sito dell'azienda ↗
          </a>
        </div>
      </Card>
      <Card>
        <h2 className="mb-3 font-medium">Descrizione</h2>
        <div className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{job.description}</div>
      </Card>
    </div>
  );
}
