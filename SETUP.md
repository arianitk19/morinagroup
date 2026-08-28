# Udhëzues Instalimi — BuildTrack ERP

Ky udhëzues të çon nga zero deri te aplikacioni që punon, me një bazë të dhënash
**Supabase falas**. Koha e nevojshme: ~15 minuta.

---

## 1. Krijo projektin Supabase (falas)

1. Shko te <https://supabase.com> → **Start your project** → kyçu (GitHub ose email).
2. **New project** → vendos një emër (p.sh. `buildtrack`), zgjidh një **rajon** afër teje,
   dhe cakto një **Database Password** (ruaje).
3. Prit ~2 minuta derisa projekti të bëhet gati.

> Plani falas mbulon lehtësisht një kompani të vetme për të filluar
> (500 MB bazë të dhënash, autentikim, storage dhe realtime).

---

## 2. Ekspozo skemën `app`

Tabelat ndodhen në skemën `app` (jo `public`), për pastërti dhe siguri.
Supabase duhet ta “ekspozojë” këtë skemë te API:

**Project Settings → API → Exposed schemas** → shto **`app`** → **Save**.

---

## 3. Ekzekuto migrimet (krijimi i tabelave, RLS, auditimi)

Në Supabase hap **SQL Editor** dhe ekzekuto skedarët sipas radhës,
një nga një (kopjo → Run):

1. `database/migrations/001_schema.sql` — tabelat dhe llojet.
2. `database/migrations/002_functions_audit.sql` — funksionet, triggerat, auditimi.
3. `database/migrations/003_rls.sql` — politikat e sigurisë (Row Level Security).

> Alternativë me terminal (Supabase CLI):
> `supabase db push` pasi t’i vendosësh skedarët te `supabase/migrations`.

---

## 4. Merr çelësat e API

**Project Settings → API** dhe kopjo:

- **Project URL** → `SUPABASE_URL`
- **anon public** → çelësi publik (i sigurt për browser)
- **service_role** → çelësi privat (VETËM për seed në terminal — kurrë në front-end)

---

## 5. Konfiguro front-end-in

```bash
cp assets/js/lib/config.example.js assets/js/lib/config.js
```

Hap `assets/js/lib/config.js` dhe vendos:

- `SUPABASE_URL` → Project URL
- `SUPABASE_ANON_KEY` → çelësi **anon public**

---

## 6. Mbill të dhënat fillestare (Morina Group + punonjësit)

```bash
cp .env.example .env
# plotëso SUPABASE_URL dhe SUPABASE_SERVICE_ROLE_KEY në .env

npm install
npm run seed
```

Kjo krijon:

- Kompaninë **Morina Group** (plotësisht e redaktueshme më vonë)
- Super-adminin **Lendrit Morina**
- 12 punonjësit fillestarë me rolin **Punonjës**

Fjalëkalimet gjenerohen rastësisht dhe shkruhen te **`seed-credentials.txt`**.
Shpërndaji në mënyrë të sigurt dhe kërkoju përdoruesve t’i ndryshojnë.

---

## 7. Hape aplikacionin

Meqë përdor module ES në JavaScript, hape përmes një serveri (jo duke klikuar file-in):

```bash
npm run dev      # hap një server lokal (npx serve)
```

Pastaj shko te adresa që shfaqet (p.sh. <http://localhost:3000>) dhe kyçu me
llogarinë e super-adminit nga `seed-credentials.txt`.

---

## 8. (Opsionale) Publikimi në internet — Vercel

`vercel --prod` ose lidhe repo-në në <https://vercel.com>. Është sajt statik,
ndaj publikimi është i menjëhershëm. Mbaj mend: `config.js`, `.env` dhe
`seed-credentials.txt` **nuk** ngarkohen (janë te `.gitignore`).

---

## Prodhim: Tailwind me build (opsionale)

Për shpejtësi maksimale në prodhim, zëvendëso Tailwind Play CDN me build lokal:

```bash
npm install -D tailwindcss
npx tailwindcss -i assets/css/app.css -o assets/css/build.css --minify
```

dhe zëvendëso `<script src="https://cdn.tailwindcss.com">` me `<link href="assets/css/build.css">`.

---

## Zgjidhja e problemeve

| Problemi | Shkaku / Zgjidhja |
|---|---|
| “config.js mungon” | Nuk e ke kopjuar hapin 5. |
| “schema app is not exposed” | Shto `app` te Exposed schemas (hapi 2). |
| Kyçja dështon | Kontrollo email/fjalëkalimin te `seed-credentials.txt`. |
| Nuk shfaqen të dhëna | Sigurohu që migrimet dhe seed-i u ekzekutuan pa gabime. |
