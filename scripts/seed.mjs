/**
 * BuildTrack ERP — Skripti i mbjelljes së të dhënave fillestare (seed).
 * ---------------------------------------------------------------------
 * Krijon kompaninë Morina Group, super-adminin dhe 12 punonjësit fillestarë.
 * Fjalëkalimet gjenerohen rastësisht, ruhen (nga Supabase) të HASH-uara, dhe
 * shkruhen një herë në skedarin `seed-credentials.txt` që t'ia shpërndash stafit.
 *
 * KUJDES: Përdor SERVICE_ROLE_KEY (çelës privat) — ekzekutohet VETËM në terminal,
 * kurrë në browser. Mos e ngarko kurrë këtë çelës në front-end.
 *
 * Përdorimi:
 *   1) cp .env.example .env  &&  plotëso SUPABASE_URL dhe SUPABASE_SERVICE_ROLE_KEY
 *   2) npm install
 *   3) npm run seed
 */
import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('❌ Mungon SUPABASE_URL ose SUPABASE_SERVICE_ROLE_KEY në .env');
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
  db: { schema: 'app' },
});

const COMPANY = { name: 'Morina Group', slug: 'morina-group' };
const DOMAIN = 'morina-group.com';

const SUPER_ADMIN = { first: 'Lendrit', last: 'Morina', role: 'super_admin' };
const EMPLOYEES = [
  ['Leonard', 'Morina'], ['Leonit', 'Morina'], ['Halil', 'Morina'], ['Asllan', 'Morina'],
  ['Altin', 'Morina'], ['Shkelqim', 'Morina'], ['Fikret', 'Skenderi'], ['Shpejtim', 'Morina'],
  ['Sali', 'Bytyqi'], ['Murat', 'Berisha'], ['Leotrim', 'Berisha'], ['Erhan', 'Gashi'],
];

const strip = (s) => s.toLowerCase()
  .replaceAll('ë', 'e').replaceAll('ç', 'c').replace(/[^a-z]/g, '');
const emailFor = (f, l) => `${strip(f)}.${strip(l)}@${DOMAIN}`;
const genPassword = () => randomBytes(12).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12) + 'A9!';

const credentials = [];

async function createUser({ first, last, role }) {
  const email = emailFor(first, last);
  const password = genPassword();
  const full_name = `${first} ${last}`;

  const { data, error } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, company_id: companyId, role },
  });
  if (error) {
    if (String(error.message).includes('already registered')) {
      console.log(`↷  Ekziston tashmë: ${email}`);
      return null;
    }
    throw error;
  }
  credentials.push({ full_name, role, email, password });
  console.log(`✓  Llogaria: ${full_name} (${role}) → ${email}`);
  return data.user;
}

let companyId;

async function run() {
  console.log('\n🏗️  BuildTrack ERP — mbjellja e të dhënave fillestare\n');

  // 1) Kompania (idempotente sipas slug-ut)
  const { data: existing } = await db.from('companies').select('id').eq('slug', COMPANY.slug).maybeSingle();
  if (existing) {
    companyId = existing.id;
    console.log(`↷  Kompania ekziston: ${COMPANY.name} (${companyId})`);
  } else {
    const { data: comp, error } = await db.from('companies').insert(COMPANY).select('id').single();
    if (error) throw error;
    companyId = comp.id;
    await db.from('company_settings').insert({
      company_id: companyId, currency: 'EUR', timezone: 'Europe/Belgrade',
      country: 'Kosovë', languages: ['sq'], primary_color: '#2563eb',
    });
    console.log(`✓  U krijua kompania: ${COMPANY.name} (${companyId})`);
  }

  // 2) Super Admin
  await createUser(SUPER_ADMIN);

  // 3) Punonjësit + regjistrat HR
  let n = 1;
  for (const [first, last] of EMPLOYEES) {
    const user = await createUser({ first, last, role: 'employee' });
    if (!user) { n++; continue; }
    const employee_no = 'EMP-' + String(n).padStart(4, '0');
    const { error } = await db.from('employees').insert({
      company_id: companyId,
      profile_id: user.id,
      employee_no,
      first_name: first,
      last_name: last,
      email: emailFor(first, last),
      status: 'active',
      employment_type: 'full_time',
      language: 'sq',
    });
    if (error && !String(error.message).includes('duplicate')) throw error;
    n++;
  }

  // 4) Ruaj kredencialet (shpërndaji dhe fshiji këtë skedar më pas)
  if (credentials.length) {
    const lines = credentials.map((c) => `${c.full_name}\t${c.role}\t${c.email}\t${c.password}`).join('\n');
    const header = 'Emri\tRoli\tEmail\tFjalëkalimi (fillestar)\n';
    writeFileSync('seed-credentials.txt', header + lines + '\n', 'utf8');
    console.log(`\n🔐  Kredencialet u shkruan në seed-credentials.txt (${credentials.length} llogari).`);
    console.log('    Shpërndaji në mënyrë të sigurt dhe kërkoju përdoruesve t’i ndryshojnë.');
  }

  console.log('\n✅  Mbjellja përfundoi me sukses.\n');
}

run().catch((err) => { console.error('\n❌  Gabim gjatë mbjelljes:', err.message); process.exit(1); });
