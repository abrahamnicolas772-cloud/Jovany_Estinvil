create table if not exists public.immigration_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  form_id text not null check (form_id in ('I-130', 'I-485', 'N-400')),
  path text not null check (path in ('information', 'appointment')),
  status text not null check (status in ('submitted', 'awaiting_payment', 'paid')),
  answers text,
  acknowledgment_name text not null,
  notice_accepted_at timestamptz not null,
  stripe_session_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.immigration_requests enable row level security;
revoke all on public.immigration_requests from anon, authenticated;
grant select on public.immigration_requests to authenticated;
create policy "Clients view their own immigration requests" on public.immigration_requests
  for select to authenticated using (user_id = (select auth.uid()));
