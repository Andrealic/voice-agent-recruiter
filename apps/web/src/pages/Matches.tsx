import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Badge, Button, Card, ErrorBox, PageTitle, ScoreBadge, Spinner } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import type { MatchWithJob, Profile } from "../lib/types.ts";

const POLL_MS = 4000;
const POLL_TIMEOUT_MS = 3 * 60 * 1000;

/** What the page waits for before showing matches. */
type Wait = { after: string } | { changedFrom: string | null } | null;

function matchesReady(profile: Profile, wait: Wait): boolean {
  const computed = profile.matches_computed_at;
  if (!computed) return false;
  if (!wait) return true;
  if ("after" in wait) return Date.parse(computed) >= Date.parse(wait.after);
  return computed !== wait.changedFrom;
}

export function MatchesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialAfter = (location.state as { waitAfter?: string } | null)?.waitAfter;
  const [wait, setWait] = useState<Wait>(initialAfter ? { after: initialAfter } : null);
  const [phase, setPhase] = useState<"loading" | "computing" | "ready" | "timeout">("loading");
  const [matches, setMatches] = useState<MatchWithJob[]>([]);
  const [error, setError] = useState<unknown>(null);
  const [minScore, setMinScore] = useState(0);
  const [remoteOnly, setRemoteOnly] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = Date.now();

    async function poll() {
      try {
        const { profile } = await api.getProfile();
        if (cancelled) return;
        if (!profile?.consent_at || !profile.parsed) {
          navigate("/onboarding", { replace: true });
          return;
        }
        if (!matchesReady(profile, wait)) {
          if (Date.now() - startedAt > POLL_TIMEOUT_MS) {
            setPhase("timeout");
            return;
          }
          setPhase("computing");
          timer = setTimeout(poll, POLL_MS);
          return;
        }
        const result = await api.listMatches();
        if (cancelled) return;
        setMatches(result.matches);
        setPhase("ready");
        setError(null);
      } catch (err) {
        if (!cancelled) setError(err);
      }
    }

    void poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [wait, navigate]);

  async function refresh() {
    const { profile } = await api.getProfile();
    await api.refreshMatches();
    setWait({ changedFrom: profile?.matches_computed_at ?? null });
    setPhase("computing");
  }

  async function feedback(jobId: string, value: 1 | -1) {
    setMatches((current) => current.map((m) => (m.job.id === jobId ? { ...m, feedback: value } : m)));
    try {
      await api.sendFeedback(jobId, value);
    } catch (err) {
      setError(err);
    }
  }

  const visible = matches.filter((m) => m.score >= minScore && (!remoteOnly || m.job.remote));

  return (
    <div>
      <PageTitle title="Le tue offerte" subtitle="Ordinate per affinità con il tuo profilo." />
      <ErrorBox error={error} />

      {(phase === "loading" || phase === "computing") && !error && (
        <Card>
          <Spinner
            label={
              phase === "computing"
                ? "Stiamo confrontando il tuo profilo con le offerte. Può richiedere un minuto…"
                : "Caricamento…"
            }
          />
        </Card>
      )}

      {phase === "timeout" && (
        <Card className="space-y-3">
          <p className="text-sm">Il calcolo sta richiedendo più del previsto.</p>
          <Button variant="secondary" onClick={() => setWait(null)}>
            Mostra le offerte disponibili
          </Button>
        </Card>
      )}

      {phase === "ready" && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
            <select
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="rounded-lg border-0 px-3 py-1.5 ring-1 ring-slate-300"
              aria-label="Punteggio minimo"
            >
              <option value={0}>Tutte</option>
              <option value={50}>Punteggio 50+</option>
              <option value={70}>Punteggio 70+</option>
            </select>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(e) => setRemoteOnly(e.target.checked)}
                className="size-4 rounded border-slate-300"
              />
              Solo remoto
            </label>
            <Button variant="ghost" className="ml-auto" onClick={() => void refresh().catch(setError)}>
              Aggiorna
            </Button>
          </div>

          {visible.length === 0 ? (
            <Card>
              <p className="text-sm text-slate-600">
                Nessuna offerta con questi filtri. Prova ad allargare le preferenze dalla pagina{" "}
                <Link to="/profile" className="text-brand-700 underline">
                  Profilo
                </Link>
                .
              </p>
            </Card>
          ) : (
            <ul className="space-y-3">
              {visible.map((match) => (
                <li key={match.job.id}>
                  <MatchCard match={match} onFeedback={feedback} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function MatchCard({ match, onFeedback }: { match: MatchWithJob; onFeedback: (jobId: string, value: 1 | -1) => void }) {
  const { job } = match;
  return (
    <Card>
      <div className="flex gap-4">
        <ScoreBadge score={match.score} />
        <div className="min-w-0 flex-1">
          <Link to={`/jobs/${job.id}`} className="font-medium hover:text-brand-700">
            {job.title}
          </Link>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>{job.company_name}</span>
            {job.location && <span className="truncate">· {job.location}</span>}
            {job.remote && <Badge tone="green">Remoto</Badge>}
          </div>
          <p className="mt-2 text-sm text-slate-700">{match.reason}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {match.callable && (
              <Link
                to={`/jobs/${job.id}/call`}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Chiamami
              </Link>
            )}
            <Link to={`/jobs/${job.id}`} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
              Dettagli
            </Link>
            <div className="ml-auto flex gap-1">
              <FeedbackButton active={match.feedback === 1} label="Mi interessa" onClick={() => onFeedback(job.id, 1)}>
                👍
              </FeedbackButton>
              <FeedbackButton active={match.feedback === -1} label="Non mi interessa" onClick={() => onFeedback(job.id, -1)}>
                👎
              </FeedbackButton>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function FeedbackButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={`rounded-lg px-2 py-1.5 text-base ${active ? "bg-brand-50 ring-1 ring-brand-500" : "opacity-60 hover:bg-slate-100 hover:opacity-100"}`}
    >
      {children}
    </button>
  );
}
