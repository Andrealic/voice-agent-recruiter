# Vento — MVP

Career agent in stile Dex. L'utente carica il CV e collega GitHub. Il sistema raccoglie offerte di lavoro da API pubbliche e calcola i match. Quando c'è un match, l'utente preme "Chiamami" e parla con un voice agent direttamente nel browser.

Repo: https://github.com/Andrealic/voice-agent-recruiter

## Obiettivo dell'MVP

Validare una sola domanda: gli utenti premono "Chiamami" e trovano utile la chiamata?
Tutto quello che non serve a rispondere a questa domanda è fuori scope.

## Flusso utente

1. Signup / login.
2. Upload CV (PDF). Il sistema estrae un profilo strutturato.
3. Connessione opzionale di GitHub. I dati arricchiscono il profilo.
4. L'utente vede una lista di job con un punteggio di match e una spiegazione breve.
5. Su un job con match, l'utente preme "Chiamami".
6. Si apre una chiamata vocale nel browser (WebRTC, microfono). Il voice agent presenta l'offerta, raccoglie interesse e preferenze.
7. Dopo la chiamata, l'utente vede riassunto e prossimi passi.

## Stack (proposta, da confermare in SPEC.md)

- App: Next.js (App Router) + TypeScript, deploy su Vercel.
- DB, auth, storage: Supabase (Postgres + pgvector).
- LLM: Claude API per parsing CV, matching e riassunti.
- Voice agent: piattaforma gestita (Vapi, Retell o ElevenLabs Agents) usata tramite il suo Web SDK. Nessuna telefonia.
- Job ingestion: job schedulati che leggono le API pubbliche degli ATS (Greenhouse, Lever, Ashby).

## Struttura del repo (target)

```
/app            Next.js routes e UI
/lib            logica condivisa (db, llm, matching, voice)
/workers        ingestion job e task schedulati
/supabase       migrazioni SQL e seed
SPEC.md         lista delle specifiche MVP e decisioni aperte
```

## Convenzioni

- TypeScript strict. Niente `any` senza commento che spieghi il motivo.
- Chiavi e segreti solo in `.env.local`. Mai committarli. Mantenere `.env.example` aggiornato.
- Ogni chiamata LLM passa da un solo modulo in `/lib/llm` con prompt versionati.
- Le migrazioni DB sono file SQL in `/supabase/migrations`, mai modifiche manuali in produzione.
- Lo scope è definito da SPEC.md. Una feature non presente in SPEC.md va prima aggiunta lì.

## Vincoli noti

- Dati personali (CV, registrazioni e transcript delle chiamate) sono soggetti a GDPR. Serve consenso esplicito per registrazione e trattamento del CV.
- Niente scraping di siti di job: usare solo API pubbliche degli ATS.
- LinkedIn e X sono fuori scope.
