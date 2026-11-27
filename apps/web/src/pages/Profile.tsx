import { useState, type FormEvent } from "react";
import { PreferencesForm } from "../components/PreferencesForm.tsx";
import { Button, Card, ErrorBox, Field, inputClass, PageTitle, Spinner } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { supabase } from "../lib/supabase.ts";
import type { CandidateProfile } from "../lib/types.ts";
import { useApi } from "../lib/useApi.ts";

const SENIORITY_LABELS: Record<CandidateProfile["seniority"], string> = {
  intern: "Stage",
  junior: "Junior",
  mid: "Mid",
  senior: "Senior",
  lead: "Lead",
  principal: "Principal",
  executive: "Executive",
};

const splitList = (text: string) =>
  text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export function ProfilePage() {
  const { data, error, loading, reload, setData } = useApi(() => api.getProfile());
  const [actionError, setActionError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  if (loading && !data) return <Spinner label="Caricamento…" />;
  if (error || !data) return <ErrorBox error={error} onRetry={reload} />;
  const profile = data.profile;

  async function run(action: () => Promise<{ profile: NonNullable<typeof profile> }>, done: string) {
    setActionError(null);
    setNotice(null);
    try {
      setData({ profile: (await action()).profile });
      setNotice(done);
    } catch (err) {
      setActionError(err);
    }
  }

  async function uploadCv(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    await run(() => api.uploadCv(file), "CV aggiornato. Stiamo ricalcolando le offerte.");
    setUploading(false);
  }

  async function deleteAccount() {
    if (!window.confirm("Vuoi davvero cancellare account, CV e chiamate? L'operazione non si può annullare.")) return;
    try {
      await api.deleteAccount();
      await supabase.auth.signOut();
    } catch (err) {
      setActionError(err);
    }
  }

  return (
    <div className="space-y-4">
      <PageTitle title="Profilo" />
      <ErrorBox error={actionError} />
      {notice && <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <Card>
        <h2 className="mb-4 font-medium">Preferenze</h2>
        <PreferencesForm
          initial={profile?.preferences ?? {}}
          submitLabel="Salva preferenze"
          onSubmit={(preferences) =>
            run(() => api.updateProfile({ preferences }), "Preferenze salvate. Stiamo ricalcolando le offerte.")
          }
        />
      </Card>

      {profile?.parsed && (
        <Card>
          <h2 className="mb-1 font-medium">Profilo estratto dal CV</h2>
          <p className="mb-4 text-xs text-slate-500">Correggi quello che non torna: lo usiamo per trovare le offerte.</p>
          <ParsedProfileForm
            parsed={profile.parsed}
            onSubmit={(parsed) => run(() => api.updateProfile({ parsed }), "Profilo salvato. Stiamo ricalcolando le offerte.")}
          />
        </Card>
      )}

      <Card>
        <h2 className="mb-3 font-medium">CV</h2>
        {uploading ? (
          <Spinner label="Stiamo leggendo il nuovo CV…" />
        ) : (
          <label className="inline-flex cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">
            Carica un nuovo CV (PDF)
            <input type="file" accept="application/pdf" className="sr-only" onChange={(e) => void uploadCv(e.target.files?.[0])} />
          </label>
        )}
      </Card>

      <Card>
        <h2 className="mb-2 font-medium">Cancella account</h2>
        <p className="mb-3 text-sm text-slate-600">Cancelliamo account, CV, offerte salvate e chiamate.</p>
        <Button variant="danger" onClick={() => void deleteAccount()}>
          Cancella account e dati
        </Button>
      </Card>
    </div>
  );
}

function ParsedProfileForm({
  parsed,
  onSubmit,
}: {
  parsed: CandidateProfile;
  onSubmit: (parsed: CandidateProfile) => Promise<void>;
}) {
  const [headline, setHeadline] = useState(parsed.headline);
  const [seniority, setSeniority] = useState(parsed.seniority);
  const [skills, setSkills] = useState(parsed.skills.join(", "));
  const [searchTerms, setSearchTerms] = useState(parsed.search_terms.join(", "));
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit({ ...parsed, headline, seniority, skills: splitList(skills), search_terms: splitList(searchTerms) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="In breve">
        <textarea className={inputClass} rows={2} value={headline} onChange={(e) => setHeadline(e.target.value)} />
      </Field>
      <Field label="Seniority">
        <select
          className={inputClass}
          value={seniority}
          onChange={(e) => setSeniority(e.target.value as CandidateProfile["seniority"])}
        >
          {Object.entries(SENIORITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Competenze" hint="Separate da virgola">
        <textarea className={inputClass} rows={3} value={skills} onChange={(e) => setSkills(e.target.value)} />
      </Field>
      <Field label="Termini di ricerca" hint="Ruoli e competenze che usiamo per cercare le offerte, in inglese">
        <input className={inputClass} value={searchTerms} onChange={(e) => setSearchTerms(e.target.value)} />
      </Field>
      <Button type="submit" disabled={saving}>
        {saving ? "Salvataggio…" : "Salva profilo"}
      </Button>
    </form>
  );
}
