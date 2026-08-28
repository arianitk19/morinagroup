-- =============================================================================
-- BuildTrack ERP — 002_functions_audit.sql
-- Funksione ndihmëse për RLS, trigger për krijimin e profilit, dhe auditimi.
-- Ekzekutoje PAS 001_schema.sql.
-- =============================================================================

-- =============================================================================
-- FUNKSIONE NDIHMËSE (përdoren nga politikat RLS)
-- SECURITY DEFINER → anashkalojnë RLS që të mos ketë rekursion në politika.
-- =============================================================================

-- Kompania e përdoruesit aktual.
create or replace function app.current_company_id()
returns uuid
language sql
stable
security definer
set search_path = app, public
as $$
  select company_id from app.profiles where id = auth.uid();
$$;

-- Roli i përdoruesit aktual.
create or replace function app.current_role()
returns app.user_role
language sql
stable
security definer
set search_path = app, public
as $$
  select role from app.profiles where id = auth.uid();
$$;

-- A ka përdoruesi rol drejtues (sheh gjithë kompaninë)?
create or replace function app.is_manager()
returns boolean
language sql
stable
security definer
set search_path = app, public
as $$
  select coalesce(
    (select role in ('super_admin','admin','project_manager','accountant')
       from app.profiles where id = auth.uid()),
    false);
$$;

-- A është admin/super_admin (leje të plota administrimi)?
create or replace function app.is_admin()
returns boolean
language sql
stable
security definer
set search_path = app, public
as $$
  select coalesce(
    (select role in ('super_admin','admin') from app.profiles where id = auth.uid()),
    false);
$$;

-- ID e regjistrit të punonjësit të lidhur me përdoruesin aktual (ose null).
create or replace function app.current_employee_id()
returns uuid
language sql
stable
security definer
set search_path = app, public
as $$
  select id from app.employees where profile_id = auth.uid();
$$;

-- =============================================================================
-- KRIJIMI AUTOMATIK I PROFILIT kur regjistrohet një përdorues i ri në auth.users
-- company_id dhe role merren nga raw_user_meta_data (vendosen gjatë seed/ftesës).
-- =============================================================================
create or replace function app.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = app, public
as $$
declare
  v_company uuid;
  v_role    app.user_role;
begin
  v_company := nullif(new.raw_user_meta_data ->> 'company_id', '')::uuid;
  v_role := coalesce(nullif(new.raw_user_meta_data ->> 'role', '')::app.user_role, 'employee');

  if v_company is not null then
    insert into app.profiles (id, company_id, role, full_name, email)
    values (
      new.id,
      v_company,
      v_role,
      coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
      new.email
    )
    on conflict (id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function app.handle_new_user();

-- =============================================================================
-- AUDITIMI — një funksion i përgjithshëm që regjistron çdo INSERT/UPDATE/DELETE
-- =============================================================================
create or replace function app.audit_trigger()
returns trigger
language plpgsql
security definer
set search_path = app, public
as $$
declare
  v_company uuid;
  v_entity_id text;
  v_old jsonb;
  v_new jsonb;
begin
  if (tg_op = 'DELETE') then
    v_old := to_jsonb(old);
    v_company := (v_old ->> 'company_id')::uuid;
    v_entity_id := v_old ->> 'id';
  else
    v_new := to_jsonb(new);
    v_company := (v_new ->> 'company_id')::uuid;
    v_entity_id := v_new ->> 'id';
    if (tg_op = 'UPDATE') then v_old := to_jsonb(old); end if;
  end if;

  insert into app.audit_logs (company_id, actor_id, action, entity, entity_id, old_data, new_data)
  values (v_company, auth.uid(), tg_op, tg_table_name, v_entity_id, v_old, v_new);

  if (tg_op = 'DELETE') then return old; else return new; end if;
end;
$$;

-- Lidh auditimin me tabelat kyçe (mutacionet e rëndësishme).
do $$
declare t text;
begin
  foreach t in array array[
    'companies','company_settings','profiles','departments','employees',
    'employee_documents','clients','projects','project_members','attendance',
    'payroll','materials','equipment','vehicles','invoices','invoice_items','files'
  ]
  loop
    execute format('drop trigger if exists trg_audit_%1$s on app.%1$s;', t);
    execute format(
      'create trigger trg_audit_%1$s after insert or update or delete on app.%1$s
         for each row execute function app.audit_trigger();', t);
  end loop;
end $$;

-- =============================================================================
-- Fund i 002_functions_audit.sql
-- =============================================================================
