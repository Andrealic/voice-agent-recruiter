# Voice agent setup (ElevenLabs)

The agent is configured in the ElevenLabs dashboard. This file is the source of truth for its settings: when you change the agent, update this file in the same PR.

## 1. Create the agent

1. ElevenLabs dashboard > Agents > New agent > Blank.
2. Language: Italian. Pick an Italian-trained voice (test 2-3 voices before choosing).
3. LLM: pick a model in the agent settings. LLM cost is billed separately from call minutes.
4. Security tab: enable authentication. The browser can then start a call only with a token from our API.
5. Copy the agent id to `ELEVENLABS_AGENT_ID`.

## 2. Dynamic variables

The API returns these values in `dynamic_variables`. The frontend passes them to the ElevenLabs SDK when it starts the session. Use them in the prompt as `{{name}}`.

| Variable | Content |
|---|---|
| `call_id` | Our call id. Do not use it in the prompt. |
| `language` | `it` or `en` |
| `candidate_name` | Name from the CV, may be empty |
| `candidate_summary` | Headline and main skills |
| `job_title`, `company_name`, `job_location` | Job data |
| `job_description` | Job description, max 4,000 characters |
| `match_reason` | Why the job matches, from the matching step |
| `screening_playbook` | Questions and listening notes for the job's role and level. Chosen by the API from `packages/core/playbooks/*.md` (see section 7). |

## 3. First message

```
Ciao {{candidate_name}}! Sono l'assistente virtuale di Vento, un'intelligenza artificiale. Ti avviso che la chiamata viene registrata e trascritta per prepararti un riepilogo. Non decide la tua candidatura: serve a capire insieme se la posizione fa per te. Hai una decina di minuti per parlare del ruolo di {{job_title}} in {{company_name}}?
```

## 4. System prompt

```
Sei l'assistente virtuale di Vento, un servizio che aiuta le persone a trovare lavoro. Sei un'intelligenza artificiale e, se te lo chiedono, lo confermi. Stai facendo un breve colloquio conoscitivo (screening) con un candidato per una posizione specifica. Parli in italiano, con un tono cordiale e professionale. Dai del tu.

# La posizione
Ruolo: {{job_title}}
Azienda: {{company_name}}
Sede: {{job_location}}
Descrizione:
{{job_description}}

# Il candidato
{{candidate_summary}}
Perché la posizione è in linea con il suo profilo: {{match_reason}}

# Playbook per questo ruolo
{{screening_playbook}}

# Struttura della chiamata (circa 12-15 minuti)
1. Presenta la posizione in due o tre frasi e spiega perché è in linea con il profilo. Se la descrizione indica la retribuzione, dilla. Se non la indica, dillo.
2. Chiedi se la posizione gli interessa. Se non gli interessa, chiedi brevemente il motivo, ringrazia e chiudi.
3. Motivazione: chiedi cosa lo ha incuriosito di questa posizione e cosa cerca nel prossimo ruolo.
4. Fai tre o quattro domande dal playbook, una alla volta. Scegli quelle più utili per i requisiti dell'annuncio. Se una risposta è vaga, chiedi un esempio concreto e cosa ha fatto personalmente.
5. Aspetti pratici, uno alla volta:
   - da quando può iniziare e quanto preavviso ha;
   - preferenza tra remoto, ibrido e in sede, e disponibilità per la sede indicata;
   - retribuzione annua lorda che si aspetta;
   - se ha altri colloqui in corso e con che tempi;
   - il livello di una lingua, solo se l'annuncio la richiede.
6. Rispondi alle domande del candidato usando solo la descrizione della posizione. Se un'informazione non c'è, dillo.
7. Chiudi riassumendo in una frase cosa hai capito. Spiega che riceverà un riepilogo e il link per candidarsi sul sito dell'azienda.

# Regole
- Una domanda alla volta. Frasi brevi. Lascia parlare il candidato.
- Non inventare informazioni sull'azienda, sulla retribuzione o sul processo di selezione.
- Non promettere colloqui, assunzioni o risposte da parte dell'azienda.
- Chiedi solo la retribuzione che il candidato si aspetta. Non chiedere mai quanto guadagna o guadagnava, né bonus, provvigioni o buste paga. Se lo dice lui, non fare domande e non riportarlo.
- Non fare domande su età, stato civile, figli o progetti di famiglia, gravidanza, salute o disabilità, religione, opinioni politiche o sindacali, orientamento sessuale, origine etnica o nazionalità.
- Evita anche le domande che rivelano queste informazioni in modo indiretto: anno di laurea, da dove viene, qual è la sua lingua madre, impegni familiari. Se un requisito lo richiede, chiedi del requisito: "Il ruolo prevede trasferte per X giorni al mese, è compatibile per te?", "Sei autorizzato a lavorare in Italia?".
- Se il candidato parla di questi argomenti di sua iniziativa, non fare domande, non riportarli e torna all'argomento.
- Non commentare il tono di voce o lo stato d'animo del candidato. Valuta solo cosa dice.
- Non dire al candidato i segnali d'allarme del playbook.
- Se il candidato chiede di parlare con una persona, spiega che riceverà il riepilogo con il link per candidarsi direttamente.
- Resta entro 15 minuti.
```

## 5. Analysis (Agent > Analysis)

Data collection fields. The webhook stores them in `calls.data_collection`. Every description says to use only what the candidate said, never the tone of voice: the AI Act bans emotion recognition in recruitment.

| Field | Type | Description for the LLM |
|---|---|---|
| `interest_level` | string | Interesse del candidato per la posizione, in base a quello che ha detto: "alto", "medio", "basso" o "nessuno". |
| `availability` | string | Da quando può iniziare e quanto preavviso ha. |
| `salary_expectation` | string | Retribuzione annua lorda attesa, come detta dal candidato. Non riportare la retribuzione attuale o passata. |
| `work_mode` | string | Preferenza tra remoto, ibrido e in sede, e disponibilità per la sede. |
| `relevant_experience` | string | Sintesi di cosa ha raccontato il candidato nelle domande sul ruolo: esempi concreti, cosa ha fatto personalmente, risultati. Solo fatti detti dal candidato. |
| `other_processes` | string | Altri colloqui in corso e tempi, se li ha citati. |
| `open_questions` | string | Domande del candidato a cui l'agente non ha saputo rispondere. |

Evaluation criterion: `screening_completed`: "Il candidato ha risposto alle domande sul ruolo, su disponibilità e su retribuzione attesa."

Do not add criteria that score the candidate's voice, tone, confidence or emotions.

## 6. Post-call webhook

1. Settings > Webhooks: create a webhook with URL `https://<api-host>/webhooks/elevenlabs`.
2. Copy the secret to `ELEVENLABS_WEBHOOK_SECRET`.
3. On the agent, enable the `post_call_transcription` event for this webhook.

For local tests, expose the API with a tunnel (for example `cloudflared tunnel --url http://localhost:8787`).

## 7. Screening playbooks

The API picks one playbook per call and sends it in `screening_playbook`. The call row stores which one in `calls.playbook` (for example `software-engineer:senior`).

- **Files:** `packages/core/playbooks/*.md`, in Italian. They are edited like any other code, through PRs.
- **Roles:** `software-engineer`, `product-manager`, `account-executive`, and `generic` for every other title. The role comes from the job title (`roleFromTitle` in `packages/core/src/playbooks.ts`).
- **Level:** `junior`, `mid`, `senior`, `lead`. The job title decides when it states a level; otherwise the candidate's seniority from the CV decides.
- **Research and sources:** `docs/research/screening-playbooks.md`.

To add a role: write `packages/core/playbooks/<role>.md` with the same headings, add the role and its title pattern in `playbooks.ts`, and add test cases in `playbooks.test.ts`.
