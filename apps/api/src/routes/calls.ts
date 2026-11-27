import { AppError, check, checkData, db, startCall } from "@vento/core";
import { Hono } from "hono";
import { z } from "zod";
import { requireUser, type AppEnv } from "../auth.ts";

export const calls = new Hono<AppEnv>().use(requireUser);

const StartCall = z.object({ job_id: z.uuid() });

/** "Chiamami": creates a call and returns what the frontend needs to start the ElevenLabs session. */
calls.post("/", async (c) => {
  const { job_id } = StartCall.parse(await c.req.json());
  return c.json(await startCall(c.get("userId"), job_id), 201);
});

calls.get("/", async (c) => {
  const rows = checkData(
    await db()
      .from("calls")
      .select("id, status, summary, duration_secs, created_at, ended_at, job:jobs(id, title, company_name)")
      .eq("user_id", c.get("userId"))
      .order("created_at", { ascending: false }),
  );
  return c.json({ calls: rows });
});

calls.get("/:callId", async (c) => {
  const callId = z.uuid().parse(c.req.param("callId"));
  const call = check(
    await db()
      .from("calls")
      .select(
        "id, status, summary, transcript, data_collection, duration_secs, created_at, ended_at, job:jobs(id, title, company_name, apply_url)",
      )
      .eq("user_id", c.get("userId"))
      .eq("id", callId)
      .maybeSingle(),
  );
  if (!call) throw new AppError(404, "call_not_found");
  return c.json({ call });
});
