import { serve } from "@hono/node-server";
import { AppError, envInt, handleVoiceWebhook } from "@vento/core";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { ZodError } from "zod";
import { calls } from "./routes/calls.ts";
import { jobs, matches } from "./routes/matches.ts";
import { me } from "./routes/me.ts";

const app = new Hono();

app.use(logger());
app.use(
  "*",
  cors({
    origin: (process.env.CORS_ORIGIN ?? "http://localhost:5173").split(","),
    allowHeaders: ["authorization", "content-type"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  }),
);

app.get("/health", (c) => c.json({ ok: true }));
app.route("/me", me);
app.route("/matches", matches);
app.route("/jobs", jobs);
app.route("/calls", calls);

// ElevenLabs post-call webhook. Authenticated by HMAC signature, not by user token.
app.post("/webhooks/elevenlabs", async (c) => {
  const rawBody = await c.req.text();
  const signature = c.req.header("elevenlabs-signature") ?? "";
  let result: { handled: boolean };
  try {
    result = await handleVoiceWebhook(rawBody, signature);
  } catch (error) {
    console.warn("Rejected ElevenLabs webhook", error);
    return c.json({ error: "invalid_signature" }, 401);
  }
  if (!result.handled) console.warn("ElevenLabs webhook not matched to a call");
  return c.json({ received: true });
});

app.onError((error, c) => {
  if (error instanceof AppError) return c.json({ error: error.code, message: error.message }, error.status);
  if (error instanceof ZodError) return c.json({ error: "invalid_request", issues: error.issues }, 400);
  if (error instanceof SyntaxError) return c.json({ error: "invalid_json" }, 400);
  console.error(error);
  return c.json({ error: "internal_error" }, 500);
});

const port = envInt("PORT", 8787);
serve({ fetch: app.fetch, port }, () => console.log(`API listening on http://localhost:${port}`));
