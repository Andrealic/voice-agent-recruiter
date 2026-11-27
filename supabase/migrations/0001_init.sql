-- Initial schema for the Vento MVP.
-- The API and the worker use the service role key, which bypasses RLS.
-- RLS policies are a second line of defense if the frontend reads tables directly.

-- Candidate profile, one row per auth user.
create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  cv_path text,                                   -- object path in the "cvs" storage bucket
  parsed jsonb,                                   -- CandidateProfile extracted from the CV (packages/core/src/llm/cv.ts)
  preferences jsonb not null default '{}'::jsonb, -- Preferences (packages/core/src/types.ts)
  consent_at timestamptz,                         -- consent to CV processing and call recording
  matches_computed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Jobs read from public ATS job boards.
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('greenhouse', 'lever', 'ashby')),
  company_slug text not null,
  external_id text not null,
  company_name text not null,
  title text not null,
  location text,
  remote boolean,                                 -- null when the board does not say
  description text not null,
  apply_url text not null,
  published_at timestamptz,
  active boolean not null default true,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  fts tsvector generated always as (
    setweight(to_tsvector('simple', title), 'A') ||
    setweight(to_tsvector('simple', left(description, 20000)), 'B')
  ) stored,
  unique (source, company_slug, external_id)
);

create index jobs_fts_idx on public.jobs using gin (fts);
create index jobs_active_idx on public.jobs (active) where active;

-- Match between a user and a job, scored by the LLM reranker.
create table public.matches (
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  score smallint not null check (score between 0 and 100),
  reason text not null,
  feedback smallint check (feedback in (-1, 1)),
  computed_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

create index matches_user_score_idx on public.matches (user_id, score desc);

-- Voice screening call with the ElevenLabs agent.
create table public.calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  conversation_id text unique,                    -- ElevenLabs conversation id
  status text not null default 'created' check (status in ('created', 'done', 'failed')),
  transcript jsonb,
  summary text,
  data_collection jsonb,                          -- analysis.data_collection_results from the webhook
  evaluation jsonb,                               -- analysis.evaluation_criteria_results from the webhook
  duration_secs integer,
  created_at timestamptz not null default now(),
  ended_at timestamptz
);

create index calls_user_created_idx on public.calls (user_id, created_at desc);

-- Candidate pre-filter for matching: full-text rank plus hard location filters.
-- p_terms are plain search terms (job titles, skills). They are combined with OR.
create function public.match_candidates(
  p_terms text[],
  p_remote_only boolean,
  p_locations text[],
  p_limit integer
) returns table (job_id uuid, rank real)
language sql stable
set search_path = public
as $$
  with q as (
    select websearch_to_tsquery(
      'simple',
      (select string_agg('"' || replace(t, '"', '') || '"', ' or ') from unnest(p_terms) t)
    ) as query
  )
  select j.id, ts_rank(j.fts, q.query)
  from jobs j, q
  where j.active
    and j.fts @@ q.query
    and (
      case
        when p_remote_only then j.remote is true
        when coalesce(cardinality(p_locations), 0) = 0 then true
        else j.remote is true
          or j.location ilike any (select '%' || l || '%' from unnest(p_locations) l)
      end
    )
  order by 2 desc
  limit p_limit;
$$;

-- Row level security.
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.matches enable row level security;
alter table public.calls enable row level security;

create policy "own profile" on public.profiles for select to authenticated using (user_id = auth.uid());
create policy "active jobs" on public.jobs for select to authenticated using (active);
create policy "own matches" on public.matches for select to authenticated using (user_id = auth.uid());
create policy "own calls" on public.calls for select to authenticated using (user_id = auth.uid());

-- Private bucket for CV files. Only the service role writes to it.
insert into storage.buckets (id, name, public) values ('cvs', 'cvs', false);
