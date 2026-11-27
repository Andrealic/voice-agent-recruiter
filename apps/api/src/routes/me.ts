import { AppError, CandidateProfileSchema, check, checkData, db, parseCv, PreferencesSchema } from "@vento/core";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { requireUser, type AppEnv } from "../auth.ts";
import { recomputeMatchesInBackground } from "../background.ts";

const MAX_CV_BYTES = 5 * 1024 * 1024;

const PROFILE_COLUMNS = "parsed, preferences, consent_at, cv_path, matches_computed_at, updated_at";

export const me = new Hono<AppEnv>().use(requireUser);

me.get("/profile", async (c) => {
  const profile = check(
    await db().from("profiles").select(PROFILE_COLUMNS).eq("user_id", c.get("userId")).maybeSingle(),
  );
  return c.json({ profile });
});

me.post("/consent", async (c) => {
  const profile = checkData(
    await db()
      .from("profiles")
      .upsert({ user_id: c.get("userId"), consent_at: new Date().toISOString() }, { onConflict: "user_id" })
      .select(PROFILE_COLUMNS)
      .single(),
  );
  return c.json({ profile });
});

me.post(
  "/cv",
  bodyLimit({ maxSize: MAX_CV_BYTES + 64 * 1024, onError: () => { throw new AppError(413, "file_too_large"); } }),
  async (c) => {
    const userId = c.get("userId");
    const body = await c.req.parseBody();
    const file = body["file"];
    if (!(file instanceof File)) throw new AppError(400, "file_required", "Send the PDF as multipart field 'file'");
    if (file.type !== "application/pdf") throw new AppError(400, "pdf_required");
    if (file.size > MAX_CV_BYTES) throw new AppError(413, "file_too_large");

    const bytes = Buffer.from(await file.arrayBuffer());
    const path = `${userId}/${Date.now()}.pdf`;
    const upload = await db().storage.from("cvs").upload(path, bytes, { contentType: "application/pdf" });
    if (upload.error) throw new Error(`Storage error: ${upload.error.message}`);

    const parsed = await parseCv(bytes.toString("base64"));
    const profile = checkData(
      await db()
        .from("profiles")
        .upsert(
          { user_id: userId, cv_path: path, parsed, updated_at: new Date().toISOString() },
          { onConflict: "user_id" },
        )
        .select(PROFILE_COLUMNS)
        .single(),
    );
    recomputeMatchesInBackground(userId);
    return c.json({ profile });
  },
);

const ProfilePatch = z.object({
  preferences: PreferencesSchema.partial().optional(),
  parsed: CandidateProfileSchema.optional(),
});

me.patch("/profile", async (c) => {
  const userId = c.get("userId");
  const patch = ProfilePatch.parse(await c.req.json());
  const current = check(
    await db().from("profiles").select("preferences").eq("user_id", userId).maybeSingle(),
  );
  const preferences = PreferencesSchema.parse({ ...(current?.preferences ?? {}), ...patch.preferences });

  const profile = checkData(
    await db()
      .from("profiles")
      .upsert(
        {
          user_id: userId,
          preferences,
          ...(patch.parsed ? { parsed: patch.parsed } : {}),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      )
      .select(PROFILE_COLUMNS)
      .single(),
  );
  recomputeMatchesInBackground(userId);
  return c.json({ profile });
});

/** Deletes CV files and the auth user. Database rows go with it (on delete cascade). */
me.delete("/", async (c) => {
  const userId = c.get("userId");
  const files = await db().storage.from("cvs").list(userId);
  if (files.error) throw new Error(`Storage error: ${files.error.message}`);
  if (files.data.length > 0) {
    const removed = await db().storage.from("cvs").remove(files.data.map((f) => `${userId}/${f.name}`));
    if (removed.error) throw new Error(`Storage error: ${removed.error.message}`);
  }
  const { error } = await db().auth.admin.deleteUser(userId);
  if (error) throw new Error(`Auth error: ${error.message}`);
  return c.body(null, 204);
});
