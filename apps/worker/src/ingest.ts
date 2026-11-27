import { readFile } from "node:fs/promises";
import { checkData, computeMatches, db, ingestBoards, type CompanyBoard } from "@vento/core";

// Scheduled job: reads all boards in companies.json, then recomputes matches for every user with a CV.
// Flags: --dry-run (fetch only, no database), --skip-matching.

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const skipMatching = args.has("--skip-matching") || dryRun;

const boards = JSON.parse(
  await readFile(new URL("../companies.json", import.meta.url), "utf8"),
) as CompanyBoard[];

const results = await ingestBoards(boards, { dryRun });
for (const r of results) console.log(`${r.error ? "FAIL" : "ok  "} ${r.board.padEnd(28)} ${r.jobs} jobs${r.error ? ` (${r.error})` : ""}`);
const failed = results.filter((r) => r.error).length;
console.log(`Boards: ${results.length - failed} ok, ${failed} failed. Jobs: ${results.reduce((n, r) => n + r.jobs, 0)}.`);

if (!skipMatching) {
  const profiles = checkData(await db().from("profiles").select("user_id").not("parsed", "is", null));
  for (const { user_id } of profiles) {
    try {
      const { matches } = await computeMatches(user_id);
      console.log(`matches ${user_id}: ${matches}`);
    } catch (error) {
      console.error(`matches ${user_id} failed`, error);
    }
  }
}

if (failed === results.length) process.exit(1);
