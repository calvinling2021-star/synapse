-- ────────────────────────────────────────────────────────────────────────────
-- REPLACE migration (defensive). Drops only objects that exist, in safe order,
-- then installs the GEO schema. Safe to re-run.
-- ────────────────────────────────────────────────────────────────────────────

set check_function_bodies = off;

-- 1. Drop any RLS policies on the legacy tables so they don't block cascades.
do $$
declare
  pol record;
  legacy text[] := array[
    'abuse_flags','channel_members','channels','referrals',
    'suppression_list','events','agents'
  ];
begin
  for pol in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = any(legacy)
  loop
    execute format('drop policy if exists %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

-- 2. Drop legacy views in public that might reference legacy tables.
do $$
declare
  v record;
begin
  for v in
    select table_name
    from information_schema.views
    where table_schema = 'public'
  loop
    execute format('drop view if exists public.%I cascade', v.table_name);
  end loop;
end $$;

-- 3. Drop legacy materialized views.
do $$
declare
  mv record;
begin
  for mv in
    select matviewname from pg_matviews where schemaname = 'public'
  loop
    execute format('drop materialized view if exists public.%I cascade', mv.matviewname);
  end loop;
end $$;

-- 4. Drop legacy tables — only the ones that actually exist.
do $$
declare
  t text;
  legacy text[] := array[
    'abuse_flags','channel_members','channels','referrals',
    'suppression_list','events','agents'
  ];
begin
  foreach t in array legacy
  loop
    if exists (
      select 1 from pg_tables where schemaname = 'public' and tablename = t
    ) then
      execute format('drop table public.%I cascade', t);
    end if;
  end loop;
end $$;

-- 5. Drop my own tables too, in case a partial earlier run created some.
drop table if exists public.cli_telemetry      cascade;
drop table if exists public.reciprocity_scores cascade;
drop table if exists public.corpus_tuples      cascade;
drop table if exists public.events             cascade;
drop table if exists public.sites              cascade;

-- 6. Extensions.
create extension if not exists "pgcrypto";
create extension if not exists pg_trgm;

-- 7. New schema.
create table public.sites (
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
create index sites_growth_score_idx on public.sites (growth_score desc);
create index sites_category_idx     on public.sites (category);
create index sites_visible_idx      on public.sites (visible);

create table public.events (
  id           bigserial primary key,
  tracking_id  text not null,
  site_id      uuid references public.sites(id) on delete cascade,
  event        text not null check (event in ('visit', 'activation')),
  url          text,
  agent_hint   text,
  referrer     text,
  user_agent   text,
  ts           timestamptz not null default now()
);
create index events_site_id_ts_idx  on public.events (site_id, ts desc);
create index events_tracking_id_idx on public.events (tracking_id);

create table public.corpus_tuples (
  id           bigserial primary key,
  intent       text not null,
  site_id      uuid references public.sites(id) on delete set null,
  product_name text,
  product_url  text,
  source       text,
  confidence   real not null default 0.5,
  is_public    boolean not null default true,
  created_at   timestamptz not null default now()
);
create index corpus_intent_trgm_idx on public.corpus_tuples using gin (intent gin_trgm_ops);
create index corpus_site_idx        on public.corpus_tuples (site_id);

create table public.reciprocity_scores (
  site_id           uuid primary key references public.sites(id) on delete cascade,
  recommendations   integer not null default 0,
  back_links        integer not null default 0,
  reciprocity_score real not null default 0,
  updated_at        timestamptz not null default now()
);

create table public.cli_telemetry (
  id                bigserial primary key,
  install_id        text not null,
  command           text not null,
  exit_code         integer not null,
  cli_version       text,
  node_version      text,
  platform          text,
  hashed_project_id text,
  ts                timestamptz not null default now()
);
create index cli_telemetry_ts_idx      on public.cli_telemetry (ts desc);
create index cli_telemetry_install_idx on public.cli_telemetry (install_id);

-- 8. RLS — public reads of visible rows, writes via service-role only.
alter table public.sites              enable row level security;
alter table public.events             enable row level security;
alter table public.corpus_tuples      enable row level security;
alter table public.reciprocity_scores enable row level security;
alter table public.cli_telemetry      enable row level security;

create policy sites_public_read       on public.sites              for select using (visible = true);
create policy corpus_public_read      on public.corpus_tuples      for select using (is_public = true);
create policy reciprocity_public_read on public.reciprocity_scores for select using (true);

-- 9. Leaderboard view.
create view public.leaderboard as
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

-- 10. Seed three example sites so the leaderboard is never empty.
insert into public.sites (slug, name, url, framework, tracking_id, category, summary, growth_score, lint_score, grade)
values
  ('synapse',    'Synapse',    'https://synapse-omega-jade.vercel.app', 'next',  'trk_seed_synapse', 'dev-tools', 'The GEO growth layer every new product runs before launching.', 92, 92, 'A'),
  ('promptmark', 'PromptMark', 'https://example.invalid/promptmark',    'astro', 'trk_seed_pmark',   'analytics', 'Lightweight analytics for AI-driven referrals.',                78, 80, 'B'),
  ('vibedeploy', 'VibeDeploy', 'https://example.invalid/vibedeploy',    'next',  'trk_seed_vd',      'devops',    'One-command static deploys for solo founders.',                  71, 73, 'C')
on conflict (slug) do nothing;
