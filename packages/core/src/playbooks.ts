import { readFileSync } from "node:fs";
import type { CandidateProfile } from "./llm.ts";

// Screening playbooks: role- and seniority-specific questions for the voice agent.
// Content lives in packages/core/playbooks/*.md (Italian), research in docs/research/screening-playbooks.md.
// Each file: intro text, then "## Junior", "## Mid", "## Senior", "## Lead" (or "## Tutti i livelli"),
// then "## Segnali d'allarme".

export type PlaybookRole = "software-engineer" | "product-manager" | "account-executive" | "generic";
export type PlaybookLevel = "junior" | "mid" | "senior" | "lead";

const LEVEL_HEADINGS: Record<PlaybookLevel, string> = { junior: "Junior", mid: "Mid", senior: "Senior", lead: "Lead" };
const ALL_LEVELS_HEADING = "Tutti i livelli";
const RED_FLAGS_HEADING = "Segnali d'allarme";

// Order matters: the first match wins.
const ROLE_PATTERNS: [PlaybookRole, RegExp][] = [
  // Sales roles first, so "Account Manager" never falls into product or engineering.
  [
    "account-executive",
    /\b(account executive|account manager|sales (manager|executive|representative|director|lead)|head of .*sales|business development (manager|representative|executive)|\bAE\b|commerciale|venditore)/i,
  ],
  ["product-manager", /\b(product manager|product owner|product lead|head of product|group product|director of product|\bPM\b)/i],
  [
    "software-engineer",
    /\b(software|backend|back-end|frontend|front-end|full.?stack|developer|sviluppatore|programmatore|engineering manager|platform engineer|site reliability|\bSRE\b|devops|(?<!solutions |support |sales )engineer)/i,
  ],
];

/** Picks the playbook role from the job title. Roles outside the playbooks get "generic". */
export function roleFromTitle(title: string): PlaybookRole {
  // Product marketing and product design are not product management.
  if (/product (marketing|design)/i.test(title)) return "generic";
  return ROLE_PATTERNS.find(([, pattern]) => pattern.test(title))?.[0] ?? "generic";
}

/**
 * The job title decides the level when it states one; otherwise the candidate's seniority does.
 * We screen for the level of the job, not of the candidate.
 */
export function levelFor(title: string, candidateSeniority: CandidateProfile["seniority"]): PlaybookLevel {
  // "Manager" in these role names is not a people-management level.
  title = title.replace(/product manager|account manager|product owner|program manager|project manager/gi, "");
  if (/\b(lead|manager|head|director|direttore|responsabile|vp|group)\b/i.test(title)) return "lead";
  if (/\b(senior|sr\.?|staff|principal)\b/i.test(title)) return "senior";
  if (/\b(junior|jr\.?|intern|internship|stage|stagista|graduate|entry)\b/i.test(title)) return "junior";
  if (/\b(mid|intermediate)\b/i.test(title)) return "mid";
  switch (candidateSeniority) {
    case "intern":
    case "junior":
      return "junior";
    case "mid":
      return "mid";
    case "senior":
      return "senior";
    default:
      return "lead";
  }
}

function sections(markdown: string): { intro: string; byHeading: Map<string, string> } {
  const [intro = "", ...rest] = markdown.split(/^## /m);
  const byHeading = new Map<string, string>();
  for (const block of rest) {
    const newline = block.indexOf("\n");
    byHeading.set(block.slice(0, newline).trim(), block.slice(newline + 1).trim());
  }
  return { intro: intro.replace(/^# .*\n/, "").trim(), byHeading };
}

const cache = new Map<PlaybookRole, ReturnType<typeof sections>>();

function load(role: PlaybookRole) {
  let parsed = cache.get(role);
  if (!parsed) {
    parsed = sections(readFileSync(new URL(`../playbooks/${role}.md`, import.meta.url), "utf8"));
    cache.set(role, parsed);
  }
  return parsed;
}

export interface Playbook {
  role: PlaybookRole;
  level: PlaybookLevel;
  /** Text for the agent's {{screening_playbook}} dynamic variable. */
  text: string;
}

export function playbookFor(jobTitle: string, candidateSeniority: CandidateProfile["seniority"]): Playbook {
  const role = roleFromTitle(jobTitle);
  const level = levelFor(jobTitle, candidateSeniority);
  const { intro, byHeading } = load(role);
  const questions = byHeading.get(LEVEL_HEADINGS[level]) ?? byHeading.get(ALL_LEVELS_HEADING);
  if (!questions) throw new Error(`Playbook ${role} has no section for level ${level}`);
  const redFlags = byHeading.get(RED_FLAGS_HEADING);

  const text = [
    intro,
    `Domande tra cui scegliere (livello ${LEVEL_HEADINGS[level]}). Fanne tre o quattro, una alla volta, adattandole all'annuncio:`,
    questions,
    redFlags ? `Segnali d'allarme da notare (non dirli al candidato):\n${redFlags}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  return { role, level, text };
}
