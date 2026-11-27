import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { PreferencesForm } from "../components/PreferencesForm.tsx";
import { Badge, Button, Card, ErrorBox, PageTitle, Spinner } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import type { Profile } from "../lib/types.ts";

const STEPS = ["Consenso", "CV", "Preferenze"];

export function OnboardingPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    api
      .getProfile()
      .then(({ profile }) => setProfile(profile))
      .catch(setError)
      .finally(() => setLoaded(true));
  }, []);

  if (!loaded) return <Spinner label="Caricamento…" />;

  const step = !profile?.consent_at ? 0 : !profile.parsed ? 1 : 2;

  return (
    <div>
      <PageTitle title="Iniziamo" subtitle="Tre passi e vedi le offerte in linea con il tuo profilo." />
      <ol className="mb-6 flex gap-2 text-sm">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={`flex-1 rounded-lg px-3 py-2 text-center ${
              index === step ? "bg-brand-600 text-white" : index < step ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-slate-500"
            }`}
          >
            {index + 1}. {label}
          </li>
        ))}
      </ol>
      <div className="space-y-4">
        <ErrorBox error={error} />
        {step === 0 && <ConsentStep onDone={(p) => setProfile(p)} onError={setError} />}
        {step === 1 && <CvStep onDone={(p) => setProfile(p)} onError={setError} />}
        {step === 2 && profile && (
          <PreferencesStep
            profile={profile}
            onDone={(p) => navigate("/matches", { state: { waitAfter: p.updated_at } })}
            onError={setError}
          />
        )}
      </div>
    </div>
  );
}

interface StepProps {
  onDone: (profile: Profile) => void;
  onError: (error: unknown) => void;
}

function ConsentStep({ onDone, onError }: StepProps) {
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);

  async function submit() {
    setSaving(true);
    try {
      onDone((await api.giveConsent()).profile);
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="space-y-4">
      <h2 className="font-medium">Come usiamo i tuoi dati</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
        <li>Leggiamo il tuo CV con un modello di intelligenza artificiale per capire esperienza e competenze.</li>
        <li>Confrontiamo il profilo con offerte pubblicate dalle aziende sui loro siti.</li>
        <li>
          Quando scegli "Chiamami", parli con un assistente vocale basato su intelligenza artificiale. La chiamata
          viene registrata e trascritta per prepararti un riepilogo.
        </li>
        <li>Puoi cancellare account e dati in qualsiasi momento dalla pagina Profilo.</li>
      </ul>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className="mt-0.5 size-4 rounded border-slate-300 text-brand-600"
        />
        Acconsento al trattamento del mio CV e alla registrazione e trascrizione delle chiamate con l'assistente
        vocale.
      </label>
      <Button onClick={submit} disabled={!checked || saving}>
        {saving ? "Salvataggio…" : "Continua"}
      </Button>
    </Card>
  );
}

function CvStep({ onDone, onError }: StepProps) {
  const [uploading, setUploading] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      onDone((await api.uploadCv(file)).profile);
    } catch (err) {
      onError(err);
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card className="space-y-4">
      <h2 className="font-medium">Carica il tuo CV</h2>
      {uploading ? (
        <Spinner label="Stiamo leggendo il tuo CV. Di solito servono 10-30 secondi…" />
      ) : (
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-6 py-10 text-center hover:border-brand-500 hover:bg-brand-50/40">
          <span className="text-sm font-medium text-brand-700">Scegli un file PDF</span>
          <span className="text-xs text-slate-500">Massimo 5 MB</span>
          <input
            type="file"
            accept="application/pdf"
            className="sr-only"
            onChange={(e) => void upload(e.target.files?.[0])}
          />
        </label>
      )}
    </Card>
  );
}

function PreferencesStep({ profile, onDone, onError }: StepProps & { profile: Profile }) {
  const parsed = profile.parsed;
  return (
    <>
      {parsed && (
        <Card className="space-y-3">
          <h2 className="font-medium">Cosa abbiamo capito dal CV</h2>
          <p className="text-sm text-slate-700">{parsed.headline}</p>
          <div className="flex flex-wrap gap-1.5">
            {parsed.skills.slice(0, 20).map((skill) => (
              <Badge key={skill}>{skill}</Badge>
            ))}
          </div>
          <p className="text-xs text-slate-500">Puoi correggere questi dati in qualsiasi momento dalla pagina Profilo.</p>
        </Card>
      )}
      <Card>
        <h2 className="mb-4 font-medium">Cosa cerchi</h2>
        <PreferencesForm
          initial={{
            ...profile.preferences,
            locations: profile.preferences.locations ?? (parsed?.location ? [parsed.location] : []),
          }}
          submitLabel="Mostrami le offerte"
          onSubmit={async (preferences) => {
            try {
              onDone((await api.updateProfile({ preferences })).profile);
            } catch (err) {
              onError(err);
            }
          }}
        />
      </Card>
    </>
  );
}
