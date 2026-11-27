import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, test } from "node:test";
import { fetchBoard } from "./ats.ts";
import { dedupe } from "./ingest.ts";
import { htmlToText } from "./text.ts";
import type { NormalizedJob } from "./types.ts";

// Fixtures are trimmed real responses from the public board APIs (November 2026).
const fixture = async (name: string) =>
  JSON.parse(await readFile(new URL(`./fixtures/${name}.json`, import.meta.url), "utf8"));

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function mockFetch(body: unknown, seen: string[] = []) {
  globalThis.fetch = (async (url: string | URL) => {
    seen.push(String(url));
    return new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
  return seen;
}

function assertComplete(job: NormalizedJob) {
  assert.ok(job.external_id);
  assert.ok(job.title);
  assert.ok(job.apply_url.startsWith("https://"));
  assert.ok(job.description.length > 0);
  assert.ok(!/<[a-z]/i.test(job.description), "description must not contain HTML tags");
}

test("greenhouse: decodes double-encoded HTML content", async () => {
  mockFetch(await fixture("greenhouse"));
  const jobs = await fetchBoard({ ats: "greenhouse", slug: "stripe", name: "Stripe" });
  assert.equal(jobs.length, 2);
  jobs.forEach(assertComplete);
  assert.equal(jobs[0]?.company_name, "Stripe");
  assert.ok(!jobs[0]?.description.includes("&lt;"));
});

test("lever: uses the EU host and maps workplace type", async () => {
  const seen = mockFetch(await fixture("lever"));
  const jobs = await fetchBoard({ ats: "lever", slug: "prima", eu: true });
  assert.ok(seen[0]?.startsWith("https://api.eu.lever.co/"));
  assert.equal(jobs.length, 1);
  jobs.forEach(assertComplete);
  assert.equal(jobs[0]?.remote, null); // fixture is "hybrid"
  assert.ok(jobs[0]?.published_at);
});

test("ashby: reads remote flag and secondary locations", async () => {
  mockFetch(await fixture("ashby"));
  const jobs = await fetchBoard({ ats: "ashby", slug: "ashby" });
  assert.equal(jobs.length, 2);
  jobs.forEach(assertComplete);
  assert.equal(jobs[0]?.remote, true);
  assert.ok(jobs[0]?.location?.includes("Italy"));
});

test("fetch errors include the URL and status", async () => {
  globalThis.fetch = (async () => new Response("not found", { status: 404 })) as typeof fetch;
  await assert.rejects(fetchBoard({ ats: "ashby", slug: "missing" }), /returned 404/);
});

test("dedupe drops same id and same title+location", () => {
  const base: NormalizedJob = {
    source: "greenhouse",
    company_slug: "x",
    external_id: "1",
    company_name: "X",
    title: "Engineer",
    location: "Milan",
    remote: null,
    description: "d",
    apply_url: "https://x",
    published_at: null,
  };
  const jobs = dedupe([
    base,
    { ...base },
    { ...base, external_id: "2", title: "engineer " },
    { ...base, external_id: "3", location: "Rome" },
  ]);
  assert.deepEqual(
    jobs.map((j) => j.external_id),
    ["1", "3"],
  );
});

test("htmlToText keeps list items and decodes entities", () => {
  assert.equal(htmlToText("<p>A &amp; B</p><ul><li>one</li><li>two</li></ul>"), "A & B\n- one\n- two");
});
