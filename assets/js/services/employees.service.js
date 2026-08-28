/** Shërbimi i Punonjësve — modul referencë (punon në demo dhe Supabase). */
import { api } from '../lib/api.js';

export const employeesService = {
  async listEmployees(opts = {}) {
    return api.data.list('employees', {
      ...opts,
      searchColumns: ['first_name', 'last_name', 'employee_no', 'email', 'position'],
      orderBy: opts.orderBy || 'employee_no',
      ascending: opts.ascending ?? true,
    });
  },
  getById(id) { return api.data.getById('employees', id); },
  create(payload) { return api.data.create('employees', payload); },
  update(id, payload) { return api.data.update('employees', id, payload); },
  remove(id) { return api.data.remove('employees', id); },
  async stats(companyId) {
    const [total, active] = await Promise.all([
      api.data.count('employees', { company_id: companyId }),
      api.data.count('employees', { company_id: companyId, status: 'active' }),
    ]);
    return { total, active };
  },
};

export default employeesService;
