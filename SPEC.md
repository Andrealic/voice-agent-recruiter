# SPEC — MVP

Stato: bozza v0.3 (2026-11-27). Da iterare.

Changelog v0.3: scelto ElevenLabs (D1). La chiamata diventa uno screening (D5). Frontend aggiunto in `apps/web`. Pre-filtro dei match con full-text search Postgres invece degli embedding (M2). Il riassunto della chiamata arriva dall'analisi ElevenLabs (V6).

Changelog v0.2: rimossi LinkedIn e X. Solo API pubbliche degli ATS. Chiamata nel browser invece che al telefono: rimossi numero di telefono, OTP SMS e telefonia.

Priorità: **P0** = serve per la demo end-to-end. **P1** = utile ma rinviabile. **P2** = dopo l'MVP.

---

## 1. Account e onboarding

| ID | Priorità | Requisito | Criterio di accettazione |
|----|----------|-----------|--------------------------|
| A1 | P0 | Signup/login con email (magic link) o Google | L'utente crea un account e ritorna loggato |
| A2 | P0 | Consenso esplicito a registrazione della chiamata e trattamento del CV | Senza consenso il tasto "Chiamami" è disabilitato |
| A3 | P1 | Eliminazione account e dati | Un'azione cancella profilo, CV, registrazioni, transcript |

## 2. Profilo candidato

| ID | Priorità | Requisito | Criterio di accettazione |
|----|----------|-----------|--------------------------|
| P1 | P0 | Upload CV in PDF (max 5 MB) su storage privato | Il file è caricato e associato all'utente |
| P2 | P0 | Parsing CV con LLM in JSON strutturato (ruoli, skill, anni di esperienza, località, lingue, seniority) | Il JSON rispetta lo schema; l'utente vede il profilo estratto |
| P3 | P0 | L'utente modifica il profilo estratto e aggiunge preferenze (ruolo cercato, remoto/sede, RAL minima) | Le modifiche sono salvate e usate nel matching |
| P4 | P1 | Connessione GitHub (OAuth): linguaggi, repo principali, attività | Le skill da GitHub compaiono nel profilo con fonte "GitHub" |

## 3. Job ingestion

| ID | Priorità | Requisito | Criterio di accettazione |
|----|----------|-----------|--------------------------|
| J1 | P0 | Lista curata di aziende con board pubblici (Greenhouse, Lever, Ashby) | File di config con 50-200 aziende |
| J2 | P0 | Worker schedulato (ogni 6-24h) che legge le API pubbliche degli ATS | Nuovi job inseriti, job chiusi marcati come inattivi |
| J3 | P0 | Normalizzazione in schema unico (titolo, azienda, località, remoto, descrizione, URL candidatura, data) | Tutti i job hanno i campi obbligatori |
| J4 | P0 | Deduplicazione per azienda + titolo + località | Nessun duplicato visibile in lista |
| J5 | P1 | Estrazione con LLM di skill richieste, seniority, RAL (se presente) | Campi popolati per almeno l'80% dei job |
| J6 | P2 | Altri ATS con API pubblica (es. Workable, SmartRecruiters) | Da valutare dopo l'MVP |

## 4. Matching

| ID | Priorità | Requisito | Criterio di accettazione |
|----|----------|-----------|--------------------------|
| M1 | P0 | Filtri rigidi su località e remoto. Seniority e lingua pesano nel punteggio LLM (M3) | I job incompatibili sono esclusi o hanno punteggio basso |
| M2 | P0 | Pre-filtro con full-text search Postgres sui termini di ricerca del profilo. Embedding solo se la qualità non basta | Top 50 candidati per utente calcolati |
| M3 | P0 | Rerank con LLM sui top 50: punteggio 0-100 e spiegazione di 1-2 frasi | Ogni job in lista mostra punteggio e motivo |
| M4 | P0 | Soglia di "match" configurabile (es. ≥ 70) | Solo i match sopra soglia mostrano "Chiamami" |
| M5 | P1 | Ricalcolo match quando cambia il profilo o arrivano nuovi job | I match si aggiornano entro un ciclo di ingestion |
| M6 | P1 | Feedback utente (pollice su/giù) salvato | Il dato è salvato. Non serve ancora usarlo nel ranking |

## 5. UI

| ID | Priorità | Requisito | Criterio di accettazione |
|----|----------|-----------|--------------------------|
| U1 | P0 | Pagina onboarding: CV, consensi, connessione GitHub | Un utente nuovo arriva alla lista job in meno di 3 minuti |
| U2 | P0 | Lista job ordinata per match, con filtri base | Funziona su mobile |
| U3 | P0 | Dettaglio job con descrizione, motivo del match, link candidatura, tasto "Chiamami" | — |
| U4 | P0 | Storico chiamate con riassunto e stato | — |

## 6. Voice agent

| ID | Priorità | Requisito | Criterio di accettazione |
|----|----------|-----------|--------------------------|
| V1 | P0 | "Chiamami" apre una chiamata vocale nel browser (WebRTC) tramite il Web SDK della piattaforma voice | L'agente parla entro 5 secondi dal click; funziona su Chrome e Safari, desktop e mobile |
| V1b | P0 | Gestione permesso microfono: richiesta, rifiuto, nessun dispositivo | Messaggio chiaro in ogni caso; nessuna chiamata parte senza microfono |
| V1c | P0 | UI della chiamata: stato (connessione, in corso, terminata), mute, riaggancia, indicatore di chi parla | — |
| V1d | P0 | Token della sessione voice generato lato server, mai chiavi API nel client | La chiave della piattaforma voice non compare nel bundle JS |
| V2 | P0 | Contesto passato all'agente: profilo candidato + job + motivo del match | L'agente cita correttamente ruolo e azienda |
| V3 | P0 | Screening: presentazione dell'offerta, interesse, motivazione, domande dal playbook, disponibilità, RAL attesa, modalità di lavoro, domande del candidato | Prompt in `docs/voice-agent.md` |
| V3b | P0 | Playbook di screening per ruolo e seniority, scelto dal backend | Software Engineer, Product Manager, Account Executive + generico. File in `packages/core/playbooks/` |
| V3c | P1 | Playbook per altri ruoli (es. Data, Design, Customer Success, Marketing) | Un file per ruolo, con test di classificazione |
| V4 | P0 | L'agente dichiara di essere un'AI e che la chiamata è registrata | Frase presente all'inizio di ogni chiamata |
| V5 | P0 | Webhook di fine chiamata: transcript, durata, esito | Dati salvati nel DB |
| V6 | P0 | Riassunto e dati strutturati della chiamata, dall'analisi post-call di ElevenLabs | Visibili nello storico |
| V7 | P1 | Rate limit: max N chiamate per utente al giorno | Il limite blocca l'abuso e i costi |
| V8 | P1 | Lingua: italiano e inglese | L'agente parla la lingua scelta dall'utente |
| V9 | P2 | Chiamata al telefono (outbound) come opzione aggiuntiva | — |

## 7. Piattaforma e operatività

| ID | Priorità | Requisito | Criterio di accettazione |
|----|----------|-----------|--------------------------|
| O1 | P0 | Ambienti dev e prod separati, segreti in env | — |
| O2 | P0 | Logging degli errori (es. Sentry) | Errori di ingestion e chiamate visibili |
| O3 | P0 | Analytics sugli eventi chiave: signup, CV caricato, match visto, "Chiamami" premuto, chiamata completata | Funnel misurabile |
| O4 | P1 | Monitoraggio costi: LLM e minuti voce | Costo per utente attivo calcolabile |
| O5 | P1 | Privacy policy e informativa GDPR | Pubblicate prima del lancio |

---

## Decisioni aperte

| ID | Domanda | Opzioni | Proposta |
|----|---------|---------|----------|
| D4 | Mercato iniziale e fonti job? | Italia, UE, remoto globale | Da decidere. Determina la lista aziende (J1) e la lingua dell'agente |
| D5b | Chi riceve il risultato dello screening? | Solo il candidato; anche le aziende | Solo il candidato per l'MVP. Darlo alle aziende richiede accordi con loro (D7) |
| D6 | Cosa succede dopo la chiamata? | Solo riassunto; email di candidatura preparata; candidatura inviata da noi | Solo riassunto + link candidatura |
| D7 | Business model | Gratis per candidati, pagano le aziende; freemium; abbonamento | Fuori scope MVP, ma influenza D5b |
| D8 | Vincoli legali dello screening AI (dettagli in `docs/research/screening-playbooks.md`) | — | Far verificare a un legale: divieto di chiedere la retribuzione passata, inclusa la percentuale di obiettivo per i commerciali; obblighi AI Act (art. 50 da agosto 2026, alto rischio da dicembre 2027); D.Lgs. 179/2026 art. 41 (numero e data da controllare su Normattiva); informativa ex art. 1-bis D.Lgs. 152/1997 ai candidati |

## Decisioni prese

| ID | Decisione |
|----|-----------|
| D1 | Voice: ElevenLabs Agents, chiamata nel browser con token WebRTC generato dal backend |
| D2 | LinkedIn fuori scope |
| D3 | X fuori scope |
| D5 | La chiamata è un colloquio di screening |

## Stato implementazione backend

Fatto (da provare end-to-end con chiavi reali): V3b, A2, A3, P1, P2, P3, J2, J3, J4, M1, M2, M3, M4, M5, M6, V1d, V2, V3 (prompt), V4 (prompt), V5, V6, V7.

Parziale: J1 (14 aziende di esempio, la lista vera dipende da D4), V8 (agente solo in italiano).

Frontend fatto (da provare con chiavi reali): U1, U2, U3, U4, V1, V1b, V1c.

Da fare: P4 (GitHub), J5 (estrazione LLM dei campi dei job), O2, O3, O4, O5.

## Fuori scope MVP

- Candidatura automatica per conto dell'utente.
- Dashboard per aziende o recruiter.
- App mobile nativa.
- Scraping di siti di job (LinkedIn, Indeed, Glassdoor).
- Connessione LinkedIn e X.
- Chiamate al telefono.
