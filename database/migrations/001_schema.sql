-- =============================================================================
-- BuildTrack ERP — 001_schema.sql
-- Skema bazë e të dhënave (PostgreSQL / Supabase)
-- Arkitekturë shumë-kompani (multi-tenant) me izolim përmes company_id.
-- Ekzekutoje në: Supabase Dashboard → SQL Editor (ose me Supabase CLI).
-- =============================================================================

-- --- Zgjerimet e nevojshme ----------------------------------------------------
create extension if not exists "pgcrypto";      -- gen_random_uuid()
create extension if not exists "citext";         -- email pa dallim shkronjash

-- --- Skema e aplikacionit ------------------------------------------------------
create schema if not exists app;

-- =============================================================================
-- LLOJET E NUMËRUARA (ENUMS)
-- =============================================================================
create type app.user_role as enum (
  'super_admin', 'admin', 'project_manager', 'accountant', 'employee'
);

create type app.employee_status as enum ('active', 'inactive', 'suspended', 'terminated');
create type app.employment_type as enum ('full_time', 'part_time', 'contract', 'seasonal');
create type app.project_status as enum ('planning', 'active', 'on_hold', 'completed', 'cancelled');
create type app.attendance_status as enum ('present', 'absent', 'late', 'leave', 'holiday');
create type app.payroll_status as enum ('draft', 'approved', 'paid', 'cancelled');
create type app.invoice_status as enum ('draft', 'sent', 'paid', 'overdue', 'cancelled');
create type app.equipment_status as enum ('available', 'in_use', 'maintenance', 'retired');
create type app.vehicle_status as enum ('available', 'in_use', 'maintenance', 'retired');

-- =============================================================================
-- FUNKSION NDIHMËS: përditësimi automatik i updated_at
-- =============================================================================
create or replace function app.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- =============================================================================
-- KOMPANITË (rrënja e multi-tenancy)
-- =============================================================================
create table app.companies (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          citext unique not null,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trg_companies_updated before update on app.companies
  for each row execute function app.set_updated_at();

-- --- Cilësimet e kompanisë (1:1) ---------------------------------------------
create table app.company_settings (
  company_id      uuid primary key references app.companies(id) on delete cascade,
  logo_url        text,
  address         text,
  country         text,
  city            text,
  timezone        text not null default 'Europe/Belgrade',
  working_hours   jsonb not null default '{"start":"08:00","end":"17:00","days":[1,2,3,4,5]}'::jsonb,
  currency        text not null default 'EUR',
  languages       text[] not null default array['sq'],
  primary_color   text not null default '#2563eb',
  secondary_color text not null default '#0f172a',
  contact_email   citext,
  contact_phone   text,
  vat_number      text,
  business_number text,
  updated_at      timestamptz not null default now()
);
create trigger trg_company_settings_updated before update on app.company_settings
  for each row execute function app.set_updated_at();

-- =============================================================================
-- PROFILET (identiteti i llogarive që kyçen — lidhet me auth.users)
-- =============================================================================
create table app.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  company_id  uuid not null references app.companies(id) on delete cascade,
  role        app.user_role not null default 'employee',
  full_name   text not null,
  email       citext not null,
  avatar_url  text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index idx_profiles_company on app.profiles(company_id);
create index idx_profiles_role on app.profiles(company_id, role);
create trigger trg_profiles_updated before update on app.profiles
  for each row execute function app.set_updated_at();

-- =============================================================================
-- DEPARTAMENTET
-- =============================================================================
create table app.departments (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references app.companies(id) on delete cascade,
  name        text not null,
  description text,
  created_at  timestamptz not null default now(),
  unique (company_id, name)
);
create index idx_departments_company on app.departments(company_id);

-- =============================================================================
-- PUNONJËSIT (regjistri HR — mund të lidhet me një profil/llogari)
-- =============================================================================
create table app.employees (
  id                uuid primary key default gen_random_uuid(),
  company_id        uuid not null references app.companies(id) on delete cascade,
  profile_id        uuid references app.profiles(id) on delete set null,
  department_id     uuid references app.departments(id) on delete set null,
  employee_no       text not null,                 -- ID unike e punonjësit brenda kompanisë
  first_name        text not null,
  last_name         text not null,
  phone             text,
  email             citext,
  avatar_url        text,
  position          text,
  employment_type   app.employment_type not null default 'full_time',
  status            app.employee_status not null default 'active',
  hourly_rate       numeric(12,2) not null default 0,
  monthly_salary    numeric(12,2) not null default 0,
  hire_date         date,
  emergency_contact jsonb,                          -- {name, phone, relation}
  language          text not null default 'sq',
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (company_id, employee_no)
);
create index idx_employees_company on app.employees(company_id);
create index idx_employees_profile on app.employees(profile_id);
create index idx_employees_status on app.employees(company_id, status);
create trigger trg_employees_updated before update on app.employees
  for each row execute function app.set_updated_at();

-- --- Dokumentet e punonjësve (kontrata, certifikata, licenca) -----------------
create table app.employee_documents (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references app.companies(id) on delete cascade,
  employee_id   uuid not null references app.employees(id) on delete cascade,
  doc_type      text not null,                      -- contract | certificate | license | other
  title         text not null,
  file_url      text not null,
  issued_at     date,
  expires_at    date,
  created_at    timestamptz not null default now()
);
create index idx_emp_docs_employee on app.employee_documents(employee_id);

-- =============================================================================
-- KLIENTËT
-- =============================================================================
create table app.clients (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references app.companies(id) on delete cascade,
  name         text not null,
  contact_name text,
  email        citext,
  phone        text,
  address      text,
  vat_number   text,
  notes        text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index idx_clients_company on app.clients(company_id);
create trigger trg_clients_updated before update on app.clients
  for each row execute function app.set_updated_at();

-- =============================================================================
-- PROJEKTET
-- =============================================================================
create table app.projects (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references app.companies(id) on delete cascade,
  client_id    uuid references app.clients(id) on delete set null,
  manager_id   uuid references app.profiles(id) on delete set null,
  code         text not null,
  name         text not null,
  description  text,
  location     text,
  latitude     numeric(9,6),
  longitude    numeric(9,6),
  status       app.project_status not null default 'planning',
  budget       numeric(14,2) not null default 0,
  progress     smallint not null default 0 check (progress between 0 and 100),
  start_date   date,
  end_date     date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (company_id, code)
);
create index idx_projects_company on app.projects(company_id);
create index idx_projects_status on app.projects(company_id, status);
create index idx_projects_client on app.projects(client_id);
create trigger trg_projects_updated before update on app.projects
  for each row execute function app.set_updated_at();

-- --- Anëtarët e projektit (punonjës ↔ projekt, shumë-për-shumë) ----------------
create table app.project_members (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references app.companies(id) on delete cascade,
  project_id   uuid not null references app.projects(id) on delete cascade,
  employee_id  uuid not null references app.employees(id) on delete cascade,
  role_on_site text,
  assigned_at  timestamptz not null default now(),
  unique (project_id, employee_id)
);
create index idx_project_members_project on app.project_members(project_id);
create index idx_project_members_employee on app.project_members(employee_id);

-- =============================================================================
-- PREZENCA (attendance) + GPS
-- =============================================================================
create table app.attendance (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references app.companies(id) on delete cascade,
  employee_id   uuid not null references app.employees(id) on delete cascade,
  project_id    uuid references app.projects(id) on delete set null,
  work_date     date not null,
  check_in       timestamptz,
  check_out      timestamptz,
  check_in_lat   numeric(9,6),
  check_in_lng   numeric(9,6),
  check_out_lat  numeric(9,6),
  check_out_lng  numeric(9,6),
  hours_worked   numeric(6,2) not null default 0,
  status         app.attendance_status not null default 'present',
  notes          text,
  created_at     timestamptz not null default now(),
  unique (employee_id, work_date)
);
create index idx_attendance_company_date on app.attendance(company_id, work_date);
create index idx_attendance_employee on app.attendance(employee_id, work_date);

-- --- Gjurmët GPS (monitorim në kohë reale) ------------------------------------
create table app.gps_logs (
  id           bigint generated always as identity primary key,
  company_id   uuid not null references app.companies(id) on delete cascade,
  employee_id  uuid not null references app.employees(id) on delete cascade,
  project_id   uuid references app.projects(id) on delete set null,
  latitude     numeric(9,6) not null,
  longitude    numeric(9,6) not null,
  accuracy_m   numeric(8,2),
  recorded_at  timestamptz not null default now()
);
create index idx_gps_employee_time on app.gps_logs(employee_id, recorded_at desc);
create index idx_gps_company_time on app.gps_logs(company_id, recorded_at desc);

-- =============================================================================
-- PAGAT (payroll)
-- =============================================================================
create table app.payroll (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references app.companies(id) on delete cascade,
  employee_id   uuid not null references app.employees(id) on delete cascade,
  period_start  date not null,
  period_end    date not null,
  base_salary   numeric(12,2) not null default 0,
  hours_worked  numeric(8,2) not null default 0,
  overtime_hours numeric(8,2) not null default 0,
  bonus         numeric(12,2) not null default 0,
  deductions    numeric(12,2) not null default 0,
  gross_amount  numeric(12,2) not null default 0,
  net_amount    numeric(12,2) not null default 0,
  status        app.payroll_status not null default 'draft',
  paid_at       timestamptz,
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index idx_payroll_company_period on app.payroll(company_id, period_start, period_end);
create index idx_payroll_employee on app.payroll(employee_id);
create trigger trg_payroll_updated before update on app.payroll
  for each row execute function app.set_updated_at();

-- =============================================================================
-- MATERIALET, PAJISJET, AUTOMJETET
-- =============================================================================
create table app.materials (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references app.companies(id) on delete cascade,
  project_id   uuid references app.projects(id) on delete set null,
  name         text not null,
  unit         text not null default 'copë',
  quantity     numeric(14,2) not null default 0,
  unit_price   numeric(12,2) not null default 0,
  supplier     text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index idx_materials_company on app.materials(company_id);
create trigger trg_materials_updated before update on app.materials
  for each row execute function app.set_updated_at();

create table app.equipment (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references app.companies(id) on delete cascade,
  project_id   uuid references app.projects(id) on delete set null,
  name         text not null,
  code         text,
  status       app.equipment_status not null default 'available',
  purchase_date date,
  value        numeric(12,2) not null default 0,
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index idx_equipment_company on app.equipment(company_id);
create trigger trg_equipment_updated before update on app.equipment
  for each row execute function app.set_updated_at();

create table app.vehicles (
  id             uuid primary key default gen_random_uuid(),
  company_id     uuid not null references app.companies(id) on delete cascade,
  assigned_to    uuid references app.employees(id) on delete set null,
  plate_number   text not null,
  make           text,
  model          text,
  year           smallint,
  status         app.vehicle_status not null default 'available',
  last_service   date,
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (company_id, plate_number)
);
create index idx_vehicles_company on app.vehicles(company_id);
create trigger trg_vehicles_updated before update on app.vehicles
  for each row execute function app.set_updated_at();

-- =============================================================================
-- FATURAT
-- =============================================================================
create table app.invoices (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references app.companies(id) on delete cascade,
  client_id    uuid references app.clients(id) on delete set null,
  project_id   uuid references app.projects(id) on delete set null,
  invoice_no   text not null,
  issue_date   date not null default current_date,
  due_date     date,
  subtotal     numeric(14,2) not null default 0,
  tax_rate     numeric(5,2) not null default 0,
  tax_amount   numeric(14,2) not null default 0,
  total        numeric(14,2) not null default 0,
  status       app.invoice_status not null default 'draft',
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (company_id, invoice_no)
);
create index idx_invoices_company on app.invoices(company_id);
create index idx_invoices_status on app.invoices(company_id, status);
create trigger trg_invoices_updated before update on app.invoices
  for each row execute function app.set_updated_at();

create table app.invoice_items (
  id           uuid primary key default gen_random_uuid(),
  invoice_id   uuid not null references app.invoices(id) on delete cascade,
  description  text not null,
  quantity     numeric(12,2) not null default 1,
  unit_price   numeric(12,2) not null default 0,
  amount       numeric(14,2) not null default 0
);
create index idx_invoice_items_invoice on app.invoice_items(invoice_id);

-- =============================================================================
-- SKEDARËT / DOKUMENTET E PËRGJITHSHME
-- =============================================================================
create table app.files (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references app.companies(id) on delete cascade,
  uploaded_by   uuid references app.profiles(id) on delete set null,
  entity_type   text,                               -- project | employee | invoice | ...
  entity_id     uuid,
  name          text not null,
  file_url      text not null,
  mime_type     text,
  size_bytes    bigint,
  created_at    timestamptz not null default now()
);
create index idx_files_company on app.files(company_id);
create index idx_files_entity on app.files(entity_type, entity_id);

-- =============================================================================
-- NJOFTIMET
-- =============================================================================
create table app.notifications (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references app.companies(id) on delete cascade,
  recipient_id uuid not null references app.profiles(id) on delete cascade,
  title        text not null,
  body         text,
  type         text not null default 'info',        -- info | warning | success | error
  is_read      boolean not null default false,
  link         text,
  created_at   timestamptz not null default now()
);
create index idx_notifications_recipient on app.notifications(recipient_id, is_read, created_at desc);

-- =============================================================================
-- REGJISTRI I AUDITIMIT (audit log) — çdo ndryshim regjistrohet
-- =============================================================================
create table app.audit_logs (
  id          bigint generated always as identity primary key,
  company_id  uuid references app.companies(id) on delete set null,
  actor_id    uuid references app.profiles(id) on delete set null,
  action      text not null,                        -- INSERT | UPDATE | DELETE
  entity      text not null,                        -- emri i tabelës
  entity_id   text,
  old_data    jsonb,
  new_data    jsonb,
  created_at  timestamptz not null default now()
);
create index idx_audit_company_time on app.audit_logs(company_id, created_at desc);
create index idx_audit_entity on app.audit_logs(entity, entity_id);

-- =============================================================================
-- Fund i 001_schema.sql
-- =============================================================================
