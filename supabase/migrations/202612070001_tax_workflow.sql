create table if not exists public.tax_intakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text not null,
  sms_consent boolean not null default false,
  service text not null check (service in ('personal-tax-return', 'self-employed-freelance', 'business-tax-return')),
  tax_year integer not null default 2026 check (tax_year = 2026),
  status text not null default 'review_required' check (status in ('review_required', 'awaiting_payment', 'paid', 'in_progress', 'complete', 'cancelled')),
  estimated_fee_cents integer check (estimated_fee_cents is null or estimated_fee_cents >= 0),
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  paid_at timestamptz,
  form_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tax_intakes_email_idx on public.tax_intakes (lower(email), created_at desc);
create index if not exists tax_intakes_user_idx on public.tax_intakes (user_id, created_at desc);
alter table public.tax_intakes enable row level security;
revoke all on public.tax_intakes from anon, authenticated;
grant select on public.tax_intakes to authenticated;
drop policy if exists "Clients can view their own tax intakes" on public.tax_intakes;
create policy "Clients can view their own tax intakes"
  on public.tax_intakes for select to authenticated
  using (user_id = (select auth.uid()));

create table if not exists public.tax_documents (
  id uuid primary key default gen_random_uuid(),
  intake_id uuid not null references public.tax_intakes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  object_path text not null unique,
  original_name text not null,
  content_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  created_at timestamptz not null default now()
);

create index if not exists tax_documents_intake_idx on public.tax_documents (intake_id, created_at desc);
alter table public.tax_documents enable row level security;
revoke all on public.tax_documents from anon, authenticated;
grant select on public.tax_documents to authenticated;
drop policy if exists "Clients can view their own document records" on public.tax_documents;
create policy "Clients can view their own document records"
  on public.tax_documents for select to authenticated
  using (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tax-documents', 'tax-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = false, file_size_limit = 10485760, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Clients can read their private tax documents" on storage.objects;
create policy "Clients can read their private tax documents"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'tax-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.tax_documents d
      where d.object_path = name and d.user_id = (select auth.uid())
    )
  );
