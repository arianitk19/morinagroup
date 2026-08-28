/** Shërbimi i Panelit — agregime që PËRSHTATEN sipas rolit. */
import { api } from '../lib/api.js';
import { formatCurrency, formatNumber } from '../utils/format.js';
import { isManager } from '../lib/auth.js';

const today = () => new Date().toISOString().slice(0, 10);
const monthStart = () => today().slice(0, 8) + '01';

async function sum(table, field, filters = {}) {
  const { rows } = await api.data.list(table, { pageSize: 1000, filters });
  return rows.reduce((s, r) => s + Number(r[field] || 0), 0);
}

export const dashboardService = {
  /** Kthen kartat e panelit sipas rolit të përdoruesit. */
  async overview(profile) {
    const cid = profile.company_id;
    const currency = 'EUR';

    if (isManager(profile.role)) {
      const [employees, projects, present, payroll] = await Promise.all([
        api.data.count('employees', { company_id: cid }),
        api.data.count('projects', { company_id: cid, status: 'active' }),
        api.data.count('attendance', { company_id: cid, work_date: today(), status: 'present' }),
        sum('payroll', 'net_amount', { company_id: cid }),
      ]);
      return {
        role: 'manager',
        cards: [
          { icon: 'folder-kanban', label: 'Projekte aktive', value: formatNumber(projects), accent: 'bg-blue-500/10 text-blue-600' },
          { icon: 'users', label: 'Punonjës gjithsej', value: formatNumber(employees), accent: 'bg-emerald-500/10 text-emerald-600' },
          { icon: 'clock', label: 'Prezentë sot', value: formatNumber(present), accent: 'bg-amber-500/10 text-amber-600' },
          { icon: 'wallet', label: 'Paga (periudha e fundit)', value: formatCurrency(payroll, currency), accent: 'bg-violet-500/10 text-violet-600' },
        ],
      };
    }

    // Punonjës — vetëm të dhënat e veta
    const [myProjects, myPresent, myPay] = await Promise.all([
      api.data.count('project_members', {}),
      api.data.count('attendance', { status: 'present' }),
      api.data.list('payroll', { pageSize: 1 }),
    ]);
    const lastNet = myPay.rows[0] ? myPay.rows[0].net_amount : 0;
    return {
      role: 'employee',
      cards: [
        { icon: 'folder-kanban', label: 'Projektet e mia', value: formatNumber(myProjects), accent: 'bg-blue-500/10 text-blue-600' },
        { icon: 'clock', label: 'Ditë prezent (muaji)', value: formatNumber(myPresent), accent: 'bg-amber-500/10 text-amber-600' },
        { icon: 'wallet', label: 'Paga ime e fundit', value: formatCurrency(lastNet, currency), accent: 'bg-emerald-500/10 text-emerald-600' },
      ],
    };
  },

  async recentAudit(companyId, limit = 10) {
    const { rows } = await api.data.list('audit_logs', {
      pageSize: limit, filters: { company_id: companyId }, orderBy: 'created_at', ascending: false,
    });
    return rows;
  },
};

export default dashboardService;
