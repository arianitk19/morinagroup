/**
 * BuildTrack ERP — Konfigurimi i aplikacionit.
 * ---------------------------------------------
 * MODE = 'demo'      → punon menjëherë, pa instalim (të dhëna lokale në browser).
 * MODE = 'supabase'  → përdor bazën reale Supabase (plotëso URL + ANON_KEY më poshtë).
 *
 * Për të kaluar në prodhim: krijo projektin Supabase (shih SETUP.md),
 * vendos MODE = 'supabase' dhe plotëso dy çelësat.
 */
window.__BUILDTRACK_CONFIG__ = Object.freeze({
  MODE: 'demo',

  // Përdoren vetëm kur MODE = 'supabase'
  SUPABASE_URL: 'REPLACE_WITH_YOUR_SUPABASE_URL',
  SUPABASE_ANON_KEY: 'REPLACE_WITH_YOUR_SUPABASE_ANON_KEY',

  DEFAULT_LOCALE: 'sq',
  APP_NAME: 'MORINA GROUP',
  PAGE_SIZE: 25,
});
