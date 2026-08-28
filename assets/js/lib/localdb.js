/**
 * Baza lokale DEMO — punon menjëherë në browser, pa Supabase.
 * Përmban të dhënat fillestare të MORINA GROUP dhe zbaton të njëjtat rregulla qasjeje
 * si RLS-ja në prodhim: drejtuesi sheh gjithë kompaninë, punonjësi vetëm të dhënat e veta.
 *
 * Shënim: ndryshimet (shto/ndrysho) ruhen vetëm në kujtesë gjatë sesionit (rifreskimi i faqes
 * i rikthen të dhënat fillestare). Në modalitetin Supabase gjithçka ruhet përgjithmonë.
 */

const SESSION_KEY = 'buildtrack_demo_session';
const COMPANY_ID = 'company-morina';

// --- Përdoruesit që kyçen (email + fjalëkalim) ------------------------------
const USERS = [
  { id: 'u-admin',  email: 'admin@morina.com',    password: 'admin123',   role: 'super_admin', full_name: 'Lendrit Morina' },
  { id: 'u-worker', email: 'punetor@morina.com',  password: 'punetor123', role: 'employee',    full_name: 'Leonard Morina' },
];

// --- Të dhënat fillestare ----------------------------------------------------
const EMPLOYEE_NAMES = [
  ['Leonard', 'Morina', 'u-worker'], ['Leonit', 'Morina', null], ['Halil', 'Morina', null],
  ['Asllan', 'Morina', null], ['Altin', 'Morina', null], ['Shkelqim', 'Morina', null],
  ['Fikret', 'Skenderi', null], ['Shpejtim', 'Morina', null], ['Sali', 'Bytyqi', null],
  ['Murat', 'Berisha', null], ['Leotrim', 'Berisha', null], ['Erhan', 'Gashi', null],
];
const POSITIONS = ['Punëtor ndërtimi', 'Murator', 'Elektricist', 'Hidraulik', 'Operator makinerie', 'Bojaxhi', 'Karpentier', 'Punëtor', 'Saldator', 'Ndihmës', 'Punëtor', 'Shofer'];

const today = () => new Date().toISOString().slice(0, 10);

function seed() {
  const company = { id: COMPANY_ID, name: 'MORINA GROUP', slug: 'morina-group', is_active: true, currency: 'EUR' };
  const company_settings = [{
    company_id: COMPANY_ID, currency: 'EUR', timezone: 'Europe/Belgrade', country: 'Kosovë',
    city: 'Prishtinë', address: 'Rr. e Ndërtimit, Nr. 1', vat_number: 'XK123456789',
    business_number: '810000000', contact_email: 'info@morina.com', contact_phone: '+383 44 000 000',
    primary_color: '#2563eb', logo_url: null, languages: ['sq'],
  }];

  const profiles = USERS.map((u) => ({
    id: u.id, company_id: COMPANY_ID, role: u.role, full_name: u.full_name,
    email: u.email, avatar_url: null, is_active: true,
  }));

  const employees = EMPLOYEE_NAMES.map(([first, last, pid], i) => ({
    id: 'e' + (i + 1),
    company_id: COMPANY_ID,
    profile_id: pid,
    employee_no: 'EMP-' + String(i + 1).padStart(4, '0'),
    first_name: first,
    last_name: last,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@morina.com`.replace(/ë/g, 'e').replace(/ç/g, 'c'),
    phone: '+383 4' + (4 + (i % 5)) + ' ' + (100000 + i * 137),
    position: POSITIONS[i],
    department: i % 2 === 0 ? 'Ndërtimtari' : 'Instalime',
    employment_type: 'full_time',
    status: i === 11 ? 'inactive' : 'active',
    hourly_rate: 4 + (i % 4),
    monthly_salary: 650 + (i % 6) * 75,
    hire_date: `202${2 + (i % 3)}-0${1 + (i % 8)}-1${i % 9}`,
    language: 'sq',
  }));

  const projects = [
    { id: 'p1', company_id: COMPANY_ID, code: 'PRJ-001', name: 'Kompleksi Banesor "Dielli"', client_id: 'c1', location: 'Prishtinë', status: 'active', budget: 850000, progress: 62, start_date: '2025-03-01', end_date: '2026-05-30', manager_id: 'u-admin' },
    { id: 'p2', company_id: COMPANY_ID, code: 'PRJ-002', name: 'Rikonstruktim Rruga B', client_id: 'c2', location: 'Ferizaj', status: 'active', budget: 420000, progress: 38, start_date: '2025-06-15', end_date: '2026-02-28', manager_id: 'u-admin' },
    { id: 'p3', company_id: COMPANY_ID, code: 'PRJ-003', name: 'Objekt Afarist "Qendra"', client_id: 'c1', location: 'Prishtinë', status: 'planning', budget: 1200000, progress: 5, start_date: '2026-01-10', end_date: '2027-06-30', manager_id: 'u-admin' },
    { id: 'p4', company_id: COMPANY_ID, code: 'PRJ-004', name: 'Shkolla Fillore Fushë', client_id: 'c3', location: 'Fushë Kosovë', status: 'completed', budget: 300000, progress: 100, start_date: '2024-04-01', end_date: '2025-01-20', manager_id: 'u-admin' },
  ];

  const project_members = [
    { id: 'pm1', company_id: COMPANY_ID, project_id: 'p1', employee_id: 'e1', role_on_site: 'Punëtor' },
    { id: 'pm2', company_id: COMPANY_ID, project_id: 'p2', employee_id: 'e1', role_on_site: 'Punëtor' },
    { id: 'pm3', company_id: COMPANY_ID, project_id: 'p1', employee_id: 'e2', role_on_site: 'Murator' },
  ];

  const clients = [
    { id: 'c1', company_id: COMPANY_ID, name: 'Ndërtimi Kosova SH.P.K.', contact_name: 'Arben Krasniqi', email: 'arben@nk.com', phone: '+383 44 111 222', is_active: true },
    { id: 'c2', company_id: COMPANY_ID, name: 'Komuna e Ferizajt', contact_name: 'Zyra e Prokurimit', email: 'prokurim@ferizaj.gov', phone: '+383 44 333 444', is_active: true },
    { id: 'c3', company_id: COMPANY_ID, name: 'MASHT', contact_name: 'Departamenti i Infrastrukturës', email: 'info@masht.gov', phone: '+383 44 555 666', is_active: true },
  ];

  const attendance = employees.slice(1, 9).map((e, i) => ({
    id: 'att' + i, company_id: COMPANY_ID, employee_id: e.id, project_id: i % 2 ? 'p2' : 'p1',
    work_date: today(), check_in: today() + 'T07:0' + (i % 6) + ':00Z',
    check_out: today() + 'T15:3' + (i % 6) + ':00Z', hours_worked: 8, status: 'present',
  }));

  const payroll = employees.map((e, i) => ({
    id: 'pay' + i, company_id: COMPANY_ID, employee_id: e.id,
    period_start: '2026-07-01', period_end: '2026-07-31',
    base_salary: e.monthly_salary, hours_worked: 168 + (i % 10), overtime_hours: i % 5,
    bonus: (i % 3) * 50, deductions: 40, gross_amount: e.monthly_salary + (i % 3) * 50,
    net_amount: e.monthly_salary + (i % 3) * 50 - 40, status: i % 4 === 0 ? 'paid' : 'approved',
  }));

  const audit_logs = [
    { id: 1, company_id: COMPANY_ID, action: 'INSERT', entity: 'projects', actor_id: 'u-admin', created_at: today() + 'T08:12:00Z' },
    { id: 2, company_id: COMPANY_ID, action: 'UPDATE', entity: 'employees', actor_id: 'u-admin', created_at: today() + 'T08:40:00Z' },
    { id: 3, company_id: COMPANY_ID, action: 'INSERT', entity: 'attendance', actor_id: 'u-worker', created_at: today() + 'T07:03:00Z' },
    { id: 4, company_id: COMPANY_ID, action: 'UPDATE', entity: 'payroll', actor_id: 'u-admin', created_at: today() + 'T09:05:00Z' },
  ];

  return { companies: [company], company_settings, profiles, employees, projects, project_members, clients, attendance, payroll, audit_logs };
}

const DATA_KEY = 'buildtrack_demo_data_v2';

function loadData() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* injoro */ }
  const fresh = seed();
  try { localStorage.setItem(DATA_KEY, JSON.stringify(fresh)); } catch { /* injoro */ }
  return fresh;
}
function persist() {
  try { localStorage.setItem(DATA_KEY, JSON.stringify(DATA)); } catch { /* injoro */ }
}

let DATA = loadData();

/** Rikthen të dhënat demo në gjendjen fillestare. */
export function resetDemoData() {
  DATA = seed();
  persist();
}

// --- Sesioni -----------------------------------------------------------------
function readSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
}
function writeSession(s) {
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else localStorage.removeItem(SESSION_KEY);
}

function currentProfile() {
  const s = readSession();
  if (!s) return null;
  return DATA.profiles.find((p) => p.id === s.uid) || null;
}
function isManagerRole(role) {
  return ['super_admin', 'admin', 'project_manager', 'accountant'].includes(role);
}
function myEmployeeId(uid) {
  const e = DATA.employees.find((x) => x.profile_id === uid);
  return e ? e.id : null;
}
function myProjectIds(empId) {
  return DATA.project_members.filter((m) => m.employee_id === empId).map((m) => m.project_id);
}

/** Filtri i qasjes sipas rolit — pasqyron politikat RLS. */
function accessFilter(table, rows) {
  const prof = currentProfile();
  if (!prof) return [];
  const inCompany = rows.filter((r) => r.company_id === undefined || r.company_id === prof.company_id || r.id === prof.company_id);
  if (isManagerRole(prof.role)) return inCompany;

  const empId = myEmployeeId(prof.id);
  switch (table) {
    case 'employees': return inCompany.filter((r) => r.profile_id === prof.id);
    case 'projects': { const ids = myProjectIds(empId); return inCompany.filter((r) => ids.includes(r.id)); }
    case 'project_members': return inCompany.filter((r) => r.employee_id === empId);
    case 'attendance':
    case 'payroll': return inCompany.filter((r) => r.employee_id === empId);
    case 'profiles': return inCompany.filter((r) => r.id === prof.id);
    case 'clients': case 'audit_logs': return []; // të fshehta për punonjësin
    default: return inCompany;
  }
}

function applyQuery(rows, { search, searchColumns = [], filters = {}, orderBy = 'created_at', ascending = false }) {
  let out = rows.slice();
  for (const [col, val] of Object.entries(filters)) {
    if (val !== undefined && val !== null && val !== '') out = out.filter((r) => String(r[col]) === String(val));
  }
  if (search && searchColumns.length) {
    const q = search.toLowerCase();
    out = out.filter((r) => searchColumns.some((c) => String(r[c] ?? '').toLowerCase().includes(q)));
  }
  out.sort((a, b) => {
    const av = a[orderBy], bv = b[orderBy];
    if (av === bv) return 0;
    const cmp = av > bv ? 1 : -1;
    return ascending ? cmp : -cmp;
  });
  return out;
}

// --- Driver-i demo -----------------------------------------------------------
export const demoDriver = {
  mode: 'demo',
  auth: {
    async signIn(email, password) {
      const u = USERS.find((x) => x.email.toLowerCase() === String(email).toLowerCase() && x.password === password);
      if (!u) { const e = new Error('Email ose fjalëkalim i pasaktë.'); e.code = 'invalid'; throw e; }
      writeSession({ uid: u.id });
      return { user: { id: u.id, email: u.email } };
    },
    async signOut() { writeSession(null); },
    async getSession() { const s = readSession(); return s ? { user: { id: s.uid } } : null; },
    async getProfile() {
      const p = currentProfile();
      return p ? { ...p } : null;
    },
  },
  data: {
    async list(table, opts = {}) {
      const rows = accessFilter(table, DATA[table] || []);
      const filtered = applyQuery(rows, opts);
      const pageSize = opts.pageSize || 25;
      const page = opts.page || 1;
      const start = (page - 1) * pageSize;
      return {
        rows: filtered.slice(start, start + pageSize),
        total: filtered.length,
        page, pageSize,
        pages: Math.max(1, Math.ceil(filtered.length / pageSize)),
      };
    },
    async count(table, filters = {}) {
      const rows = accessFilter(table, DATA[table] || []);
      return applyQuery(rows, { filters }).length;
    },
    async getById(table, id) {
      return accessFilter(table, DATA[table] || []).find((r) => r.id === id) || null;
    },
    async getOne(table, match) {
      return accessFilter(table, DATA[table] || []).find((r) =>
        Object.entries(match).every(([k, v]) => r[k] === v)) || null;
    },
    async create(table, payload) {
      const row = { id: table + '-' + (Date.now()), company_id: COMPANY_ID, created_at: new Date().toISOString(), ...payload };
      (DATA[table] = DATA[table] || []).unshift(row);
      persist();
      return row;
    },
    async update(table, id, payload) {
      const row = (DATA[table] || []).find((r) => r.id === id);
      if (row) { Object.assign(row, payload); persist(); }
      return row;
    },
    async remove(table, id) {
      DATA[table] = (DATA[table] || []).filter((r) => r.id !== id);
      persist();
      return true;
    },
    async updateWhere(table, match, payload) {
      const row = (DATA[table] || []).find((r) => Object.entries(match).every(([k, v]) => r[k] === v));
      if (row) { Object.assign(row, payload); persist(); }
      return row;
    },
  },
};

export default demoDriver;
