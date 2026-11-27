import { db } from "@vento/core";
import { createMiddleware } from "hono/factory";

export type AppEnv = { Variables: { userId: string } };

/** Verifies the Supabase access token sent by the frontend as "Authorization: Bearer <token>". */
export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  const header = c.req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;
  if (!token) return c.json({ error: "unauthorized" }, 401);

  const { data, error } = await db().auth.getUser(token);
  if (error || !data.user) return c.json({ error: "unauthorized" }, 401);

  c.set("userId", data.user.id);
  await next();
});
