import { AppError, check, checkData, db, matchThreshold } from "@vento/core";
import { Hono } from "hono";
import { z } from "zod";
import { requireUser, type AppEnv } from "../auth.ts";
import { recomputeMatchesInBackground } from "../background.ts";

const JOB_COLUMNS = "id, title, company_name, location, remote, apply_url, published_at";

export const matches = new Hono<AppEnv>().use(requireUser);

/** Matches of the current user, best first. `callable` is true when the "Chiamami" button is enabled. */
matches.get("/", async (c) => {
  const minScore = z.coerce.number().int().min(0).max(100).default(0).parse(c.req.query("min_score"));
  const rows = checkData(
    await db()
      .from("matches")
      .select(`score, reason, feedback, computed_at, job:jobs!inner(${JOB_COLUMNS})`)
      .eq("user_id", c.get("userId"))
      .eq("job.active", true)
      .gte("score", minScore)
      .order("score", { ascending: false }),
  );
  const threshold = matchThreshold();
  return c.json({ matches: rows.map((row) => ({ ...row, callable: row.score >= threshold })) });
});

matches.post("/refresh", async (c) => {
  recomputeMatchesInBackground(c.get("userId"));
  return c.json({ status: "started" }, 202);
});

export const jobs = new Hono<AppEnv>().use(requireUser);

/** Job detail with full description and the user's match, if any. */
jobs.get("/:jobId", async (c) => {
  const jobId = z.uuid().parse(c.req.param("jobId"));
  const job = check(
    await db().from("jobs").select(`${JOB_COLUMNS}, description, active`).eq("id", jobId).maybeSingle(),
  );
  if (!job) throw new AppError(404, "job_not_found");
  const match = check(
    await db()
      .from("matches")
      .select("score, reason, feedback, computed_at")
      .eq("user_id", c.get("userId"))
      .eq("job_id", jobId)
      .maybeSingle(),
  );
  return c.json({
    job,
    match: match ? { ...match, callable: job.active && match.score >= matchThreshold() } : null,
  });
});

const Feedback = z.object({ value: z.union([z.literal(1), z.literal(-1)]) });

matches.post("/:jobId/feedback", async (c) => {
  const jobId = z.uuid().parse(c.req.param("jobId"));
  const { value } = Feedback.parse(await c.req.json());
  const updated = checkData(
    await db()
      .from("matches")
      .update({ feedback: value })
      .eq("user_id", c.get("userId"))
      .eq("job_id", jobId)
      .select("job_id"),
  );
  if (updated.length === 0) throw new AppError(404, "match_not_found");
  return c.body(null, 204);
});
