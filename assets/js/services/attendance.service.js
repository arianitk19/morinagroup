/** Shërbimi i Prezencës / Orëve të punës (demo + Supabase). */
import { api } from '../lib/api.js';

export const attendanceService = {
  /** Regjistri i punonjësit të lidhur me përdoruesin aktual. */
  async myEmployee(profile) {
    return api.data.getOne('employees', { profile_id: profile.id });
  },

  /** Projektet ku punëtori është caktuar (për listën rënëse). */
  async myProjects() {
    const { rows } = await api.data.list('projects', { pageSize: 100, orderBy: 'name', ascending: true });
    return rows;
  },

  /** Orët e mia (muaji aktual ose të gjitha). */
  async myHours(employeeId, { page = 1, pageSize = 50 } = {}) {
    return api.data.list('attendance', {
      page, pageSize, filters: { employee_id: employeeId },
      orderBy: 'work_date', ascending: false,
    });
  },

  /** Shto orët për një ditë. */
  async addHours(entry) {
    return api.data.create('attendance', entry);
  },

  /** Të gjitha regjistrimet (vetëm drejtuesit). */
  async listAll(opts = {}) {
    return api.data.list('attendance', { ...opts, orderBy: 'work_date', ascending: false });
  },

  /** Regjistrimi i hapur i sotëm (check-in pa check-out), ose null. */
  async findOpen(employeeId) {
    const day = new Date().toISOString().slice(0, 10);
    const { rows } = await api.data.list('attendance', {
      pageSize: 100, filters: { employee_id: employeeId, work_date: day },
    });
    return rows.find((r) => r.check_in && !r.check_out) || null;
  },

  /** Hyrje me një klik — koha aktuale. */
  async checkIn(employeeId, geo = null) {
    const now = new Date();
    return api.data.create('attendance', {
      employee_id: employeeId,
      work_date: now.toISOString().slice(0, 10),
      check_in: now.toISOString(),
      status: 'present',
      hours_worked: 0,
      check_in_lat: geo?.lat ?? null,
      check_in_lng: geo?.lng ?? null,
    });
  },

  /** Dalje me një klik — llogarit orët nga hyrja deri tani. */
  async checkOut(record, geo = null) {
    const now = new Date();
    const start = new Date(record.check_in);
    let hours = Math.round(((now - start) / 3600000) * 100) / 100;
    if (hours < 0) hours = 0;
    return api.data.update('attendance', record.id, {
      check_out: now.toISOString(),
      hours_worked: hours,
      check_out_lat: geo?.lat ?? null,
      check_out_lng: geo?.lng ?? null,
    });
  },
};

export default attendanceService;
