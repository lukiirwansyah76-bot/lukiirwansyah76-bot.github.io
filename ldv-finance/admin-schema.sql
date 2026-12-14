-- LDV Finance internal workspace schema
-- Run ONLY in a dedicated LDV Finance Supabase project after confirming the project.
-- No public insert policies are created. Never store KTP/NIK, credentials, bank data, or iDeb reports here.

create extension if not exists pgcrypto;

create table if not exists public.ldv_finance_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.ldv_finance_inquiries (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('budgeting','saving','debt_education','slik_education','other')),
  contact_email text,
  message_summary text not null check (char_length(message_summary) between 5 and 2000),
  consent_at timestamptz,
  status text not null default 'new' check (status in ('new','in_review','replied','referred','closed')),
  internal_note text check (internal_note is null or char_length(internal_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  retention_review_at date not null default (current_date + 90)
);

create table if not exists public.ldv_finance_partners (
  id uuid primary key default gen_random_uuid(),
  organization_name text not null check (char_length(organization_name) between 2 and 180),
  contact_name text,
  business_email text,
  website text,
  service_scope text check (service_scope is null or char_length(service_scope) <= 1500),
  license_claim text check (license_claim is null or char_length(license_claim) <= 1000),
  verification_status text not null default 'unverified' check (verification_status in ('unverified','checking','verified','rejected')),
  pipeline_status text not null default 'new' check (pipeline_status in ('new','contacted','due_diligence','proposal','active','rejected','closed')),
  internal_note text check (internal_note is null or char_length(internal_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  retention_review_at date not null default (current_date + 180)
);

create or replace function public.ldv_finance_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists ldv_finance_inquiries_updated_at on public.ldv_finance_inquiries;
create trigger ldv_finance_inquiries_updated_at before update on public.ldv_finance_inquiries
for each row execute function public.ldv_finance_set_updated_at();

drop trigger if exists ldv_finance_partners_updated_at on public.ldv_finance_partners;
create trigger ldv_finance_partners_updated_at before update on public.ldv_finance_partners
for each row execute function public.ldv_finance_set_updated_at();

alter table public.ldv_finance_admins enable row level security;
alter table public.ldv_finance_inquiries enable row level security;
alter table public.ldv_finance_partners enable row level security;

drop policy if exists "Admins can read own admin record" on public.ldv_finance_admins;
create policy "Admins can read own admin record" on public.ldv_finance_admins
for select to authenticated using (user_id = auth.uid());

drop policy if exists "Admins manage inquiries" on public.ldv_finance_inquiries;
create policy "Admins manage inquiries" on public.ldv_finance_inquiries
for all to authenticated
using (exists (select 1 from public.ldv_finance_admins a where a.user_id = auth.uid()))
with check (exists (select 1 from public.ldv_finance_admins a where a.user_id = auth.uid()));

drop policy if exists "Admins manage partners" on public.ldv_finance_partners;
create policy "Admins manage partners" on public.ldv_finance_partners
for all to authenticated
using (exists (select 1 from public.ldv_finance_admins a where a.user_id = auth.uid()))
with check (exists (select 1 from public.ldv_finance_admins a where a.user_id = auth.uid()));

-- After the owner has created their Supabase Auth user, add that user's UUID:
-- insert into public.ldv_finance_admins (user_id) values ('PASTE_AUTH_USER_UUID_HERE');
-- Run the insert above manually in SQL Editor. Never place service_role keys in frontend code.
