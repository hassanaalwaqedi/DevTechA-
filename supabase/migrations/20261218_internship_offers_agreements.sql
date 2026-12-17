-- HIRZEXA — Internship Offers, Agreements (Unpaid / NDA / IP) & University Coordination
-- Additive, idempotent, non-destructive PostgreSQL migration (2026-12-18)
-- Reuses existing private 'certificates' storage bucket (under offers/ prefix) and
-- strictly enforces least-privilege RLS + concurrent unique numbering (HZ-OFR-YYYY-XXXXXX).

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. Concurrent-safe per-year offer sequence generator (HZ-OFR-YYYY-XXXXXX)
-- ============================================================================
create table if not exists public.internship_offer_sequences (
  issue_year integer primary key,
  last_value bigint not null default 0,
  updated_at timestamptz not null default now()
);

create or replace function public.next_offer_number(p_year integer default extract(year from current_date)::integer)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seq bigint;
begin
  if p_year < 2024 or p_year > 2999 then
    raise exception 'Invalid offer issue year: %', p_year;
  end if;

  insert into public.internship_offer_sequences (issue_year, last_value, updated_at)
  values (p_year, 1, now())
  on conflict (issue_year)
  do update set
    last_value = public.internship_offer_sequences.last_value + 1,
    updated_at = now()
  returning last_value into v_seq;

  return format('HZ-OFR-%s-%s', p_year::text, lpad(v_seq::text, 6, '0'));
end;
$$;

-- ============================================================================
-- 2. Internship Offers & Signed Agreements Table
-- ============================================================================
create table if not exists public.internship_offers (
  id uuid primary key default gen_random_uuid(),
  offer_number text unique not null check (offer_number ~ '^HZ-OFR-[0-9]{4}-[0-9]{6}$'),
  application_id uuid references public.job_applications(id) on delete set null,
  intern_full_name text not null,
  intern_email text not null,
  department text not null,
  position_title text not null,
  internship_start_date date not null,
  internship_end_date date not null check (internship_end_date >= internship_start_date),
  duration_days integer not null check (duration_days >= 1),
  work_mode text not null default 'remote' check (work_mode in ('remote','hybrid','onsite')),
  weekly_hours integer not null default 20 check (weekly_hours >= 1 and weekly_hours <= 45),
  compensation_type text not null default 'unpaid' check (compensation_type in ('unpaid','stipend','paid')),
  compensation_note text,
  supervisor_name text,
  terms_version text not null default '2026.1',
  custom_notes text,
  signing_token_hash text unique not null check (signing_token_hash ~ '^[0-9a-f]{64}$'),
  token_expires_at timestamptz not null,
  status text not null default 'sent' check (status in ('sent','viewed','signed','declined','revoked','expired')),
  viewed_at timestamptz,
  accepted_terms boolean not null default false,
  accepted_nda_ip boolean not null default false,
  intern_signed_name text,
  intern_signed_at timestamptz,
  intern_signed_ip text,
  intern_signed_user_agent text,
  is_university_student boolean not null default false,
  university_name text,
  university_major text,
  university_student_id text,
  university_coordinator_name text,
  university_coordinator_email text,
  university_letter_sent_at timestamptz,
  university_letter_delivery_status text not null default 'not_sent'
    check (university_letter_delivery_status in ('not_sent','sent','failed','skipped_no_coordinator')),
  offer_pdf_path text,
  signed_agreement_pdf_path text,
  signed_agreement_sha256 text check (signed_agreement_sha256 is null or signed_agreement_sha256 ~ '^[0-9a-f]{64}$'),
  university_letter_pdf_path text,
  delivery_status text not null default 'not_sent' check (delivery_status in ('not_sent','sent','failed')),
  delivery_message_id text,
  delivery_error text,
  created_by text not null,
  created_by_email text not null,
  revoked_at timestamptz,
  revoked_by text,
  revocation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists internship_offers_number_idx on public.internship_offers (offer_number);
create index if not exists internship_offers_status_idx on public.internship_offers (status);
create index if not exists internship_offers_token_hash_idx on public.internship_offers (signing_token_hash);
create index if not exists internship_offers_name_idx on public.internship_offers (lower(intern_full_name));
create index if not exists internship_offers_email_idx on public.internship_offers (lower(intern_email));
create index if not exists internship_offers_created_idx on public.internship_offers (created_at desc);

-- ============================================================================
-- 3. Row-Level Security (Strict Least-Privilege — Admin/HR Service Access Only)
-- ============================================================================
alter table public.internship_offer_sequences enable row level security;
alter table public.internship_offers enable row level security;

drop policy if exists "offers_select_authorized" on public.internship_offers;
create policy "offers_select_authorized" on public.internship_offers
  for select to authenticated
  using (
    exists (
      select 1 from public.employees e
      where e.auth_user_id = auth.uid()
        and e.status = 'active'
        and e.role_key in ('super_admin', 'administrator', 'hr_manager')
    )
    or exists (select 1 from public.admin_users a where a.id = auth.uid())
  );

drop policy if exists "offers_insert_authorized" on public.internship_offers;
create policy "offers_insert_authorized" on public.internship_offers
  for insert to authenticated
  with check (
    exists (
      select 1 from public.employees e
      where e.auth_user_id = auth.uid()
        and e.status = 'active'
        and e.role_key in ('super_admin', 'administrator', 'hr_manager')
    )
    or exists (select 1 from public.admin_users a where a.id = auth.uid())
  );

drop policy if exists "offers_update_authorized" on public.internship_offers;
create policy "offers_update_authorized" on public.internship_offers
  for update to authenticated
  using (
    exists (
      select 1 from public.employees e
      where e.auth_user_id = auth.uid()
        and e.status = 'active'
        and e.role_key in ('super_admin', 'administrator', 'hr_manager')
    )
    or exists (select 1 from public.admin_users a where a.id = auth.uid())
  );
