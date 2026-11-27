# Screening playbooks: research notes

**Roles covered:** Software Engineer (backend/full-stack), Product Manager, Account Executive (B2B SaaS)
**Context:** a 10–15 minute first-round screening call in Italian, run by an AI voice agent about one specific job.
**Research date:** 27 November 2026

---

## 0. How to read this document

- Citations look like `[S2]`, `[L7]` and so on. The full URL list, grouped by section, is in §6.
- Evidence comes in three grades, and the document labels each one:
  - **Sourced:** the question or signal comes from a named practitioner, firm or legal text.
  - **Practitioner opinion:** a source says it, but the source has no data, and that describes nearly all hiring advice. Lenny Rachitsky himself writes that "interview best practices are generally anecdotal" [S5].
  - **Synthesis:** my own adaptation of sourced material, for example a question reworded so it can be answered by voice in 1–2 minutes, or a "weak answer" line inferred from a source's "good answer". Most strong/weak signal lines are synthesis built on the cited source's criteria. Very few sources publish good and bad answers side by side.
- **Sources I could not use:** Pavilion and Bravado (bravado.co did not resolve, and no Pavilion content surfaced). Lenny's "My favorite PM interview questions" and Reforge's PM question guide are paywalled, so only their free intros were read. No Ashby- or Gem-specific screen guide turned up.
- **SEO noise:** most "top 40 interview questions" pages (HubSpot AE lists, Indeed, Teal, Workable sample answers) copy each other and rarely explain why a question is asked. Workable's engineering manager page claims its questions come "directly from real hiring managers", but only one of the six has an attributed source [E7]. I used these pages only where a practitioner source agreed with them.

---

## 1. Key findings

1. **Typical screen structure.** Practitioner sources agree on an order: agenda → motivation and recent work → practicalities (notice, location, work authorisation, pay expectations, other processes) → the candidate's questions → a clear next step with a date. Everyone applying for the same role gets the same core questions, plus follow-ups [S1][S2][S3]. Sources usually put the length at 15–30 minutes, so 10–15 minutes is at the short end. Only 3–4 role questions fit, not 6.
2. **Pay history is now illegal to ask in Italy.** Since 7 June 2026, D.Lgs. 96/2026, which transposes EU Directive 2023/970, forbids asking candidates what they earn or earned. The ban also covers recruiters acting for the employer, and candidates must be told the starting pay or pay band [L6][L7][L8]. US-style scripts that ask "what's your current comp?" have to change. For AEs this rules out "what was your OTE / commission last year?".
3. **Italian discrimination and privacy law** bars questions on political, religious or union views, health, pregnancy and family status, sexual orientation, age, ethnic origin and other protected traits, plus any fact not relevant to professional aptitude (Statuto art. 8; D.Lgs. 276/2003 art. 10; D.Lgs. 198/2006 art. 27; D.Lgs. 216/2003; Privacy Code art. 113) [L1][L2][L3].
4. **AI-specific rules that already apply:**
   - **Disclosure.** AI Act art. 50(1) requires telling people they are talking to an AI, from 2 August 2026 [L9][L12].
   - **No emotion recognition.** Art. 5(1)(f) bans emotion recognition from biometric data, voice included, at the workplace. The Commission's guidelines list recruitment as an example. In force since 2 February 2025 [L14][L15].
   - **Italy.** D.Lgs. 179/2026 art. 41 (in force 23 October 2026, per two secondary sources) requires a human to make the final hiring decision. It requires prior information under art. 1-bis D.Lgs. 152/1997, and an explanation from a human on request [L17][L18].
5. **High-risk regime moved.** The AI Omnibus (Reg. (EU) 2026/1744, in force 27 July 2026) postponed the Annex III point 4 high-risk obligations to 2 December 2027 [L12][L13]. The Commission's service desk classes candidate-filtering and evaluation tools as point 4(a) high-risk [L10]. A voice screener that scores candidates will almost certainly fall there.
6. **GDPR enforcement focus.** The EDPB picked automated decision-making in recruitment (GDPR art. 22) as its coordinated enforcement topic for 2027 [L16].
7. **Seniority changes the same four things in all three roles:**
   - the scope of what the candidate owned (task → feature → system or strategy → team)
   - whether they can name the outcome or metric, not just the activity
   - how they handle trade-offs and disagreement
   - for lead levels, people evidence: hiring, coaching, handling underperformance

   The Dropbox engineering ladder expresses this as "scope of impact × execution" [E3]. PM and sales sources describe the same progression in their own terms.
8. **The most consistent cross-role red flag:** the candidate cannot say what *they personally* did, as opposed to their team, or describes what they "would do" instead of what they did [E1][P3].
9. **AE-specific:** vagueness about one's own numbers (quota, attainment, deal size, cycle) is the most-cited red flag [A1][A7].
   - Sources disagree on whether past attainment predicts much. One argues a missed quota says little about the next role [A7].
   - HubSpot's internal regression (Mark Roberge, reported by Tunguz) found that "closing ability" correlated negatively with success [A3]. That is one company's data, with no sample size published.
10. **PM-specific:** the dominant red flags are feature-list answers with no user problem or outcome, and the "CEO of the product" posture: dismissing engineering, or making the technical calls [P2][P4][P5].

---

## 2. Structure of a recruiter first-round screen

### 2.1 What sources say

| Topic | What sources say | Source |
|---|---|---|
| Length | Usually 15–30 minutes. Recruiterflow builds a 20-minute version. Metaview says there is "no established ideal". | [S2][S3] |
| Preparation | Before the call, note about three things to clarify from the CV: a gap, an unclear responsibility, location or work authorisation, a claim that needs an example. | [S1][S2] |
| Opening | Give the agenda and explain the role. "Candidates can give more relevant answers when they know what you are assessing." | [S2][S3] |
| Core questions | Same core questions, in the same order, for every candidate for the role, then follow-ups. "The value of a screen comes from comparability." | [S2][S3][S5] |
| Typical core | Why this role; recent work you're proud of and *your* part; what you want next; what you would not repeat; pay expectations; timeline and other processes. | [S2][S4] |
| Practicalities | Notice period, location, right to work, pay, other processes. "Ask directly rather than assuming the details on a record are current." | [S3] |
| Raise the gap | Ask on this call about the one gap the hiring manager is likely to ask about (date gap, short tenure, a title that looks off). | [S3] |
| Candidate questions | Leave time at the end. One source says at least 5 minutes. | Search summary; original source not isolated |
| Close | Next step and who they will meet. "Only promise a date you can hold." | [S2][S3] |
| Record | Write down what the candidate said, not only the verdict. Check any AI-drafted notes against what was said. | [S2][S3] |
| Out of scope | Technical depth and work samples belong to later stages. A recruiter screen should not reuse the system-design rubric. | [S2][E8] |
| Why structure | Structured interviews ranked as the most valid selection procedure in Sackett et al.'s 2022 re-analysis of selection meta-analyses. The re-analysis is contested by some researchers. | [S6] |

**Sources disagree on when to cover practicalities.** Recruiterflow places them after experience and motivation [S3]. A software-engineering hiring checklist argues for surfacing pay mismatch early [S7]. Some sources say hard knock-outs such as work authorisation and location should come first to avoid wasting both sides' time. My recommendation, as synthesis: put only *hard* knock-outs in the first minute, and leave pay expectations and notice period for the end, when the candidate knows more about the role.

### 2.2 Suggested 12–15 minute voice-call template (synthesis)

| Time | Block | Notes |
|---|---|---|
| 0:00–1:00 | **Opening** | Disclose that the caller is an AI (AI Act art. 50(1)). Point to the privacy notice, mention recording if any, explain the purpose and agenda, and state that a human makes decisions. |
| 1:00–2:00 | **Role summary** | Include the pay band or starting pay (D.Lgs. 96/2026). Confirm any hard knock-out, such as work authorisation or a must-have location. |
| 2:00–3:30 | **Motivation** | "What made you apply / what are you looking for next?" |
| 3:30–10:00 | **3–4 role questions** from the playbook below | Choose by seniority, plus one question aimed at the CV gap noted in prep. |
| 10:00–12:00 | **Practicalities** | Notice period (*preavviso*) and availability; work mode and location; pay **expectations** only, never pay history; other processes and timeline; language level only if the job requires it. |
| 12:00–14:00 | **Candidate questions** | |
| 14:00–15:00 | **Close** | Next step, who decides, when they will hear back. |

Each playbook below lists 5–6 questions so the agent can choose. Asking all 6 will not fit in 15 minutes with practicalities included.

### 2.3 Common core questions, adapted for Italy

| Question | Purpose | Italy adaptation |
|---|---|---|
| "What made you interested in this role?" | Motivation; checks that the candidate understood the job [S1][S2] | — |
| "What are you looking for in your next role, and what would you not want to repeat?" | Fit and retention risk [S1][S2] | Do not invite criticism of a former employer; ask about conditions instead [S2]. |
| "When could you start? Do you have a notice period?" | Availability [S3] | Italian notice periods depend on the collective agreement (CCNL) and level. I found no source with typical lengths, so don't hard-code any. |
| "What gross annual salary range (RAL) are you aiming for?" | Pay compatibility [S2][S4] | **Expectations only.** Never ask current or past pay [L7][L8]. The agent must state the band itself. |
| "Are you interviewing elsewhere, and is there a timeline I should know about?" | Urgency [S2][S4] | — |
| "Are you authorised to work in Italy / the EU?" | Hard knock-out [S3] | Ask about authorisation, not nationality or origin (D.Lgs. 276/2003 art. 10 lists ethnic origin; synthesis) [L2]. |

---

## 3. Legal limits in Italy and the EU

*Not legal advice. Several items below rest on secondary commentary and should be checked by an Italian labour and privacy lawyer before go-live.*

### 3.1 Topics the agent must never ask about or infer

| Topic | Legal basis | Notes |
|---|---|---|
| Political, religious or union opinions, and any fact not relevant to professional aptitude | **Statuto dei Lavoratori (L. 300/1970) art. 8**: bans inquiries "ai fini dell'assunzione", including through third parties | [L1][L2] |
| Personal beliefs, union or political affiliation, religion, sex, sexual orientation, marital, family or pregnancy status, age, disability, race or ethnic origin, health, past disputes with employers | **D.Lgs. 276/2003 art. 10**: covers agencies and anyone selecting for third parties, and bans processing personal data not relevant to job aptitude. Exception: a trait that is an essential, determining requirement of the job. | Secondary sources [L2]. I could not retrieve the official text, so verify the exact list. |
| Both provisions in the privacy framework | **Privacy Code (D.Lgs. 196/2003) art. 113**: "Resta fermo quanto disposto dall'articolo 8 della legge 20 maggio 1970, n. 300, nonché dall'articolo 10 del decreto legislativo 10 settembre 2003, n. 276." | [L3]. Art. 171 links breaches to the criminal sanctions in art. 38 of L. 300/1970 (parliamentary document, not re-checked against the current text). |
| Marital status, family, pregnancy, children, plans to have children | **D.Lgs. 198/2006 (Codice pari opportunità) art. 27**: discrimination in access to work is banned, including by reference to marital, family or pregnancy status | [L2][L4]. A Rome court in March 2022 found that excluding pregnant candidates was discriminatory [L2]. |
| Religion, beliefs, disability, age, sexual orientation | **D.Lgs. 216/2003** (Directive 2000/78) | [L5]. Ethnic origin is covered by D.Lgs. 215/2003 (not fetched). |
| Health | Statuto art. 5 bars employer inquiries into health; also D.Lgs. 276/2003 art. 10 | [L2] |
| **Current or past pay** | **D.Lgs. 96/2026** (transposes Dir. 2023/970), in force 7 June 2026: bans asking candidates about pay "percepite in precedenti o attuali rapporti di lavoro". The ban extends to "soggetti eventualmente incaricati delle attività di ricerca e selezione". Candidates must receive the starting pay or pay band. | [L6][L7][L8]. Article number not confirmed (one source points to art. 5). No source I found addresses asking for salary **expectations**. Directive 2023/970 does not ban it, and that reading is common, but it is not confirmed for the Italian text. |
| Criminal record and pending charges | Contested; courts disagree. A record check is mandatory only for roles with regular contact with minors (D.Lgs. 39/2014). | [L2]. Keep out of the voice screen. |

**Proxy questions to avoid (synthesis).** These are questions that reveal a protected trait indirectly:
- graduation year or "how old were you when…" (age)
- "where are you originally from?" or "is Italian your first language?" (origin). Test the language level the job needs instead.
- "do you have family commitments that would stop you travelling?" (family status). Ask "the role needs X days of travel a month; is that workable?"
- "any health issues we should know about?"

If the candidate volunteers protected information, the agent should not follow up on it, store it, or use it.

### 3.2 GDPR

- **Art. 13 information** must be given at collection: who processes the data, why, on what basis, retention, and rights. For a recorded voice call this means informing the candidate before recording starts (GDPR text [L20]).
- **Art. 22 automated decisions.** Candidates have the right not to be subject to a decision "based solely on automated processing" with legal or similarly significant effects. Exceptions are contract necessity, authorisation by law, or explicit consent.
  - Regulators read "human involvement" as needing to be *meaningful*. A reviewer who rubber-stamps the score does not take the decision outside art. 22. The Spanish DPA took this line on a CV-screening tool [L21], per secondary reporting.
  - The **EDPB's 2027 coordinated enforcement action** targets automated decision-making in recruitment [L16].
- **Data minimisation and art. 9.** Do not collect what the job does not need. Voice recordings become *biometric* special-category data only when processed to uniquely identify someone (art. 4(14) / art. 9). Verify that classification with counsel.

### 3.3 AI-specific rules (reliable sources only)

| Rule | What it requires | Applies from | Source |
|---|---|---|---|
| **AI Act art. 50(1)** | Systems that interact directly with people must be designed so people "are informed that they are interacting with an AI system", unless that is obvious. This is a provider duty, and the information must come at the latest at first interaction. | 2 Aug 2026; not postponed by the Omnibus, which moved only art. 50(2) | [L9][L11][L12] |
| **AI Act art. 5(1)(f)**, prohibited | Emotion recognition from biometric data in the workplace. The Commission guidelines cite "using emotion recognition AI systems during the recruitment process" as prohibited and read "workplace" as covering recruitment through to dismissal. Exception: medical or safety reasons. Out of scope: inferring emotion from *text* alone, and physical states such as fatigue. | 2 Feb 2025 | [L14][L15]. The guidelines are non-binding. |
| **AI Act Annex III point 4(a)**, high-risk | AI used to recruit or select people, especially to filter applications and evaluate candidates. The Commission service desk says job-matching and ranking tools "should be classified as high-risk". Interview scheduling and acknowledgement emails are exempt as narrow procedural tasks. | **2 Dec 2027**, after the AI Omnibus (Reg. (EU) 2026/1744, published in the OJ 24 Jul 2026, in force 27 Jul 2026). The original date was 2 Aug 2026. | [L10][L12][L13] |
| **AI Act art. 26 (deployer = the employer)** | Use the system per its instructions; human oversight by competent people; keep logs at least 6 months; inform workers' representatives before workplace use; **inform the people affected** by Annex III decisions (art. 26(11)). Art. 86 gives a right to an explanation. | With the high-risk regime. I infer 2 Dec 2027; the FPF source does not name art. 26 explicitly. | [L11][L12] |
| **Italy L. 132/2025 art. 11** | Employers must inform workers about AI use in managing the employment relationship, via art. 1-bis D.Lgs. 152/1997. Commentators disagree on whether it reaches candidates; one calls the gap on CV screening "una lacuna significativa". | Law in force since Oct 2025 | [L19] |
| **Italy D.Lgs. 179/2026 art. 41**, AI Act adaptation decree | Final decisions on hiring (and on changing or ending employment) cannot be based solely on automated processing and must be taken by a natural person with "effettivo e autonomo" power. Consent does not lift this. Decisions in breach are null. Searching and screening candidates are **not** final decisions, so automated screening and ranking is allowed. Prior information under art. 1-bis D.Lgs. 152/1997 (purpose, logic, data, parameters, accuracy). An explanation from a human on request; written answers within 30 days. | Published GU n. 234, 8 Oct 2026; in force 23 Oct 2026 (per both sources) | [L17][L18]. Both are secondary. One shows an attachment named "D.Lgs. 25 settembre 2026 n. 178", so **verify the decree number and date on Normattiva**. |

**Product implications (synthesis):**
1. Open every call with an AI disclosure.
2. Never derive "confidence", "enthusiasm", "stress" or similar from voice features. Score only on what was said.
3. Make sure a human makes the advance/reject decision and can override the agent.
4. Give the candidate the art. 13 and art. 1-bis information before the call.
5. State the pay band during the call.
6. Plan for high-risk compliance (risk management, logging, oversight, informing candidates) by December 2027.

---

## 4. Role playbooks

Format for each level: question | what it tests | strong signal | weak signal | source. "Synthesis" in the source column means the question was adapted or the signals were inferred.

### 4.1 Software Engineer (backend / full-stack)

**What a recruiter screen covers here.** Technical recruiters describe the SWE screen as non-technical: background, previous experience and responsibilities, goals, how the candidate got into tech. At most it includes one or two "very simple" checks against the job's listed requirements [E1]. The recruiter judges the clarity and ownership of answers, not technical correctness.

**Seniority model (Dropbox ladder [E3]):**
- **IC1 (junior):** "deliver lots of high quality production-ready code with direction from the team"
- **IC3 (mid/senior):** "independently identify and deliver software solutions… spanning a specific product focus or a multi-component system"; reduces tech debt in components the team owns
- **IC4 (senior):** "autonomously deliver ongoing business impact across a team, product capability, or technical system"
- **IC5 (staff):** "set the multi-year, multi-team technical strategy"

Impact is defined as scope × execution [E3].

#### Junior (about 0–2 years)

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Tell me about a project — at work, an internship, university or on your own — that you're proud of. Which part did you build yourself?" | Hands-on experience; personal contribution | Names the piece they built, the tools, and one problem they solved | Describes the project or team only; can't isolate their own part | [E1] |
| 2 | "Which languages and frameworks have you used most, and for what?" | Fit with the must-haves | 2–3 technologies, each tied to a real use, with honest depth ("used it for 6 months on X") | Long list with no context; claims to be expert in everything | [S4], synthesis |
| 3 | "Tell me about a time you were stuck on a bug or problem. How did you get unstuck?" | Problem solving; knowing when to ask for help | Concrete steps (reproduce, read logs or docs, narrow down), then asked for help after a reasonable effort | "I asked a senior" with no own attempt, or stayed stuck for days without asking | Synthesis |
| 4 | "Tell me about a piece of feedback on your code that changed how you work." | Coachability; exposure to code review and testing | A specific comment and what they do differently since | No example, or treats review as a formality, or gets defensive | Synthesis (coachability is a cross-role trait [A4]) |
| 5 | "How did you get into software development, and what do you want to learn next?" | Motivation, direction | A specific story; a learning goal that this role supports | Generic or no direction; goal unrelated to the role | [E1][S4] |

#### Mid-level (about 2–5 years)

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Walk me through a feature or service you owned end to end in the last year: the problem, your part, and the result." | Ownership; delivery; outcome | Clear "I" for decisions and actions, "we" for context; shipped; names an effect (latency, errors, adoption, time saved) | Only the team narrative; no result; "I worked on…" without saying what changed | [E1][E6] |
| 2 | "In two minutes, describe the system you work on today: the main parts, where data lives, how it gets deployed." | Understanding beyond their own ticket; explaining to a non-specialist | A coherent big picture in plain words; mentions one trade-off or pain point | Knows only their own component, or drowns in jargon | Synthesis (communication check [S1]) |
| 3 | "Tell me about a production incident or serious bug you were involved in. What did you do, and what changed afterwards?" | Operational ownership; learning | Their role in fixing it, the root cause, a follow-up (test, alert, runbook) | Blames others; no follow-up. *Never been on call is not a red flag by itself; depends on the company.* | Synthesis |
| 4 | "Tell me about a time you disagreed with a technical decision. What happened?" | Collaboration; judgment | Argued with evidence, then committed or changed their mind; relationship intact | "I just did what I was told", or still resentful | Synthesis (disagreement prompts are standard in [S5][P4]) |
| 5 | "Of the requirements in this job, which are you strongest on, and which would be new for you?" | Self-awareness; must-have check | Names a real gap and how they'd close it | Claims everything, or can't map their experience to the job | [S4] ("What do you know about this position?") |

#### Senior (about 5+ years)

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Tell me about the most significant technical project you led in the last two years: why it mattered, what you decided, and the impact." | Scope; technical leadership; business impact | Scope beyond one feature (multi-component or cross-team); explains *why* and the trade-offs; business or user impact | Implementation detail only; no "why"; no impact; can't say what they led versus took part in | [E3][E6] |
| 2 | "Tell me about a technical decision you made that you'd make differently today." | Judgment; self-awareness | Specific decision, the signal they missed, what they changed | "Can't think of one", or blames a constraint or another person | Synthesis |
| 3 | "Give me a real example where you argued for paying down tech debt, or argued against it, to ship faster." | Trade-offs in business terms | Puts the cost in business terms; negotiated with product; outcome | Dogmatic ("always refactor" / "never refactor"); no stakeholder | [E3] (toil and tech-debt ownership); [P3] uses a mirror question for PMs |
| 4 | "How do you help other engineers on your team get better? Give one concrete example." | Multiplier behaviour | Names a practice (design-doc reviews, pairing, onboarding) and a person or result | "I review PRs" and nothing more | [E3] (IC3+ culture contributions) |
| 5 | "Who outside engineering do you work with most, and how?" | Cross-functional maturity | Treats product, support or customers as partners; a concrete example | "Product tells us what to build" or "product should stay out of the way" | Adapted from Kalsey's EM question [E4] |
| 6 | "Do you see your next step on the individual-contributor track or the management track?" | Fit with the role's track | Clear and reasoned either way | Wants management only for the title; or the role is IC and they want reports soon | Synthesis |

#### Lead / Engineering Manager

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Describe your current team: how many people, which levels, what it owns, and how your time splits between people work and hands-on work." | Real scope; checks the title | Exact numbers; clear split; knows what the team owns | Vague; "lead" title with no reports or people duties | Synthesis |
| 2 | "Tell me about someone you hired. What was your process, and how did it go?" | Hiring experience | Describes the process and the signals they looked for; honest outcome | Never involved in hiring; or process limited to "the team decides" | [E4] |
| 3 | "Tell me about an engineer who was underperforming, or a strong engineer who didn't work well with the team. What did you do?" | People management | Early, specific feedback; clear expectations; follow-through; an outcome either way | Avoided the issue for months, or removed the person with no attempt at coaching | [E4] |
| 4 | "When do you step in on technical work, and when do you let the team work it out?" | Delegation | Lets people struggle enough to grow; steps in for risk or blockers | Still acts as the architect; "I can do it faster" | [E4]; Kalsey calls this a red flag for ex-star developers |
| 5 | "How do you work with product management on priorities?" | Partnership | Product as a partner; shared trade-offs | Expects product to dictate, or wants product out of the way | [E4] |
| 6 | "Tell me about someone who left your team. Why, and what did you learn?" | Self-awareness | Owns their part; a concrete change | Always someone else's fault | [E4] ("Tell me about when someone quit because of you") |

**Seniority differences (SWE):**
- **Scope:** a task → a feature or service → a multi-component system or cross-team project → a team or org [E3].
- **Ownership:** works with direction → delivers independently → sets technical direction and reduces debt for the team → owns people outcomes.
- **Impact metrics:** juniors describe what they built. Mid-level engineers should name a technical effect such as latency, errors or reliability. Seniors should tie work to business or user impact [E3].
- **Leadership:** juniors show coachability. Seniors show mentoring and design leadership without authority. Leads and EMs need evidence of hiring, feedback, retention, and partnership with product [E4][E5].
- For senior leaders, Larson recommends having candidates *demonstrate* skills in exercises later in the loop, rather than describe them [E5]. A first screen can only collect described evidence, which is one more reason the agent should not make the final call.

**Red flags (SWE):**
1. **Cannot separate their own contribution from the team's** (all "we", no "I"), or cannot explain anything on their own CV [E1][E6]. Sources disagree on how much weight to give this: one anonymous engineer argues "we" signals teamwork [E6]. The fair reading is to use "we" for context and "I" for one's own decisions.
2. **Lead/EM:** a "lead" title with no people scope, or an ex-star developer who still takes over the work [E4].

---

### 4.2 Product Manager

**What sources say.** Lenny's PM process puts a 30-minute recruiter screen first, covering "minimum requirements, personality fit, and timeline", with about 50% passing. A hiring manager screen comes next [S5]. Skills tested across the full loop are communication, collaboration, execution, strategy, impact and product sense [S5]. Ken Norton's traits: intelligence over experience; "spidey-sense" for product; leading by influence; representing whoever isn't in the room; has shipped something [P2]. Kalsey calls the generic strengths/weaknesses questions weak because they reveal little about product skill [P3].

#### Junior / Associate PM (about 0–2 years; often switching in from another role)

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Tell me about a product you use and like. What makes it good, and what would you change?" | Product sense; user focus | Explains the user problem it solves; one specific, reasoned improvement | Lists features; "it's nice and easy"; criticism with no reasoning | [P2][P4] |
| 2 | "Tell me about something you shipped or helped ship — at work, university or a side project. What was your role?" | Has shipped; own contribution | From problem to launch, with their own part clear | Only ideas, nothing shipped; can't say their role | [P2][P4] |
| 3 | "Tell me about a time you talked directly with users or customers. What did you learn, and what did you do with it?" | Customer contact | Direct conversation; a specific insight; an action taken | Secondhand only ("marketing told us"); no action | [P4]; Rippling (via search) |
| 4 | "Tell me about a decision you made using data." | Analytical basics | Names the metric and source; mixes numbers with qualitative input | No metric; "I felt it was right" | [P4][P5] |
| 5 | "Why product management, and why now?" | Understanding of the role | Influence without authority; outcomes for users and the business | Wants to "have the ideas" or "be the CEO of the product" | [P2] |

#### Mid-level PM (about 2–5 years)

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Walk me through a product or feature you shipped with an engineering team in the last year: the problem, your role, and the result." | Execution; collaboration; outcome | Clear split of who did what; a stated outcome; a working rhythm with engineering | Feature list; no outcome; claims the team's work as their own | [P3] #2; [S5] execution |
| 2 | "Pick a metric you owned. Did it move, and why?" | Outcome orientation; metric judgment | A metric that fits the goal; knows leading from lagging; names what they did; admits luck where it played a part | Vanity metric; no number; can't connect actions to the change | [P3] #9 |
| 3 | "Tell me about a time you said no to a stakeholder — sales, leadership or a big customer." | Prioritisation; spine | A clear reason tied to goals; offered an alternative; the relationship held | Never says no; or decides by gut; avoids trade-offs | [P3] #7; [P2] ("How do you decide what not to build?"); [P5] |
| 4 | "Tell me about a disagreement with an engineer or designer. How was it resolved?" | Collaboration | Evidence settled it; changed their mind or persuaded; stayed in good terms | "I'm the PM, so I decided"; or gave up and resented it | [S5]; [P4] |
| 5 | "When it isn't obvious what you should work on, how do you decide?" | Self-direction | A system: goals or OKRs, metrics, customer input | Whatever is urgent or interesting; waits to be told | [P3] #4 |

#### Senior PM

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "What strategy did you set or shape for your area in the past year — and what did you decide *not* to do?" | Strategy | A few clear bets tied to business goals; explicit choices not to pursue | The roadmap recited as a feature list; nothing deprioritised | [S5] strategy; [P2]; [P5] |
| 2 | "What's your most impactful launch? Would it have happened without you?" | Impact; honesty about attribution | A quantified result; a candid counterfactual | Takes credit for everything; no number | [S5] impact |
| 3 | "Tell me about a decision you had to make without enough data." | Judgment under uncertainty | States assumptions; plans how to check them later; treats reversible decisions differently | Freezes, or guesses with no follow-up | [P3] #1 |
| 4 | "Tell me about a product bet that didn't work. What did you learn?" | Self-awareness; risk-taking | A real failure, what they missed, what changed | "I haven't really had failures." One source: a PM who has never failed has never shipped much. | Search summary of coaching sources (practitioner opinion) |
| 5 | (B2B) "How do you prepare sales, support and marketing for a launch?" | Go-to-market collaboration | Prepares those teams ahead (docs, training, feedback loop) | "Marketing handles that" | [P3] #6 |

#### Lead PM / Group PM / Head of Product

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Describe the product team you lead: how many PMs, their levels, and what each owns." | Real scope | Exact numbers and areas | No direct reports; a "lead" title only | Synthesis. A group PM typically supports 2–4 PMs; GitLab's director role manages 4–6 [P6][P7] |
| 2 | "Tell me about a PM on your team who was struggling. What did you do?" | Coaching | Diagnosed the cause; specific coaching; outcome | Took over the PM's work, or let it drift | Synthesis, parallel to [E4] |
| 3 | "How do you decide what each of your teams works on, and how do you measure it?" | Multi-team direction | Shared goals; explicit trade-offs between teams; clear metrics | Assigns features top-down; no measures | Synthesis; head-of-product vision question (startup.jobs, via search) |
| 4 | "Tell me about a time you disagreed with leadership or the CEO on product direction." | Influence upward | Evidence-based; escalated well; accepted the outcome | Never disagrees, or turned it into a fight | [P2] ("Is consensus always a good thing?") |
| 5 | "Tell me about a PM you hired. What did you look for?" | Hiring | Clear criteria; honest about outcomes | Never hired; criteria limited to "smart" or "culture" | Synthesis |

**Seniority differences (PM):** common ladders run APM → PM → Senior PM → Group PM → Director → VP/CPO. They vary by company, with no single standard [P6].
- **Scope:** scoped features with support → full ownership of a product area → product-line strategy → several PMs and teams → multi-quarter strategy and org design [P6].
- **Impact metrics:** juniors describe output. Mid-level PMs name a metric they moved. Seniors tie strategy to business outcomes and can say what they chose not to do. Leads describe outcomes across teams and the growth of their PMs.
- **Leadership:** by influence at every level [P2]. Formal people management starts at Group PM.
- Senior → Group PM is often cited as the hardest transition (practitioner opinion [P6]).

**Red flags (PM):**
1. **Features without problems or outcomes.** Vague answers, a feature-list focus, no metrics, no user problem [P4][P5].
2. **"CEO of the product" posture.** Makes technical decisions; dismisses engineering or other input; describes what they "would do" instead of what they did [P2][P3][P4]. Norton is specific about former engineers who keep taking the technical decisions: they "will crash spectacularly" [P2].

---

### 4.3 Account Executive (B2B SaaS)

**What sources say:**
- **Recruiters (Betts):** ask about deals closed, sales method, average deal size and cycle length, the split between net-new and existing customers, how much pipeline they source themselves, wins and losses, and how they qualify [A1].
- **Lemkin (SaaStr):** can they explain the *value* of your product (not features) as if to a customer; a lost deal and what came after; resilience; first 30 days; coachability; "would you buy from them?" [A2].
- **Roberge (HubSpot):** five traits: coachability, curiosity, prior success, intelligence, work ethic [A4]. HubSpot's own regression found "closing ability correlated negatively. The pushier the account executive, the worse the result" [A3].
- **Segments:** SMB cycles are under half the length of mid-market ones. Mid-market runs 3–6 months. Enterprise runs 6 months to over a year, with 6–10 decision makers plus procurement, security and legal [A6]. These are vendor-content figures, and the definitions vary by company [A6].

**Italy constraint (applies to every AE question).** Asking for OTE, commission earned, or pay documents such as payslips or the CU is asking about pay history, which D.Lgs. 96/2026 bans [L7][L8]. US advice to request the W-2 and comp plan [A8] cannot be followed in Italy. Asking about **quota attainment as a percentage** is about performance, not pay. Whether a strict reading treats it as indirect pay data when commission maps directly to attainment is unresolved; see the open doubts in §5.

#### Junior AE (SMB, or SDR moving to AE; about 0–2 years closing)

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Walk me through your current role: what you sell, to whom, average deal size, sales cycle, and how many deals you close a month." | Numbers fluency; relevance of the motion | Answers precisely and quickly; the numbers are consistent with each other | Vague; can't give deal size or cycle | [A1] |
| 2 | "Where do your opportunities come from — inbound, SDRs, or outbound you source yourself? Roughly what share?" | Prospecting; self-sourcing | Knows the split; has a self-sourced example | 100% inbound and dismissive of prospecting, or dismissive of marketing leads | [A1]; the marketing-leads red flag appeared in search results, original source not isolated |
| 3 | "How did you do against your target over the last two periods, and how was the target set?" | Prior success, with context | A percentage per period, honest about misses, context (ramp, territory) | "Not sure" or "it depends"; a round "always over 100%" with no detail | [A1][A7][A8] |
| 4 | "Tell me about a deal you lost. What happened, and what did you do differently afterwards?" | Learning; resilience | Owns the cause; a concrete change since | Blames price, product or marketing | [A1][A2] |
| 5 | "In 30 seconds, how would you explain to a prospect why they'd buy our product?" | Preparation; value framing | Customer problem and value in plain words | Lists features; hasn't looked at the company. Lemkin calls this "a red flag" | [A2] |
| 6 | "What's the most useful coaching a manager gave you, and how did you apply it?" | Coachability | A specific piece of feedback → a change in behaviour → a result | No example, or "I already knew that" | [A2][A4] |

#### Mid-level AE (mid-market)

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Describe a typical deal: size, length, and who is involved on the buyer side." | Fit with the segment | Names the roles involved (department head, finance, technical evaluator); numbers consistent with mid-market | Single contact; can't describe the buying process | [A1][A6] |
| 2 | "Walk me through the discovery on a recent deal: what did you need to learn, and from whom?" | Discovery skill | Pain, business impact, decision process, budget, timeline; specific questions asked | Went straight to the demo; discovery means "understanding their needs" with nothing behind it | startup.jobs (via search) [A9] |
| 3 | "How do you decide which deals to spend time on, and when do you drop one?" | Qualification | Explicit criteria; an example of disqualifying a deal early | "Every deal can close"; chases everything | [A1] |
| 4 | "How did you do against target over the last 2–3 periods? Was the territory established or new?" | Consistency; context | Per-period numbers; explains the variance | Gives only the best year; evasive | [A8] (vendor blog) |
| 5 | "Tell me about a deal you won against a competitor or against 'do nothing'. What made the difference?" | Competitive selling | A specific tactic tied to the customer's priorities | "We were cheaper"; "they liked me" | [A11] (Yardstick, via search); [A1] wins and losses |

#### Senior AE (enterprise)

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Tell me about the largest or most complex deal you closed: size, length, who was involved on both sides, and your role." | Enterprise complexity; their own role | Maps economic buyer, champion, procurement, security and legal; clear about what they did versus the solutions engineer or manager | Single-threaded; can't describe the buying process | [A6][A10] |
| 2 | "How do you build a champion — and what do you do when your champion leaves?" | Multi-threading | Several relationships at several levels; a real example of recovering | "That's never happened" or "the deal died" | Synthesis (enterprise = stakeholder mapping [A6]) |
| 3 | "How accurate is your forecast? Tell me about a deal that slipped and why." | Forecast discipline | Knows commit versus best case; owns the slip and the lesson | "Deals just slip"; blames the customer | Synthesis |
| 4 | "How do you plan your territory or account list at the start of a year?" | Account planning | Prioritised accounts, a reason for each, a pipeline-coverage plan | No plan; works whatever comes in | [A10] (Built In enterprise AE interview, via search) |
| 5 | "How did you do against target over the last three years, and how were the targets set?" | Sustained performance | Per-year numbers with context | Only one great year; can't describe the targets | [A7][A8] |

#### Sales Manager / Team Lead

| # | Question | Tests | Strong | Weak | Src |
|---|---|---|---|---|---|
| 1 | "Describe your team: how many reps, which segment, and how many hit target last year." | Real scope; how they read their team | Knows the distribution across reps, not only the team total | Talks only about their own past selling | Synthesis; HubSpot's Dan Tyre flags candidates who spend the time on their own experience [A5] |
| 2 | "A rep has missed target three months in a row. What do you do?" | Performance management | Direct but supportive; diagnoses the cause; concrete help (joining calls) | Too harsh or too soft. HubSpot: "A candidate who's overly harsh… is just as bad as one who's too soft" | [A5] Q26 |
| 3 | "What do you look for when you hire a rep? Tell me about a hire that didn't work out." | Hiring judgment | Explicit traits (coachability, curiosity…); learned from a mis-hire | "Hunger" only; past numbers only | [A5] Q31; [A4] |
| 4 | "What does a good coaching session with a rep look like?" | Coaching | Skill-focused, with clear goals and follow-up | A numbers review only | [A5] Q29 |
| 5 | "How do you run your pipeline and forecast review?" | Process; forecasting | A set cadence, clear stage criteria, tracks accuracy | Gut feel; ignores the sales process | [A5] Q7/Q14 |

**Seniority differences (AE):**
- **Scope:** SMB, fast and transactional deals with one decision maker → mid-market (3–6 month cycles, departmental and finance stakeholders) → enterprise (6–12+ months, 6–10 decision makers plus procurement, security and legal) → a team of reps [A6].
- **Ownership:** a junior works the deals given to them. A senior plans the territory, builds pipeline, and multi-threads. A manager owns the team number, forecasting and hiring [A5][A6].
- **Metrics:** junior: activity, conversion, number of deals. Mid and senior: attainment over several periods, deal size, cycle, win rate. Manager: share of the team at target, forecast accuracy, ramp time of new hires.
- A mixed point from one forum anecdote: hiring managers may reject SMB-only candidates for enterprise roles, and mid-market is suggested as the stepping stone [A10]. That is a single data point.

**Red flags (AE):**
1. **Evasive or inconsistent numbers.** Can't give quota, attainment, deal size or cycle, or the numbers don't add up [A1][A7]. A spotless "always 140%" record with no context deserves follow-up; one practitioner calls a perfect record "a subtle red flag" (seen in search results, original source not isolated).
2. **Blames losses on others, or can't explain the value of what they sell** [A2]. HubSpot's regression suggests a pushy "closer" style predicts worse results [A3], from a single company with no published sample size.

---

## 5. Source conflicts and open doubts

1. **Asking about pay.** Many US sources [S4][S2] and older SHRM advice [S1] include compensation questions, and US sales sources recommend verifying earnings with a W-2 [A8]. Since 7 June 2026 that is illegal in Italy for *history* [L7][L8]. Open question: is asking *expectations* still fine? The directive does not ban it, but I found no Italian source that confirms it explicitly.
2. **Quota attainment and the pay-history ban.** No source addresses this. A cautious script would ask for attainment percentage and context only, and never for earnings or OTE achieved. **Needs a lawyer's view.**
3. **D.Lgs. 179/2026.** Two secondary sources agree on art. 41 and the 23 October 2026 effective date. One attaches a PDF named "D.Lgs. 25 settembre 2026 n. 178". **Check the number, date and text on Normattiva.**
4. **D.Lgs. 276/2003 art. 10 wording.** Seen only through secondary sources. Verify the exact list of protected grounds.
5. **Whether art. 1-bis D.Lgs. 152/1997 covers candidates (not just hires).** Doctrine is split, and the "integralmente automatizzati" wording added in 2023 is debated [L17], plus search summaries. D.Lgs. 179/2026 appears to cite it for hiring decisions, which suggests yes.
6. **Art. 26 AI Act timing.** I infer it follows the Annex III postponement to 2 December 2027. FPF does not name art. 26 explicitly [L12].
7. **Emotion recognition.** The Commission guidelines are non-binding [L14][L15]. It is unclear where "prosody-based engagement scoring" ends and emotion recognition begins. Safest course: no paralinguistic scoring at all.
8. **Order of practicalities** (early knock-outs or late) differs between sources [S3][S7]. This is a design choice, not a settled best practice.
9. **Past attainment as a predictor.** Betts treats sales history as a "historical performance indicator" [A1]. Others argue past quota says little about the next role [A7]. Roberge counts "prior success" as one of five traits, not the main one [A4]. Weight it, don't gate on it.
10. **"I" versus "we".** Coaching sources favour "I" for one's own decisions; one forum voice reads "we" as teamwork [E6]. None has data.
11. **Evidence quality overall.** Almost all question-level guidance is practitioner opinion. The only quantitative evidence found was Sackett et al. on structured interviews [S6], itself contested, and HubSpot's internal regression [A3], with no sample size. Lenny's funnel figures come from Ashby data on 75,000+ applications [S5] and describe the process, not its predictive validity.
12. **Italian market specifics** (typical notice periods by CCNL, local AE deal sizes, PM title conventions in Italian companies): I found no sources. Do not hard-code them.

---

## 6. Sources

### §2 Screen structure
- [S1] SHRM: Tips for recruiters, how to conduct effective phone screens (2016). https://www.shrm.org/topics-tools/news/talent-acquisition/tips-recruiters-how-to-conduct-effective-phone-screens
- [S2] Metaview: How to conduct a recruiter phone screen. https://content.metaview.ai/how-to-conduct-recruiter-phone-screen/
- [S3] Recruiterflow: Phone screen interview, what to ask and how to run one in 20 minutes. https://recruiterflow.com/blog/phone-screen-interview/
- [S4] Formation: The software engineer's guide to common recruiter screen questions. https://formation.dev/blog/software-engineers-guide-to-common-recruiter-questions
- [S5] Lenny's Newsletter: How to interview product managers (free portion). https://lennysnewsletter.com/p/how-to-interview-product-managers
- [S6] Sackett et al., follow-up discussion in Industrial and Organizational Psychology (Cambridge). https://www.cambridge.org/core/product/A20984B138319E3D432E643978BF026D/core-reader ; SIOP commentary: https://www.siop.org/tip-article/is-cognitive-ability-the-best-predictor-of-job-performance
- [S7] Manifest: Software engineer hiring checklist (vendor template). https://app.manifest.ly/public/checklists/7001c2c0fbd545af09feaa50ce3cede3

### §3 Legal
- [L1] Statuto dei Lavoratori art. 8 (text and commentary). https://leggeinchiaro.it/articolo-8-statuto-lavoratori-divieto-indagini-sulle-opinioni/
- [L2] ECnews: I divieti di discriminazione in fase preassuntiva. https://www.ecnews.it/lavoro/speciale-della-settimana/divieti-discriminazione-fase-preassuntiva/
- [L3] Codice privacy art. 113 (Brocardi). https://brocardi.it/codice-della-privacy/parte-ii/titolo-viii/capo-ii/art113.html
- [L4] D.Lgs. 198/2006, Codice delle pari opportunità (Ministero del Lavoro PDF). https://www.lavoro.gov.it/sites/default/files/archivio-doc-pregressi/DTL_RI_modulistica/Codice%20delle%20Pari%20Opportunit%C3%A0%20D.Lgs.%2011%20aprile%202006%20n.%20198.pdf
- [L5] D.Lgs. 216/2003. https://presidenza.governo.it/USRI/confessioni/norme/dlegislativo_216_2003.pdf
- [L6] D.Lgs. 7 maggio 2026 n. 96 (Normattiva). https://www.normattiva.it/eli/id/2026/06/01/26G00112/ORIGINAL
- [L7] ECnews: Trasparenza retributiva e accesso al lavoro (D.Lgs. 96/2026). https://www.ecnews.it/lavoro/rapporto-di-lavoro/gestione-del-rapporto/trasparenza-retributiva-e-accesso-al-lavoro-i-nuovi-obblighi-introdotti-dal-d-lgs-n-96-2026/
- [L8] Osborne Clarke: Trasparenza retributiva di genere. https://www.osborneclarke.com/it/insights/trasparenza-retributiva-di-genere
- [L9] EU AI Act, Article 50. https://artificialintelligenceact.eu/article/50/
- [L10] EU AI Act Service Desk: Employment (Annex III point 4). https://ai-act-service-desk.ec.europa.eu/en/employment-0
- [L11] RTR (Austrian regulator): Deployer obligations. https://www.rtr.at/rtr/service/ki-servicestelle/ai-act/Deployer_obligations.en.html
- [L12] Future of Privacy Forum: The AI Act implementation timeline under the AI Omnibus. https://fpf.org/blog/the-ai-act-implementation-timeline-what-changes-under-the-ai-omnibus
- [L13] White & Case: EU AI Omnibus enters into force. https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act
- [L14] CMS: Commission guidelines on prohibited AI practices, part II. https://cms.law/en/gbr/legal-updates/eu-commission-issues-guidelines-on-prohibited-ai-practices-part-ii
- [L15] Wolters Kluwer: The prohibition of AI emotion recognition in the workplace. https://legalblogs.wolterskluwer.com/global-workplace-law-and-policy/the-prohibition-of-ai-emotion-recognition-technologies-in-the-workplace-under-the-ai-act/
- [L16] IAPP: EDPB puts ADMT-based recruitment in focus (11 Nov 2026). https://iapp.org/news/a/edpb-puts-admt-based-recruitment-in-focus-under-coordinated-enforcement-framework
- [L17] LentePubblica: Selezione del personale con IA, screening automatico (15 Oct 2026). https://lentepubblica.it/cittadini-e-imprese/selezione-personale-con-ia-screening-automatico/
- [L18] Diritto.it: Licenziamento "algoritmico"? Per il d.lgs. n. 179/2026 è nullo. https://www.diritto.it/?p=252333
- [L19] Il Sole 24 Ore (EN): Law 132/2025, transparency obligation on AI use. https://en.ilsole24ore.com/art/use-of-the-company-transparency-obligation-AHczXSVD
- [L20] GDPR art. 13 and art. 22 (consolidated text). https://gdpr-info.eu/art-13-gdpr/ ; https://gdpr-info.eu/art-22-gdpr/
- [L21] Pinsent Masons: EU GDPR enforcement puts spotlight on AI-driven recruitment (seen via search; not fully read). https://www.pinsentmasons.com/out-law/news/eu-gdpr-enforcement-puts-spotlight-on-ai-driven-recruitment

### §4.1 Software Engineer
- [E1] RippleMatch: Acing a phone screen for a software engineering role, tips from a technical recruiter. https://ripplematch.com/career-advice/acing-a-phone-screen-for-a-software-engineering-role-tips-from-a-technical-recruiter-73b69c4c
- [E3] Dropbox Engineering Career Framework. https://dropbox.github.io/dbx-career-framework/what_is_impact.html ; https://dropbox.tech/culture/our-updated-engineering-career-framework
- [E4] Adam Kalsey: Software engineering manager interview questions. https://www.kalsey.com/2020/08/software_engineering_manager_interview_questions/
- [E5] Will Larson: Interviewing senior engineering leaders. https://lethain.com/interviewing-senior-eng-leaders/
- [E6] "I vs we" sources (coaching and forum, practitioner opinion): https://formation.dev/blog/the-interview-habit-that-makes-senior-engineers-look-less-senior-and-how-to-fix-it ; https://www.teamblind.com/post/we-vs-i-mindset-czffephs
- [E7] Workable: Engineering manager interview questions (low quality; used only to note that). https://resources.workable.com/engineering-manager-interview-questions
- [E8] MangoApps: Software engineer structured interview scorecard template (vendor). https://www.mangoapps.com/templates/recruiting_job/software-engineer-structured-interview-scorecard

### §4.2 Product Manager
- [S5] Lenny's Newsletter (above)
- [P2] Ken Norton: How to hire a product manager. https://www.bringthedonuts.com/essays/productmanager.html
- [P3] Adam Kalsey: How to interview product managers (2025). https://kalsey.com/2025/11/how_to_interview_product_managers/
- [P4] LinkedIn Talent Solutions: 5 essential traits of product management candidates. https://business.linkedin.com/talent-solutions/cx/19/01/5-essential-traits-of-product-management-candidates-jerboa/3qc
- [P5] Intelligent People: Red flags when interviewing product manager candidates. https://www.intelligentpeople.co.uk/employer-advice/common-red-flags-to-watch-for-when-interviewing-product-manager-candidates/
- [P6] PM levels (secondary, via search): https://www.mindtheproduct.com/product-management-hierarchy/ ; https://www.tryexponent.com/blog/product-manager-career-path
- [P7] GitLab: Product management leadership job family. https://handbook.gitlab.com/job-description-library/product/product-management-leadership/
- Head of product question bank (via search): https://startup.jobs/interview-questions/head-of-product

### §4.3 Account Executive
- [A1] Betts Recruiting: Key interview questions for hiring SaaS sales talent. https://bettsrecruiting.com/blog/key-interview-questions-to-ask-when-hiring-saas-sales-talent/
- [A2] SaaStr (Jason Lemkin): Interview questions a CEO can ask an account executive. https://www.saastr.com/dear-saastr-what-are-some-interview-questions-a-ceo-can-ask-an-account-executive
- [A3] Tomasz Tunguz: Regression in hiring (HubSpot AE data). https://tomtunguz.com/regression-in-hiring/
- [A4] Freshworks: Summary of The Sales Acceleration Formula (Mark Roberge). https://www.freshworks.com/crm/sales/resources/sales-acceleration-formula-summary-blog/
- [A5] HubSpot: Interview questions to ask a sales manager candidate. https://blog.hubspot.com/sales/interview-questions-to-ask-a-sales-manager-candidate
- [A6] ZoomInfo: Differences between SMB, mid-market and enterprise AEs (vendor content). https://pipeline.zoominfo.com/sales/difference-between-smb-midmarket-enterprise-account-executives
- [A7] GTMnow: Past quota attainment (returned 403 when fetched; content seen only via search summary). https://gtmnow.com/past-quota-attainment/
- [A8] Verifying quota attainment (vendor blog, US-centric). https://winsabove.pages.dev/blog/verify-quota-attainment
- [A9] startup.jobs: Mid-market AE interview questions (via search). https://startup.jobs/interview-questions/account-executive-mid-market
- [A11] Yardstick: Enterprise account executive interview questions (via search). https://yardstick.team/interview-questions/enterprise-account-executive
- [A10] Built In: Helping reps transition from SMB to enterprise (via search); RepVue forum anecdote. https://builtin.com/articles/help-reps-transition-smb-enterprise-sales ; https://www.repvue.com/sales-floor/posts/i-m-currently-a-senior-account-executive-i-was-reached-out-to-on-linkedin-about-an-enterprise-account-executive-role-i-did-an-interview-but-the-interviewer-didn-t-like-how-i-only-had-experience-with-smb-and-that-the-deal-sizes-were-much-smaller-how-do-i-ge
