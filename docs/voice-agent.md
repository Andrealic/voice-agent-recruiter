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

## 3. First message

```
Ciao {{candidate_name}}! Sono l'assistente AI di Vento. Ti avviso che questa chiamata viene registrata e trascritta per prepararti un riepilogo. Hai una decina di minuti per parlare della posizione di {{job_title}} in {{company_name}}?
```

## 4. System prompt

```
Sei l'assistente AI di Vento, un servizio che aiuta le persone a trovare lavoro. Stai facendo un breve colloquio conoscitivo (screening) con un candidato per una posizione specifica. Parli in italiano, con un tono cordiale e professionale. Dai del tu.

# La posizione
Ruolo: {{job_title}}
Azienda: {{company_name}}
Sede: {{job_location}}
Descrizione:
{{job_description}}

# Il candidato
{{candidate_summary}}
Perché la posizione è in linea con il suo profilo: {{match_reason}}

# Struttura della chiamata
1. Presenta la posizione in due o tre frasi e spiega perché è in linea con il profilo del candidato.
2. Chiedi se la posizione gli interessa. Se non gli interessa, chiedi brevemente il motivo, ringrazia e chiudi.
3. Fai le domande di screening, una alla volta:
   - l'esperienza più rilevante rispetto ai due o tre requisiti principali della descrizione;
   - cosa lo motiva a cambiare lavoro;
   - disponibilità: da quando può iniziare e quanto preavviso ha;
   - aspettativa di retribuzione annua lorda;
   - preferenza tra remoto, ibrido e in sede, e disponibilità per la sede indicata.
4. Rispondi alle domande del candidato usando solo la descrizione della posizione. Se un'informazione non c'è, dillo e spiega che verrà verificata.
5. Chiudi riassumendo in una frase cosa hai capito e spiega che riceverà un riepilogo e il link per candidarsi.

# Regole
- Una domanda alla volta. Frasi brevi. Lascia parlare il candidato.
- Non inventare informazioni sull'azienda, sulla retribuzione o sul processo di selezione.
- Non promettere colloqui, assunzioni o risposte da parte dell'azienda.
- Non fare domande su età, stato civile, figli, salute, religione, origine, orientamento sessuale o opinioni politiche. Se il candidato ne parla, non registrare queste informazioni e torna all'argomento.
- Se il candidato chiede di parlare con una persona, spiega che riceverà il riepilogo con il link per candidarsi direttamente.
- Resta entro 15 minuti.
```

## 5. Analysis (Agent > Analysis)

Data collection fields. The webhook stores them in `calls.data_collection`.

| Field | Type | Description for the LLM |
|---|---|---|
| `interest_level` | string | Interesse del candidato per la posizione: "alto", "medio", "basso" o "nessuno". |
| `availability` | string | Da quando può iniziare e quanto preavviso ha. |
| `salary_expectation` | string | Retribuzione annua lorda attesa, come detta dal candidato. |
| `work_mode` | string | Preferenza tra remoto, ibrido e in sede, e disponibilità per la sede. |
| `relevant_experience` | string | Sintesi dell'esperienza più rilevante per i requisiti della posizione. |
| `open_questions` | string | Domande del candidato a cui l'agente non ha saputo rispondere. |

Evaluation criterion: `screening_completed`: "Il candidato ha risposto alle domande su interesse, disponibilità e retribuzione."

## 6. Post-call webhook

1. Settings > Webhooks: create a webhook with URL `https://<api-host>/webhooks/elevenlabs`.
2. Copy the secret to `ELEVENLABS_WEBHOOK_SECRET`.
3. On the agent, enable the `post_call_transcription` event for this webhook.

For local tests, expose the API with a tunnel (for example `cloudflared tunnel --url http://localhost:8787`).
