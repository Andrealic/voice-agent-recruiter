import { useState, type FormEvent } from "react";
import type { Preferences } from "../lib/types.ts";
import { Button, Field, inputClass } from "./ui.tsx";

const splitList = (text: string) =>
  text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export function PreferencesForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial: Partial<Preferences>;
  submitLabel: string;
  onSubmit: (preferences: Preferences) => Promise<void>;
}) {
  const [roles, setRoles] = useState((initial.target_roles ?? []).join(", "));
  const [locations, setLocations] = useState((initial.locations ?? []).join(", "));
  const [remoteOnly, setRemoteOnly] = useState(initial.remote_only ?? false);
  const [minSalary, setMinSalary] = useState(initial.min_salary ? String(initial.min_salary) : "");
  const [language, setLanguage] = useState<Preferences["language"]>(initial.language ?? "it");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        target_roles: splitList(roles),
        locations: splitList(locations),
        remote_only: remoteOnly,
        min_salary: minSalary ? Number(minSalary) : null,
        language,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Ruoli che cerchi" hint="Separati da virgola, es. Backend Engineer, Tech Lead">
        <input className={inputClass} value={roles} onChange={(e) => setRoles(e.target.value)} />
      </Field>
      <Field label="Dove vuoi lavorare" hint="Città o paesi separati da virgola. Vuoto = ovunque">
        <input className={inputClass} value={locations} onChange={(e) => setLocations(e.target.value)} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={remoteOnly}
          onChange={(e) => setRemoteOnly(e.target.checked)}
          className="size-4 rounded border-slate-300 text-brand-600"
        />
        Solo posizioni da remoto
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="RAL minima (€ lordi/anno)">
          <input
            type="number"
            min={0}
            step={1000}
            className={inputClass}
            value={minSalary}
            onChange={(e) => setMinSalary(e.target.value)}
          />
        </Field>
        <Field label="Lingua della chiamata">
          <select
            className={inputClass}
            value={language}
            onChange={(e) => setLanguage(e.target.value as Preferences["language"])}
          >
            <option value="it">Italiano</option>
            <option value="en">English</option>
          </select>
        </Field>
      </div>
      <Button type="submit" disabled={saving}>
        {saving ? "Salvataggio…" : submitLabel}
      </Button>
    </form>
  );
}
