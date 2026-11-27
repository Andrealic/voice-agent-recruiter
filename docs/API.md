# API for the frontend

Base URL: `http://localhost:8787` in development.

## Authentication

The frontend handles login with Supabase Auth (`@supabase/supabase-js`, magic link or Google). Every request to the API sends the Supabase access token:

```
Authorization: Bearer <session.access_token>
```

Requests without a valid token get `401 {"error": "unauthorized"}`.

## Errors

Errors return JSON `{"error": "<code>", "message"?: "..."}`.

| Status | Codes |
|---|---|
| 400 | `invalid_request` (with `issues`), `invalid_json`, `file_required`, `pdf_required` |
| 401 | `unauthorized` |
| 403 | `consent_required`, `no_match` |
| 404 | `job_not_found`, `match_not_found`, `call_not_found` |
| 409 | `cv_required` |
| 413 | `file_too_large` (CV over 5 MB) |
| 429 | `daily_call_limit` |

## Endpoints

### Profile

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/me/profile` | | `{ profile }`, `profile` is `null` before the first CV or consent |
| POST | `/me/consent` | | `{ profile }`. Records consent to CV processing and call recording. Required before a call. |
| POST | `/me/cv` | multipart, field `file` (PDF, max 5 MB) | `{ profile }` with `parsed`. Takes 10-30 seconds. Matches are then computed in the background. |
| PATCH | `/me/profile` | `{ preferences?, parsed? }` | `{ profile }`. Recomputes matches in the background. |
| DELETE | `/me` | | `204`. Deletes the account, CV files and all data. |

`profile` fields: `parsed` (profile extracted from the CV), `preferences`, `consent_at`, `cv_path`, `matches_computed_at`, `updated_at`.

`preferences`:

```json
{
  "remote_only": false,
  "locations": ["Milano", "Italy"],
  "target_roles": ["backend engineer"],
  "min_salary": 50000,
  "language": "it"
}
```

`parsed` has this shape (the user can correct it with PATCH, sending the whole object):

```json
{
  "full_name": "Maria Rossi",
  "headline": "Backend engineer con 6 anni di esperienza in fintech.",
  "location": "Milano",
  "seniority": "senior",
  "years_experience": 6,
  "roles": [{ "title": "...", "company": "...", "start": "2021", "end": null, "summary": "..." }],
  "skills": ["TypeScript", "PostgreSQL"],
  "languages": [{ "language": "Italian", "level": "native" }],
  "education": [{ "degree": "...", "institution": "...", "year": "2018" }],
  "search_terms": ["backend engineer", "TypeScript"]
}
```

`seniority` is one of `intern`, `junior`, `mid`, `senior`, `lead`, `principal`, `executive`.

### Matches and jobs

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/matches?min_score=0` | | `{ matches: [{ score, reason, feedback, computed_at, callable, job: { id, title, company_name, location, remote, apply_url, published_at } }] }`, best first |
| POST | `/matches/refresh` | | `202`. Recomputes matches in the background. |
| POST | `/matches/:jobId/feedback` | `{ "value": 1 }` or `-1` | `204` |
| GET | `/jobs/:jobId` | | `{ job: { ..., description, active }, match: { score, reason, feedback, callable } \| null }` |

`callable` is `true` when the score is at or above the threshold (default 70). Show the "Chiamami" button only then.

To know when background matching is done, poll `GET /me/profile` until `matches_computed_at` changes.

### Calls

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/calls` | `{ "job_id": "<uuid>" }` | `201 { call_id, conversation_id, conversation_token, dynamic_variables }` |
| GET | `/calls` | | `{ calls: [{ id, status, summary, duration_secs, created_at, ended_at, job }] }` |
| GET | `/calls/:callId` | | `{ call: { ..., transcript, data_collection } }` |

`status` is `created` until the ElevenLabs webhook arrives (a few seconds to a minute after the call ends), then `done` or `failed`.

## Starting the voice call

Use the ElevenLabs client SDK (`@elevenlabs/react` or `@elevenlabs/client`). Check the SDK docs for the exact option names in the installed version.

```ts
const res = await fetch(`${API}/calls`, {
  method: "POST",
  headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
  body: JSON.stringify({ job_id }),
});
const call = await res.json();

// Ask for the microphone first, and show a clear message if the user denies it.
await navigator.mediaDevices.getUserMedia({ audio: true });

const conversation = await Conversation.startSession({
  conversationToken: call.conversation_token,
  connectionType: "webrtc",
  dynamicVariables: call.dynamic_variables,
});
```

After the call ends, poll `GET /calls/:callId` until `status` is not `created`.
