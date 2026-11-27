# Vento — MVP

Career agent in stile Dex. L'utente carica il CV. Il sistema raccoglie offerte di lavoro da API pubbliche degli ATS e calcola i match. Quando c'è un match, l'utente preme "Chiamami" e fa un colloquio di screening con un voice agent, direttamente nel browser.

Repo: https://github.com/Andrealic/voice-agent-recruiter

Il frontend (`apps/web`) parla con il backend solo tramite l'API descritta in `docs/API.md`.

## Obiettivo dell'MVP

Validare una sola domanda: gli utenti premono "Chiamami" e trovano utile la chiamata?
Tutto quello che non serve a rispondere a questa domanda è fuori scope.

## Flusso utente

1. Login con Supabase Auth (gestito dal frontend).
2. Consenso al trattamento del CV e alla registrazione della chiamata.
3. Upload CV (PDF). Claude estrae un profilo strutturato.
4. Il sistema calcola i match e l'utente vede la lista dei job con punteggio e motivo.
5. Su un job con match, l'utente preme "Chiamami". La chiamata avviene nel browser (WebRTC).
6. Il voice agent presenta l'offerta e fa le domande di screening.
7. Dopo la chiamata, l'utente vede riassunto e dati raccolti.

## Stack

- Frontend: Vite + React + Tailwind (SPA). Login con Supabase Auth, chiamata con `@elevenlabs/react`.
- API: Node 22 + TypeScript + Hono. Gira come processo Node long-running (eseguito con `tsx`).
- DB, auth, storage: Supabase (Postgres). Il backend usa la service role key.
- LLM: Claude API (`claude-opus-5-5`) per parsing CV e ranking dei match.
- Voice: ElevenLabs Agents. Il backend crea il token WebRTC, il frontend apre la chiamata con il loro SDK.
- Job ingestion: worker schedulato con GitHub Actions cron. Legge Greenhouse, Lever e Ashby.

## Struttura del repo

Monorepo con npm workspaces.

```
apps/
  web/          SPA React. Pagine: login, onboarding, match, job, chiamata, storico, profilo.
  api/          Hono. Route: /me, /matches, /jobs, /calls, /webhooks/elevenlabs.
  worker/       Ingestion dei job + ricalcolo match. Lista aziende in companies.json.
packages/
  core/         Codice condiviso: ats, llm, matching, ingest, voice, db.
supabase/
  migrations/   Migrazioni SQL.
docs/
  API.md        Contratto API per il frontend.
  voice-agent.md  Configurazione dell'agente ElevenLabs (prompt, variabili, analisi, webhook, playbook).
  research/     Ricerche con fonti (es. playbook di screening e vincoli legali).
SPEC.md         Specifiche MVP e decisioni aperte.
```

Regole:
- `apps/*` possono importare da `packages/core`. Mai il contrario, mai tra app.
- Logica usata da una sola app resta in quella app. Si sposta in `core` solo quando serve alla seconda.
- `packages/core` non ha build step: le app importano i file `.ts` direttamente.

## Comandi

```
npm install
cp .env.example .env.local      # poi compila i valori
npm run dev                     # API su http://localhost:8787
npm run dev -w @vento/web       # frontend su http://localhost:5173 (env in apps/web/.env.local)
npm run ingest                  # ingestion + match (usa .env.local)
npx tsx apps/worker/src/ingest.ts --dry-run   # legge le board senza DB
npm run typecheck
npm test
```

## Come funziona il matching

1. `match_candidates` (funzione SQL): full-text search Postgres sui `search_terms` del profilo e sui ruoli target, con filtri rigidi su remoto e località. Restituisce i primi 50 job.
2. Claude assegna a ognuno un punteggio 0-100 e un motivo nella lingua dell'utente.
3. Sopra `MATCH_THRESHOLD` (default 70) il job è `callable`.

Niente embedding per ora: si aggiungono solo se la qualità del pre-filtro non basta.

## Convenzioni

- TypeScript strict. Niente `any` senza commento che spieghi il motivo.
- Chiavi e segreti solo in `.env.local`. Mai committarli. Mantenere `.env.example` aggiornato.
- Ogni chiamata a Claude passa da `packages/core/src/llm.ts`. I prompt stanno lì e sono versionati con git.
- Le risposte di API esterne si validano con zod, dichiarando solo i campi usati.
- Le migrazioni DB sono file SQL in `supabase/migrations`, mai modifiche manuali in produzione.
- Il backend usa la service role key, che ignora le RLS: ogni query su dati utente filtra per `user_id`.
- Se cambia la configurazione dell'agente ElevenLabs, aggiornare `docs/voice-agent.md`.
- I playbook di screening stanno in `packages/core/playbooks/*.md`. Ogni domanda nuova deve rispettare i vincoli legali qui sotto.
- Se cambia un endpoint, aggiornare `docs/API.md` e `apps/web/src/lib/types.ts`.
- Il frontend importa da `@vento/core` solo tipi (`import type`), mai codice: core contiene client server-side.
- Lo scope è definito da SPEC.md. Una feature non presente in SPEC.md va prima aggiunta lì.

## Vincoli noti

- Dati personali (CV, registrazioni e transcript) sono soggetti a GDPR. Serve consenso esplicito prima della chiamata.
- Vincoli legali sullo screening, dalla ricerca in `docs/research/screening-playbooks.md`. Sono da verificare con un legale prima del lancio:
  - L'agente non chiede mai la retribuzione attuale o passata (D.Lgs. 96/2026), solo quella attesa.
  - Niente domande su caratteristiche protette, né dirette né indirette (Statuto dei Lavoratori art. 8, D.Lgs. 276/2003 art. 10).
  - L'agente dichiara di essere un'AI (AI Act art. 50).
  - Niente valutazioni basate su tono di voce o emozioni (AI Act art. 5(1)(f)): si valuta solo cosa dice il candidato.
  - Le decisioni di assunzione le prende una persona; Vento non decide candidature.
  - Lo screening AI di candidati è "alto rischio" (AI Act Allegato III, punto 4), con obblighi da dicembre 2027 secondo la ricerca.
- Niente scraping di siti di job: solo API pubbliche degli ATS.
- LinkedIn e X sono fuori scope.
