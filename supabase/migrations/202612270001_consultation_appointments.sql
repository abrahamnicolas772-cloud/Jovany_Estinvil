create table if not exists public.consultation_appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  phone text not null check (char_length(phone) between 7 and 30),
  language text not null check (language in ('en', 'ht', 'fr', 'es')),
  purpose text not null check (purpose in ('general', 'business', 'partnership', 'guidance', 'other')),
  other_purpose text,
  meeting_method text not null check (meeting_method in ('video', 'phone')),
  reason text not null check (char_length(reason) between 15 and 500),
  sms_consent boolean not null default false,
  policy_version text not null,
  policy_accepted_at timestamptz not null,
  payment_provider text not null default 'paypal',
  paypal_order_id text unique,
  paypal_capture_id text unique,
  amount_cents integer not null default 4999 check (amount_cents = 4999),
  payment_status text not null default 'awaiting_payment' check (payment_status in ('awaiting_payment', 'paid', 'refunded', 'disputed')),
  status text not null default 'awaiting_payment' check (status in ('awaiting_payment', 'paid_waiting_scheduling', 'scheduled', 'cancelled', 'completed', 'no_show')),
  paid_at timestamptz,
  scheduled_start timestamptz,
  reschedule_count integer not null default 0 check (reschedule_count between 0 and 1),
  reschedule_history jsonb not null default '[]'::jsonb,
  original_appointment_at timestamptz,
  reschedule_window_opened_at timestamptz,
  reschedule_deadline timestamptz,
  completed_at timestamptz,
  credit_issued_at timestamptz,
  credit_expires_at timestamptz,
  credit_redeemed_at timestamptz,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists consultation_appointments_email_created_idx
  on public.consultation_appointments (email, created_at desc);
create index if not exists consultation_appointments_status_idx
  on public.consultation_appointments (status, payment_status);
alter table public.consultation_appointments enable row level security;
revoke all on public.consultation_appointments from anon, authenticated;
