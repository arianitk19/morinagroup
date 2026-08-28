# Hyrja në sistem — MORINA GROUP (dokument privat i administratorit)

> Ky dokument është vetëm për ty (shefin/administratorin). Këtu janë kredencialet.
> Punëtorit jepja **vetëm** email-in dhe fjalëkalimin e tij — asgjë më shumë.

Faqja e hyrjes nuk tregon asnjë kredencial. Secili fut email-in dhe fjalëkalimin e vet,
dhe sistemi e çon te pamja që i takon:

- **Administrator (shefi)** → paneli i plotë i menaxhimit.
- **Punëtor** → vetëm portali për të **shtuar orët e punës**. Nuk sheh kurrë pamjen e adminit.

## Hapja e aplikacionit

```bash
npm run dev
```
Hap adresën që shfaqet (p.sh. http://localhost:3000). Ose: `python -m http.server 3000`.

## Kredencialet (modaliteti demo)

| Roli | Email | Fjalëkalimi | Ku shkon dhe çfarë bën |
|---|---|---|---|
| **Administrator** | `admin@morina.com` | `admin123` | Paneli i plotë: menaxhon punonjësit, projektet, prezencën/orët e të gjithëve, cilësimet e kompanisë. |
| **Punëtor** | `punetor@morina.com` | `punetor123` | Vetëm një ekran: **Hyr/Dil me një klik** (koha llogaritet vetë), ose shton orët manualisht (datë, projekt, fillim–mbarim, opsional GPS), dhe sheh historikun e vet. |

**Provoje ndarjen:** hyr si punëtor, shto disa orë, dil; pastaj hyr si admin dhe hapi
**Prezenca** — do t’i shohësh orët që shtoi punëtori (në të njëjtin kompjuter).

## Si funksionon qasja

- Punëtori s’ka asnjë mënyrë të hapë panelin, punonjësit, prezencën e përgjithshme apo cilësimet
  — edhe nëse shkruan adresën me dorë, ridrejtohet menjëherë te portali i vet.
- Vetëm administratori menaxhon gjithçka.
- Kredencialet nuk shfaqen askund në ekran; i shpërndan vetëm ti.

## Baza reale (Supabase) — kur të jesh gati

Modaliteti demo ruan të dhënat në këtë kompjuter (browser). Për një sistem të vërtetë ku çdo
punëtor hyn nga telefoni i vet dhe shefi i sheh të gjitha nga kudo, kalo në Supabase:

1. Ndiq **SETUP.md** (Supabase falas → migrimet → seed).
2. Në `assets/js/lib/config.js` vendos `MODE: 'supabase'` dhe plotëso `SUPABASE_URL` + `SUPABASE_ANON_KEY`.

Në seed krijohen automatikisht super-admini *Lendrit Morina* dhe 12 punonjësit; fjalëkalimet e tyre
gjenerohen te `seed-credentials.txt` (dokument privat që e mban vetëm ti).
