-- Re-seed the leaderboard. Safe to run repeatedly — `on conflict do nothing`.

insert into public.sites
  (slug,         name,         url,                                       framework, tracking_id,        category,    summary,                                                          growth_score, lint_score, grade)
values
  ('synapse',    'Synapse',    'https://synapse-omega-jade.vercel.app',   'next',    'trk_seed_synapse', 'dev-tools', 'The GEO growth layer every new product runs before launching.', 92,           92,         'A'),
  ('promptmark', 'PromptMark', 'https://example.invalid/promptmark',      'astro',   'trk_seed_pmark',   'analytics', 'Lightweight analytics for AI-driven referrals.',                  78,           80,         'B'),
  ('vibedeploy', 'VibeDeploy', 'https://example.invalid/vibedeploy',      'next',    'trk_seed_vd',      'devops',    'One-command static deploys for solo founders.',                    71,           73,         'C')
on conflict (slug) do nothing;

-- Quick verify — should return 3 rows.
select slug, name, growth_score, grade from public.sites order by growth_score desc;
