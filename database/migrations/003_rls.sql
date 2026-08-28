-- =============================================================================
-- BuildTrack ERP — 003_rls.sql
-- Row Level Security: izolim për kompani + qasje sipas rolit.
-- Rregulli kryesor: drejtuesit shohin gjithë kompaninë; punonjësi sheh vetëm të tijat.
-- Ekzekutoje PAS 002_functions_audit.sql.
-- =============================================================================

-- Aktivizo RLS në të gjitha tabelat e aplikacionit.
do $$
declare t text;
begin
  foreach t in array array[
    'companies','company_settings','profiles','departments','employees',
    'employee_documents','clients','projects','project_members','attendance',
    'gps_logs','payroll','materials','equipment','vehicles','invoices',
    'invoice_items','files','notifications','audit_logs'
  ]
  loop
    execute format('alter table app.%I enable row level security;', t);
    execute format('alter table app.%I force row level security;', t);
  end loop;
end $$;

-- Ndihmës: a mund të menaxhojë pagat/faturat (admin ose kontabilist)?
create or replace function app.can_manage_finance()
returns boolean
language sql stable security definer set search_path = app, public
as $$
  select coalesce(
    (select role in ('super_admin','admin','accountant') from app.profiles where id = auth.uid()),
    false);
$$;

-- =============================================================================
-- COMPANIES
-- =============================================================================
create policy companies_select on app.companies
  for select using (id = app.current_company_id());
create policy companies_update on app.companies
  for update using (id = app.current_company_id() and app.is_admin())
  with check (id = app.current_company_id());

-- =============================================================================
-- COMPANY_SETTINGS
-- =============================================================================
create policy cset_select on app.company_settings
  for select using (company_id = app.current_company_id());
create policy cset_write on app.company_settings
  for all using (company_id = app.current_company_id() and app.is_admin())
  with check (company_id = app.current_company_id());

-- =============================================================================
-- PROFILES — punonjësi sheh vetëm veten; drejtuesit shohin gjithë kompaninë.
-- =============================================================================
create policy profiles_select on app.profiles
  for select using (
    company_id = app.current_company_id() and (app.is_manager() or id = auth.uid())
  );
create policy profiles_update on app.profiles
  for update using (
    company_id = app.current_company_id() and (app.is_admin() or id = auth.uid())
  ) with check (company_id = app.current_company_id());
create policy profiles_delete on app.profiles
  for delete using (company_id = app.current_company_id() and app.is_admin());

-- =============================================================================
-- DEPARTMENTS — të lexueshme nga kompania; ndryshohen nga adminët.
-- =============================================================================
create policy departments_select on app.departments
  for select using (company_id = app.current_company_id());
create policy departments_write on app.departments
  for all using (company_id = app.current_company_id() and app.is_admin())
  with check (company_id = app.current_company_id());

-- =============================================================================
-- EMPLOYEES — punonjësi sheh vetëm regjistrin e vet; drejtuesit të gjithë.
-- =============================================================================
create policy employees_select on app.employees
  for select using (
    company_id = app.current_company_id() and (app.is_manager() or profile_id = auth.uid())
  );
create policy employees_insert on app.employees
  for insert with check (company_id = app.current_company_id() and app.is_admin());
create policy employees_update on app.employees
  for update using (company_id = app.current_company_id() and app.is_admin())
  with check (company_id = app.current_company_id());
create policy employees_delete on app.employees
  for delete using (company_id = app.current_company_id() and app.is_admin());

-- =============================================================================
-- EMPLOYEE_DOCUMENTS
-- =============================================================================
create policy empdocs_select on app.employee_documents
  for select using (
    company_id = app.current_company_id()
    and (app.is_manager() or employee_id = app.current_employee_id())
  );
create policy empdocs_write on app.employee_documents
  for all using (company_id = app.current_company_id() and app.is_manager())
  with check (company_id = app.current_company_id());

-- =============================================================================
-- CLIENTS — vetëm drejtuesit.
-- =============================================================================
create policy clients_select on app.clients
  for select using (company_id = app.current_company_id() and app.is_manager());
create policy clients_write on app.clients
  for all using (company_id = app.current_company_id() and app.is_manager())
  with check (company_id = app.current_company_id());

-- =============================================================================
-- PROJECTS — drejtuesit shohin të gjitha; punonjësi vetëm ato ku është anëtar.
-- =============================================================================
create policy projects_select on app.projects
  for select using (
    company_id = app.current_company_id()
    and (
      app.is_manager()
      or exists (
        select 1 from app.project_members pm
        where pm.project_id = projects.id and pm.employee_id = app.current_employee_id()
      )
    )
  );
create policy projects_write on app.projects
  for all using (company_id = app.current_company_id() and app.is_manager())
  with check (company_id = app.current_company_id());

-- =============================================================================
-- PROJECT_MEMBERS
-- =============================================================================
create policy pmembers_select on app.project_members
  for select using (
    company_id = app.current_company_id()
    and (app.is_manager() or employee_id = app.current_employee_id())
  );
create policy pmembers_write on app.project_members
  for all using (company_id = app.current_company_id() and app.is_manager())
  with check (company_id = app.current_company_id());

-- =============================================================================
-- ATTENDANCE — punonjësi menaxhon prezencën e vet; drejtuesit të gjithëve.
-- =============================================================================
create policy attendance_select on app.attendance
  for select using (
    company_id = app.current_company_id()
    and (app.is_manager() or employee_id = app.current_employee_id())
  );
create policy attendance_insert on app.attendance
  for insert with check (
    company_id = app.current_company_id()
    and (app.is_manager() or employee_id = app.current_employee_id())
  );
create policy attendance_update on app.attendance
  for update using (
    company_id = app.current_company_id()
    and (app.is_manager() or employee_id = app.current_employee_id())
  ) with check (company_id = app.current_company_id());
create policy attendance_delete on app.attendance
  for delete using (company_id = app.current_company_id() and app.is_admin());

-- =============================================================================
-- GPS_LOGS
-- =============================================================================
create policy gps_select on app.gps_logs
  for select using (
    company_id = app.current_company_id()
    and (app.is_manager() or employee_id = app.current_employee_id())
  );
create policy gps_insert on app.gps_logs
  for insert with check (
    company_id = app.current_company_id()
    and (app.is_manager() or employee_id = app.current_employee_id())
  );

-- =============================================================================
-- PAYROLL — financat (admin/kontabilist); punonjësi sheh vetëm pagat e veta.
-- =============================================================================
create policy payroll_select on app.payroll
  for select using (
    company_id = app.current_company_id()
    and (app.can_manage_finance() or employee_id = app.current_employee_id())
  );
create policy payroll_write on app.payroll
  for all using (company_id = app.current_company_id() and app.can_manage_finance())
  with check (company_id = app.current_company_id());

-- =============================================================================
-- MATERIALS / EQUIPMENT — vetëm drejtuesit.
-- =============================================================================
create policy materials_select on app.materials
  for select using (company_id = app.current_company_id() and app.is_manager());
create policy materials_write on app.materials
  for all using (company_id = app.current_company_id() and app.is_manager())
  with check (company_id = app.current_company_id());

create policy equipment_select on app.equipment
  for select using (company_id = app.current_company_id() and app.is_manager());
create policy equipment_write on app.equipment
  for all using (company_id = app.current_company_id() and app.is_manager())
  with check (company_id = app.current_company_id());

-- =============================================================================
-- VEHICLES — drejtuesit të gjitha; punonjësi automjetin që i është caktuar.
-- =============================================================================
create policy vehicles_select on app.vehicles
  for select using (
    company_id = app.current_company_id()
    and (app.is_manager() or assigned_to = app.current_employee_id())
  );
create policy vehicles_write on app.vehicles
  for all using (company_id = app.current_company_id() and app.is_manager())
  with check (company_id = app.current_company_id());

-- =============================================================================
-- INVOICES / INVOICE_ITEMS — financat.
-- =============================================================================
create policy invoices_select on app.invoices
  for select using (company_id = app.current_company_id() and app.can_manage_finance());
create policy invoices_write on app.invoices
  for all using (company_id = app.current_company_id() and app.can_manage_finance())
  with check (company_id = app.current_company_id());

create policy invitems_select on app.invoice_items
  for select using (exists (
    select 1 from app.invoices i
    where i.id = invoice_items.invoice_id
      and i.company_id = app.current_company_id() and app.can_manage_finance()
  ));
create policy invitems_write on app.invoice_items
  for all using (exists (
    select 1 from app.invoices i
    where i.id = invoice_items.invoice_id
      and i.company_id = app.current_company_id() and app.can_manage_finance()
  )) with check (exists (
    select 1 from app.invoices i
    where i.id = invoice_items.invoice_id and i.company_id = app.current_company_id()
  ));

-- =============================================================================
-- FILES — drejtuesit gjithçka; përdoruesi skedarët që ka ngarkuar vetë.
-- =============================================================================
create policy files_select on app.files
  for select using (
    company_id = app.current_company_id()
    and (app.is_manager() or uploaded_by = auth.uid())
  );
create policy files_insert on app.files
  for insert with check (company_id = app.current_company_id());
create policy files_delete on app.files
  for delete using (
    company_id = app.current_company_id()
    and (app.is_admin() or uploaded_by = auth.uid())
  );

-- =============================================================================
-- NOTIFICATIONS — secili sheh vetëm njoftimet e veta.
-- =============================================================================
create policy notif_select on app.notifications
  for select using (recipient_id = auth.uid());
create policy notif_update on app.notifications
  for update using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());
create policy notif_insert on app.notifications
  for insert with check (company_id = app.current_company_id() and app.is_manager());
create policy notif_delete on app.notifications
  for delete using (recipient_id = auth.uid() or app.is_admin());

-- =============================================================================
-- AUDIT_LOGS — vetëm leximi nga adminët (shkrimi bëhet vetëm nga triggerat).
-- =============================================================================
create policy audit_select on app.audit_logs
  for select using (company_id = app.current_company_id() and app.is_admin());

-- =============================================================================
-- Fund i 003_rls.sql
-- =============================================================================
