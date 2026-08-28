/**
 * Krijimi (i vonuar) i klientit Supabase. Thirret VETËM kur MODE = 'supabase'.
 * Kërkon që @supabase/supabase-js (CDN) të jetë ngarkuar dhe config.js të jetë plotësuar.
 */
let client = null;

export function initSupabase() {
  if (client) return client;
  const cfg = window.__BUILDTRACK_CONFIG__;
  if (!window.supabase || !window.supabase.createClient) {
    throw new Error('[BuildTrack] Biblioteka Supabase nuk u ngarkua (kontrollo <script> në <head>).');
  }
  if (!cfg || String(cfg.SUPABASE_URL).startsWith('REPLACE_')) {
    throw new Error('[BuildTrack] MODE=supabase por SUPABASE_URL/ANON_KEY nuk janë plotësuar në config.js.');
  }
  client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    db: { schema: 'app' },
  });
  return client;
}

export default initSupabase;
