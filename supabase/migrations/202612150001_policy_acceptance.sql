-- Approved policy snapshots and affirmative acknowledgements are server managed.
create table if not exists public.policy_versions (
  version text primary key,
  effective_date date not null,
  reviewed_by text,
  content_hash text not null,
  content jsonb not null,
  published_at timestamptz not null default now()
);
create table if not exists public.policy_acceptances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_email text not null,
  intake_id uuid references public.tax_intakes(id) on delete set null,
  service_id text not null,
  policy_version text not null references public.policy_versions(version),
  language text not null check (language in ('en','ht','fr','es')),
  accepted_at timestamptz not null default now(),
  evidence text not null check (evidence = 'explicit_checkbox'),
  content_hash text not null,
  text_url text not null
);
alter table public.policy_versions enable row level security;
alter table public.policy_acceptances enable row level security;
revoke all on public.policy_versions, public.policy_acceptances from anon, authenticated;
