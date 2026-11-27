import { z } from "zod";

export const PreferencesSchema = z.object({
  remote_only: z.boolean().default(false),
  /** Free-text places matched against job locations, e.g. "Milan", "Italy". Empty means anywhere. */
  locations: z.array(z.string()).default([]),
  target_roles: z.array(z.string()).default([]),
  /** Minimum gross annual salary in EUR. */
  min_salary: z.number().nullable().default(null),
  /** Language of match reasons and of the voice call. */
  language: z.enum(["it", "en"]).default("it"),
});
export type Preferences = z.infer<typeof PreferencesSchema>;

export type AtsSource = "greenhouse" | "lever" | "ashby";

/** One public job board in companies.json. */
export interface CompanyBoard {
  ats: AtsSource;
  slug: string;
  name?: string;
  /** Lever only: the company is on the EU instance (api.eu.lever.co). */
  eu?: boolean;
}

/** A job in the shape of the jobs table, before insert. */
export interface NormalizedJob {
  source: AtsSource;
  company_slug: string;
  external_id: string;
  company_name: string;
  title: string;
  location: string | null;
  remote: boolean | null;
  description: string;
  apply_url: string;
  published_at: string | null;
}
