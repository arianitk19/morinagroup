/**
 * BuildTrack ERP — Konfigurimi i aplikacionit (SHEMBULL)
 * ------------------------------------------------------
 * Kopjoje këtë skedar si `config.js` dhe plotëso vlerat nga projekti yt Supabase:
 *   Supabase Dashboard → Project Settings → API
 *
 * KUJDES: Vetëm "anon key" (publik) vendoset këtu. Ky çelës është i sigurt për t'u
 * përdorur në browser sepse Row Level Security (RLS) mbron të dhënat në bazë.
 * Mos e vendos KURRË "service_role key" në front-end — ai përdoret vetëm në
 * skriptin e seed-it (scripts/seed.mjs) në server.
 */
window.__BUILDTRACK_CONFIG__ = Object.freeze({
  // URL-ja e projektit tënd Supabase, p.sh. https://xxxxxxxx.supabase.co
  SUPABASE_URL: 'REPLACE_WITH_YOUR_SUPABASE_URL',

  // Çelësi publik "anon" (i sigurt për browser, i mbrojtur nga RLS)
  SUPABASE_ANON_KEY: 'REPLACE_WITH_YOUR_SUPABASE_ANON_KEY',

  // Gjuha e parazgjedhur e ndërfaqes
  DEFAULT_LOCALE: 'sq',

  // Emri i aplikacionit (mund të mbishkruhet nga Cilësimet e Kompanisë)
  APP_NAME: 'BuildTrack ERP',

  // Numri i rreshtave për faqe në lista/tabela (paginim)
  PAGE_SIZE: 25,
});
