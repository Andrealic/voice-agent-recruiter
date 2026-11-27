import { useState, type FormEvent } from "react";
import { Button, Card, Field, inputClass } from "../components/ui.tsx";
import { supabase } from "../lib/supabase.ts";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState("sending");
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/matches` },
    });
    setState(error ? "error" : "sent");
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-center text-3xl font-semibold tracking-tight text-brand-700">Vento</h1>
        <p className="mb-8 text-center text-sm text-slate-500">
          Carica il CV, ricevi le offerte in linea con il tuo profilo e parlane subito con il nostro assistente vocale.
        </p>
        <Card>
          {state === "sent" ? (
            <div className="text-center">
              <p className="font-medium">Controlla la tua email</p>
              <p className="mt-2 text-sm text-slate-500">
                Ti abbiamo mandato un link per accedere a <strong>{email}</strong>.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <Field label="Email">
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="nome@esempio.it"
                />
              </Field>
              {state === "error" && (
                <p className="text-sm text-red-700">Non siamo riusciti a inviare il link. Riprova tra poco.</p>
              )}
              <Button type="submit" className="w-full" disabled={state === "sending"}>
                {state === "sending" ? "Invio in corso…" : "Ricevi il link di accesso"}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
