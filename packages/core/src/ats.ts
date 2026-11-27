import { z } from "zod";
import { decodeEntities, htmlToText } from "./text.ts";
import type { CompanyBoard, NormalizedJob } from "./types.ts";

// Clients for public ATS job-board APIs. No auth needed.
// Each schema lists only the fields we use; zod drops the rest.

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`GET ${url} returned ${res.status}`);
  return res.json();
}

const isRemoteText = (text: string | null | undefined) => (text ? /remote/i.test(text) : false);

// --- Greenhouse: https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true

const GreenhouseResponse = z.object({
  jobs: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      absolute_url: z.string(),
      content: z.string().nullish(),
      company_name: z.string().nullish(),
      first_published: z.string().nullish(),
      updated_at: z.string().nullish(),
      location: z.object({ name: z.string().nullish() }).nullish(),
    }),
  ),
});

async function fetchGreenhouse(board: CompanyBoard): Promise<NormalizedJob[]> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board.slug)}/jobs?content=true`;
  const { jobs } = GreenhouseResponse.parse(await getJson(url));
  return jobs.map((job) => {
    const location = job.location?.name ?? null;
    return {
      source: "greenhouse",
      company_slug: board.slug,
      external_id: String(job.id),
      company_name: board.name ?? job.company_name ?? board.slug,
      title: job.title,
      location,
      remote: isRemoteText(location) ? true : null,
      // Greenhouse returns entity-encoded HTML: decode once to get HTML, then convert to text.
      description: htmlToText(decodeEntities(job.content ?? "")),
      apply_url: job.absolute_url,
      published_at: job.first_published ?? job.updated_at ?? null,
    };
  });
}

// --- Lever: https://api.lever.co/v0/postings/{slug}?mode=json (EU: api.eu.lever.co)

const LeverResponse = z.array(
  z.object({
    id: z.string(),
    text: z.string(),
    hostedUrl: z.string(),
    applyUrl: z.string().nullish(),
    descriptionPlain: z.string().nullish(),
    additionalPlain: z.string().nullish(),
    lists: z.array(z.object({ text: z.string(), content: z.string() })).nullish(),
    categories: z
      .object({ location: z.string().nullish(), allLocations: z.array(z.string()).nullish() })
      .nullish(),
    workplaceType: z.string().nullish(),
    createdAt: z.number().nullish(),
  }),
);

async function fetchLever(board: CompanyBoard): Promise<NormalizedJob[]> {
  const host = board.eu ? "api.eu.lever.co" : "api.lever.co";
  const url = `https://${host}/v0/postings/${encodeURIComponent(board.slug)}?mode=json`;
  const postings = LeverResponse.parse(await getJson(url));
  return postings.map((posting) => {
    const locations = posting.categories?.allLocations?.length
      ? posting.categories.allLocations
      : [posting.categories?.location].filter((l): l is string => !!l);
    const location = locations.join("; ") || null;
    const lists = (posting.lists ?? []).map((list) => `${list.text}\n${htmlToText(list.content)}`);
    const workplace = posting.workplaceType?.toLowerCase();
    return {
      source: "lever",
      company_slug: board.slug,
      external_id: posting.id,
      company_name: board.name ?? board.slug,
      title: posting.text,
      location,
      remote: workplace === "remote" ? true : workplace === "onsite" ? false : isRemoteText(location) ? true : null,
      description: [posting.descriptionPlain, ...lists, posting.additionalPlain]
        .filter(Boolean)
        .join("\n\n")
        .trim(),
      apply_url: posting.applyUrl ?? posting.hostedUrl,
      published_at: posting.createdAt ? new Date(posting.createdAt).toISOString() : null,
    };
  });
}

// --- Ashby: https://api.ashbyhq.com/posting-api/job-board/{slug}

const AshbyResponse = z.object({
  jobs: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      location: z.string().nullish(),
      secondaryLocations: z.array(z.object({ location: z.string() })).nullish(),
      isRemote: z.boolean().nullish(),
      workplaceType: z.string().nullish(),
      isListed: z.boolean().nullish(),
      jobUrl: z.string(),
      applyUrl: z.string().nullish(),
      descriptionPlain: z.string().nullish(),
      descriptionHtml: z.string().nullish(),
      publishedAt: z.string().nullish(),
    }),
  ),
});

async function fetchAshby(board: CompanyBoard): Promise<NormalizedJob[]> {
  const url = `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(board.slug)}`;
  const { jobs } = AshbyResponse.parse(await getJson(url));
  return jobs
    .filter((job) => job.isListed !== false)
    .map((job) => {
      const locations = [job.location, ...(job.secondaryLocations ?? []).map((s) => s.location)];
      const location = locations.filter(Boolean).join("; ") || null;
      const workplace = job.workplaceType?.toLowerCase();
      return {
        source: "ashby",
        company_slug: board.slug,
        external_id: job.id,
        company_name: board.name ?? board.slug,
        title: job.title,
        location,
        remote: job.isRemote ?? (workplace === "remote" ? true : workplace === "onsite" ? false : null),
        description: job.descriptionPlain?.trim() || htmlToText(job.descriptionHtml ?? ""),
        apply_url: job.applyUrl ?? job.jobUrl,
        published_at: job.publishedAt ?? null,
      };
    });
}

export function fetchBoard(board: CompanyBoard): Promise<NormalizedJob[]> {
  switch (board.ats) {
    case "greenhouse":
      return fetchGreenhouse(board);
    case "lever":
      return fetchLever(board);
    case "ashby":
      return fetchAshby(board);
  }
}
