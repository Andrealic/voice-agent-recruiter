import { fetchBoard } from "./ats.ts";
import { check, db } from "./db.ts";
import type { CompanyBoard, NormalizedJob } from "./types.ts";

const UPSERT_CHUNK = 500;

/**
 * Drops repeated postings of one board: same external id, or same title and location.
 * Postgres also rejects an upsert batch that contains the same key twice.
 */
export function dedupe(jobs: NormalizedJob[]): NormalizedJob[] {
  const seen = new Set<string>();
  return jobs.filter((job) => {
    const keys = [`id:${job.external_id}`, `tl:${job.title.trim().toLowerCase()}|${job.location?.trim().toLowerCase() ?? ""}`];
    if (keys.some((key) => seen.has(key))) return false;
    keys.forEach((key) => seen.add(key));
    return true;
  });
}

export interface BoardResult {
  board: string;
  jobs: number;
  error?: string;
}

/**
 * Reads every board, upserts its jobs and marks jobs no longer on the board as inactive.
 * A board that fails keeps its jobs unchanged. With dryRun, nothing is written.
 */
export async function ingestBoards(boards: CompanyBoard[], { dryRun = false } = {}): Promise<BoardResult[]> {
  const runStart = new Date().toISOString();
  const results: BoardResult[] = [];

  for (const board of boards) {
    const label = `${board.ats}:${board.slug}`;
    try {
      const jobs = dedupe(await fetchBoard(board));
      if (!dryRun) {
        for (let i = 0; i < jobs.length; i += UPSERT_CHUNK) {
          const rows = jobs
            .slice(i, i + UPSERT_CHUNK)
            .map((job) => ({ ...job, active: true, last_seen_at: runStart }));
          check(await db().from("jobs").upsert(rows, { onConflict: "source,company_slug,external_id" }));
        }
        check(
          await db()
            .from("jobs")
            .update({ active: false })
            .eq("source", board.ats)
            .eq("company_slug", board.slug)
            .eq("active", true)
            .lt("last_seen_at", runStart),
        );
      }
      results.push({ board: label, jobs: jobs.length });
    } catch (error) {
      results.push({ board: label, jobs: 0, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return results;
}
