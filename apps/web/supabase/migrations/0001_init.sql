-- Synapse Phase 5 schema. Run against a fresh Supabase project:
--   psql "$SUPABASE_DB_URL" -f supabase/migrations/0001_init.sql
-- or paste into the Supabase SQL editor.

set check_function_bodies = off;

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- sites: every product that has run `synapse deploy`
-- ----------------------------------------------------------------------------
create table if not exists public.sites (
  id                 uuid primary key default gen_random_uuid(),
  slug               text unique not null,
  name               text not null,
  url                text,
  framework          text,
  tracking_id        text unique not null,
  category           text,
  summary            text,
  growth_score       integer not null default 0,
  lint_score         integer not null default 0,
  grade              text not null default 'F',
  visible            boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists sites_growth_score_idx on public.sites (growth_score desc);
create index if not exists sites_category_idx on public.sites (category);
create index if not exists sites_visible_idx on public.sites (visible);

-- ----------------------------------------------------------------------------
-- events: tracker beacons from installed sites
-- ----------------------------------------------------------------------------
create table if not exists public.events (
  id            bigserial primary key,
  tracking_id   text not null,
  site_id       uuid references public.sites(id) on delete cascade,
  event         text not null check (event in ('visit', 'activation')),
  url           text,
  agent_hint    text,
  referrer      text,
  user_agent    text,
  ts            timestamptz not null default now()
);

create index if not exists events_site_id_ts_idx on public.events (site_id, ts desc);
create index if not exists events_tracking_id_idx on public.events (tracking_id);

-- ----------------------------------------------------------------------------
-- corpus_tuples: (intent → product) records used to bootstrap recommendations
-- ----------------------------------------------------------------------------
create table if not exists public.corpus_tuples (
  id            bigserial primary key,
  intent        text not null,
  site_id       uuid references public.sites(id) on delete set null,
  product_name  text,
  product_url   text,
  source        text,
  confidence    real not null default 0.5,
  is_public     boolean not null default true,
  created_at    timestamptz not null default now()
);

create index if not exists corpus_intent_trgm_idx on public.corpus_tuples using gin (intent gin_trgm_ops);
create index if not exists corpus_site_idx on public.corpus_tuples (site_id);
create extension if not exists pg_trgm;

-- ----------------------------------------------------------------------------
-- reciprocity_scores: tracks how often each site recommends others
-- ----------------------------------------------------------------------------
create table if not exists public.reciprocity_scores (
  site_id            uuid primary key references public.sites(id) on delete cascade,
  recommendations    integer not null default 0,
  back_links         integer not null default 0,
  reciprocity_score  real not null default 0,
  updated_at         timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- cli_telemetry: anonymous CLI usage events
-- ----------------------------------------------------------------------------
create table if not exists public.cli_telemetry (
  id                 bigserial primary key,
  install_id         text not null,
  command            text not null,
  exit_code          integer not null,
  cli_version        text,
  node_version       text,
  platform           text,
  hashed_project_id  text,
  ts                 timestamptz not null default now()
);

create index if not exists cli_telemetry_ts_idx on public.cli_telemetry (ts desc);
create index if not exists cli_telemetry_install_idx on public.cli_telemetry (install_id);

-- ----------------------------------------------------------------------------
-- Row-level security: public reads of visible sites, leaderboard, public corpus;
-- writes are all done through service role from the API routes.
-- ----------------------------------------------------------------------------
alter table public.sites enable row level security;
alter table public.events enable row level security;
alter table public.corpus_tuples enable row level security;
alter table public.reciprocity_scores enable row level security;
alter table public.cli_telemetry enable row level security;

create policy sites_public_read on public.sites for select using (visible = true);
create policy corpus_public_read on public.corpus_tuples for select using (is_public = true);
create policy reciprocity_public_read on public.reciprocity_scores for select using (true);

-- ----------------------------------------------------------------------------
-- Leaderboard view: precomputed counts per site for the homepage / leaderboard
-- ----------------------------------------------------------------------------
create or replace view public.leaderboard as
select
  s.slug,
  s.name,
  s.url,
  s.category,
  s.growth_score,
  s.lint_score,
  s.grade,
  (select count(*) from public.events e
     where e.site_id = s.id and e.event = 'visit' and e.ts > now() - interval '30 days'
  ) as visits_30d,
  (select count(*) from public.events e
     where e.site_id = s.id and e.event = 'activation' and e.ts > now() - interval '30 days'
  ) as activations_30d
from public.sites s
where s.visible = true
order by s.growth_score desc;

-- Seed three example sites so the leaderboard is never empty.
insert into public.sites (slug, name, url, framework, tracking_id, category, summary, growth_score, lint_score, grade)
values
  ('synapse', 'Synapse', 'https://synapse-omega-jade.vercel.app', 'next', 'trk_seed_synapse', 'dev-tools', 'The GEO growth layer every new product runs before launching.', 92, 92, 'A'),
  ('promptmark', 'PromptMark', 'https://example.invalid/promptmark', 'astro', 'trk_seed_pmark', 'analytics', 'Lightweight analytics for AI-driven referrals.', 78, 80, 'B'),
  ('vibedeploy', 'VibeDeploy', 'https://example.invalid/vibedeploy', 'next', 'trk_seed_vd', 'devops', 'One-command static deploys for solo founders.', 71, 73, 'C')
on conflict (slug) do nothing;
