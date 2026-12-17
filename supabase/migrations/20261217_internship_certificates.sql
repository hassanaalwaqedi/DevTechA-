-- HIRZEXA — Global Internship Certificate Management System
-- Additive, idempotent, non-destructive PostgreSQL migration (2026-12-17)
-- Preserves all existing tables and enforces database-level immutability,
-- concurrent unique certificate numbering (HZ-YYYY-XXXXXX), and strict RLS.

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. Concurrent-safe per-year certificate sequence generator (HZ-YYYY-XXXXXX)
-- ============================================================================
create table if not exists public.internship_certificate_sequences (
  issue_year integer primary key,
  last_value bigint not null default 0,
  updated_at timestamptz not null default now()
);

create or replace function public.next_certificate_number(p_year integer default extract(year from current_date)::integer)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seq bigint;
begin
  if p_year < 2024 or p_year > 2999 then
    raise exception 'Invalid certificate issue year: %', p_year;
  end if;

  insert into public.internship_certificate_sequences (issue_year, last_value, updated_at)
  values (p_year, 1, now())
  on conflict (issue_year)
  do update set
    last_value = public.internship_certificate_sequences.last_value + 1,
    updated_at = now()
  returning last_value into v_seq;

  return format('HZ-%s-%s', p_year::text, lpad(v_seq::text, 6, '0'));
end;
$$;

-- ============================================================================
-- 2. Certificate Company Settings (configured once, reused across issuances)
-- ============================================================================
create table if not exists public.certificate_settings (
  id text primary key default 'default' check (id = 'default'),
  company_display_name text not null default 'HIRZEXA',
  company_tagline text not null default 'AI & SOFTWARE ENGINEERING',
  website_url text not null default 'https://hirzexa.com',
  issuer_name text not null default 'HIRZEXA',
  founder_name text not null default 'Hassan Alwaqedi',
  founder_title text not null default 'Founder & CEO',
  signature_asset_path text default '/brand/v2/founder-signature.png',
  brand_logo_path text not null default '/brand/v2/hirzexa-mark.png',
  default_language text not null default 'en' check (default_language in ('en')),
  default_template text not null default 'hirzexa-classic-a4-landscape',
  verification_base_url text not null default 'https://hirzexa.com/verify',
  default_program_name text not null default 'GLOBAL INTERNSHIP PROGRAM',
  default_program_description text not null default 'During this program, the recipient participated in practical assignments, contributed to project-based activities, and demonstrated professional competencies under the supervision of HIRZEXA.',
  updated_by text,
  updated_at timestamptz not null default now()
);

insert into public.certificate_settings (id)
values ('default')
on conflict (id) do nothing;

-- ============================================================================
-- 3. Optional Structured Intern Evaluation Records (additive to employees/applications)
-- ============================================================================
create table if not exists public.intern_evaluations (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid references public.employees(id) on delete set null,
  application_id uuid references public.job_applications(id) on delete set null,
  intern_full_name text not null,
  intern_email text,
  department text,
  position_title text,
  supervisor_name text,
  supervisor_confirmed boolean not null default false,
  evaluation_score numeric(5,2) check (evaluation_score is null or (evaluation_score >= 0 and evaluation_score <= 100)),
  competencies text[] not null default '{}',
  final_project_title text,
  project_submitted boolean not null default false,
  project_required boolean not null default false,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists intern_evaluations_name_idx on public.intern_evaluations (lower(intern_full_name));
create index if not exists intern_evaluations_emp_idx on public.intern_evaluations (employee_id);
create index if not exists intern_evaluations_app_idx on public.intern_evaluations (application_id);

-- ============================================================================
-- 4. Issued Internship Certificates (Immutable Historical Snapshots)
-- ============================================================================
create table if not exists public.internship_certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_number text unique not null check (certificate_number ~ '^HZ-[0-9]{4}-[0-9]{6}$'),
  intern_id uuid,
  intern_source_type text check (intern_source_type is null or intern_source_type in ('employee','application','evaluation')),
  intern_source_id text,
  intern_name_snapshot text not null,
  intern_email_snapshot text,
  certificate_type text not null check (certificate_type in ('completion','experience_letter','achievement','recommendation')),
  department_snapshot text,
  position_snapshot text,
  internship_start_date date not null,
  internship_end_date date not null check (internship_end_date >= internship_start_date),
  duration_days integer not null check (duration_days >= 1),
  issue_date date not null default current_date,
  supervisor_snapshot text,
  supervisor_confirmed boolean not null default false,
  competencies_snapshot text[] not null default '{}',
  final_project_snapshot text,
  evaluation_score numeric(5,2) check (evaluation_score is null or (evaluation_score >= 0 and evaluation_score <= 100)),
  verification_url text not null,
  pdf_storage_path text not null,
  pdf_sha256 text not null check (pdf_sha256 ~ '^[0-9a-f]{64}$'),
  issuer_snapshot jsonb not null default '{}'::jsonb,
  status text not null default 'valid' check (status in ('valid','revoked')),
  issued_by text not null,
  issued_by_email text not null,
  replaces_certificate_id uuid references public.internship_certificates(id) on delete restrict,
  replaced_by_certificate_id uuid references public.internship_certificates(id) on delete restrict,
  delivery_status text not null default 'not_sent' check (delivery_status in ('not_sent','sent','failed','skipped_no_email')),
  delivery_message_id text,
  delivery_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by text,
  revocation_reason text
);

create index if not exists internship_certificates_number_idx on public.internship_certificates (certificate_number);
create index if not exists internship_certificates_status_idx on public.internship_certificates (status);
create index if not exists internship_certificates_issue_date_idx on public.internship_certificates (issue_date desc);
create index if not exists internship_certificates_intern_name_idx on public.internship_certificates (lower(intern_name_snapshot));
create index if not exists internship_certificates_department_idx on public.internship_certificates (department_snapshot);

-- ============================================================================
-- 5. Immutability Enforcement Trigger (Never delete or alter issued snapshots)
-- ============================================================================
create or replace function public.enforce_certificate_immutability()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'Issued internship certificates cannot be deleted. Revoke instead.';
  end if;

  if tg_op = 'UPDATE' then
    if new.id <> old.id
      or new.certificate_number <> old.certificate_number
      or new.intern_name_snapshot <> old.intern_name_snapshot
      or new.certificate_type <> old.certificate_type
      or new.department_snapshot is distinct from old.department_snapshot
      or new.position_snapshot is distinct from old.position_snapshot
      or new.internship_start_date <> old.internship_start_date
      or new.internship_end_date <> old.internship_end_date
      or new.duration_days <> old.duration_days
      or new.issue_date <> old.issue_date
      or new.supervisor_snapshot is distinct from old.supervisor_snapshot
      or new.competencies_snapshot is distinct from old.competencies_snapshot
      or new.final_project_snapshot is distinct from old.final_project_snapshot
      or new.evaluation_score is distinct from old.evaluation_score
      or new.verification_url <> old.verification_url
      or new.pdf_storage_path <> old.pdf_storage_path
      or new.pdf_sha256 <> old.pdf_sha256
      or new.issued_by <> old.issued_by
      or new.issued_by_email <> old.issued_by_email
    then
      raise exception 'Issued certificate snapshot fields are immutable. Revoke and issue a replacement certificate instead.';
    end if;

    if old.status = 'revoked' and new.status <> 'revoked' then
      raise exception 'A revoked certificate cannot be restored to valid status.';
    end if;

    new.updated_at := now();
  end if;

  return new;
end;
$$;

drop trigger if exists trg_internship_certificates_immutable on public.internship_certificates;
create trigger trg_internship_certificates_immutable
  before update or delete on public.internship_certificates
  for each row execute function public.enforce_certificate_immutability();

-- ============================================================================
-- 6. Private Storage Bucket for Issued Certificate PDFs
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('certificates', 'certificates', false, 15728640, array['application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = 15728640,
  allowed_mime_types = excluded.allowed_mime_types;

-- ============================================================================
-- 7. Row-Level Security (Strict Least-Privilege — Admin/HR Service Access Only)
-- ============================================================================
alter table public.internship_certificate_sequences enable row level security;
alter table public.certificate_settings enable row level security;
alter table public.intern_evaluations enable row level security;
alter table public.internship_certificates enable row level security;

-- Authenticated active super_admin / administrator / hr_manager policies
drop policy if exists "certificates_select_authorized" on public.internship_certificates;
create policy "certificates_select_authorized" on public.internship_certificates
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

drop policy if exists "certificates_insert_authorized" on public.internship_certificates;
create policy "certificates_insert_authorized" on public.internship_certificates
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

drop policy if exists "certificates_update_authorized" on public.internship_certificates;
create policy "certificates_update_authorized" on public.internship_certificates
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

drop policy if exists "certificate_settings_authorized" on public.certificate_settings;
create policy "certificate_settings_authorized" on public.certificate_settings
  for all to authenticated
  using (
    exists (
      select 1 from public.employees e
      where e.auth_user_id = auth.uid()
        and e.status = 'active'
        and e.role_key in ('super_admin', 'administrator')
    )
    or exists (select 1 from public.admin_users a where a.id = auth.uid())
  )
  with check (
    exists (
      select 1 from public.employees e
      where e.auth_user_id = auth.uid()
        and e.status = 'active'
        and e.role_key in ('super_admin', 'administrator')
    )
    or exists (select 1 from public.admin_users a where a.id = auth.uid())
  );

drop policy if exists "intern_evaluations_authorized" on public.intern_evaluations;
create policy "intern_evaluations_authorized" on public.intern_evaluations
  for all to authenticated
  using (
    exists (
      select 1 from public.employees e
      where e.auth_user_id = auth.uid()
        and e.status = 'active'
        and e.role_key in ('super_admin', 'administrator', 'hr_manager')
    )
    or exists (select 1 from public.admin_users a where a.id = auth.uid())
  )
  with check (
    exists (
      select 1 from public.employees e
      where e.auth_user_id = auth.uid()
        and e.status = 'active'
        and e.role_key in ('super_admin', 'administrator', 'hr_manager')
    )
    or exists (select 1 from public.admin_users a where a.id = auth.uid())
  );
