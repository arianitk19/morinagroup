/**
 * Adaptor i unifikuar i backend-it.
 * Zgjedh automatikisht driver-in sipas config.MODE:
 *   'demo'     → baza lokale (localdb.js)
 *   'supabase' → baza reale Supabase
 * I gjithë aplikacioni përdor `api` — kështu i njëjti kod punon në të dyja modalitetet.
 */
import { demoDriver } from './localdb.js';
import { initSupabase } from './supabase.js';

const PAGE_SIZE = (window.__BUILDTRACK_CONFIG__ && window.__BUILDTRACK_CONFIG__.PAGE_SIZE) || 25;
const MODE = (window.__BUILDTRACK_CONFIG__ && window.__BUILDTRACK_CONFIG__.MODE) || 'demo';

/** Ndërton driver-in Supabase me të njëjtën ndërfaqe si demoDriver. */
function buildSupabaseDriver() {
  const db = initSupabase();
  return {
    mode: 'supabase',
    auth: {
      async signIn(email, password) {
        const { data, error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
      },
      async signOut() { await db.auth.signOut(); },
      async getSession() { const { data } = await db.auth.getSession(); return data.session ?? null; },
      async getProfile() {
        const { data: s } = await db.auth.getSession();
        if (!s.session) return null;
        const { data, error } = await db.from('profiles')
          .select('id, company_id, role, full_name, email, avatar_url, is_active')
          .eq('id', s.session.user.id).single();
        if (error) throw error;
        return data;
      },
    },
    data: {
      async list(table, opts = {}) {
        const { page = 1, pageSize = PAGE_SIZE, search, searchColumns = [], orderBy = 'created_at', ascending = false, filters = {} } = opts;
        const from = (page - 1) * pageSize, to = from + pageSize - 1;
        let q = db.from(table).select('*', { count: 'exact' });
        for (const [c, v] of Object.entries(filters)) if (v != null && v !== '') q = q.eq(c, v);
        if (search && searchColumns.length) q = q.or(searchColumns.map((c) => `${c}.ilike.%${search}%`).join(','));
        q = q.order(orderBy, { ascending }).range(from, to);
        const { data, error, count } = await q;
        if (error) throw error;
        return { rows: data ?? [], total: count ?? 0, page, pageSize, pages: Math.max(1, Math.ceil((count ?? 0) / pageSize)) };
      },
      async count(table, filters = {}) {
        let q = db.from(table).select('*', { count: 'exact', head: true });
        for (const [c, v] of Object.entries(filters)) if (v != null && v !== '') q = q.eq(c, v);
        const { count, error } = await q;
        if (error) throw error;
        return count ?? 0;
      },
      async getById(table, id) {
        const { data, error } = await db.from(table).select('*').eq('id', id).single();
        if (error) throw error;
        return data;
      },
      async getOne(table, match) {
        let q = db.from(table).select('*');
        for (const [k, v] of Object.entries(match)) q = q.eq(k, v);
        const { data, error } = await q.maybeSingle();
        if (error) throw error;
        return data;
      },
      async create(table, payload) {
        const { data, error } = await db.from(table).insert(payload).select().single();
        if (error) throw error;
        return data;
      },
      async update(table, id, payload) {
        const { data, error } = await db.from(table).update(payload).eq('id', id).select().single();
        if (error) throw error;
        return data;
      },
      async remove(table, id) {
        const { error } = await db.from(table).delete().eq('id', id);
        if (error) throw error;
        return true;
      },
      async updateWhere(table, match, payload) {
        let q = db.from(table).update(payload);
        for (const [k, v] of Object.entries(match)) q = q.eq(k, v);
        const { data, error } = await q.select().maybeSingle();
        if (error) throw error;
        return data;
      },
    },
  };
}

export const api = MODE === 'supabase' ? buildSupabaseDriver() : demoDriver;
export const backendMode = api.mode;
export default api;
