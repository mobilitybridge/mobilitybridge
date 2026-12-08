# Alumni directory (NEO demo)

A central directory of Palestinian Erasmus+ alumni for the National Erasmus+ Office. Why it's built this way: [ADR-0004](../../docs/adr/0004-alumni-directory-demo-stack.md).

| Route | Who | Status |
| --- | --- | --- |
| `/` | Alumni: register or update (public form) | **Ameer**, placeholder |
| `/admin/login` | NEO sign in | Done |
| `/admin` | Directory: search, filters, profile, export | **Salem**, placeholder |
| `/admin/dashboard` | Counts by country, university, year, program | **Salem**, placeholder |
| `/admin/import` | Upload Excel/CSV → map columns → review duplicates → save | Done |

## Run it in one minute, no database

```bash
cd apps/alumni-directory
npm install
npm run demo        # http://localhost:5173/#/admin/login, any email and password
```

Demo mode keeps 203 fake alumni in the browser and resets on reload. A banner on every screen says so. Use it to build and test screens before the database is ready, and as the fallback at the NEO meeting, because it needs no internet. `npm run build:demo` makes a static copy in `dist/` that opens from any folder or file host.

## The database is swappable

Screens and import logic never touch the database directly. They call [`src/backend/backend.ts`](src/backend/backend.ts). Supabase is one adapter and is ready to use. To use something else, write one more adapter following **[docs/data-contract.md](docs/data-contract.md)**, which lists the methods, the import and form rules, and how to check your adapter.

## Setup with Supabase (about 10 minutes, once per person)

1. **Supabase:** the shared project `alumni-directory` already exists with everything below applied. Skip to step 4 and ask the database owner for the URL and key. To make your own project instead, create a free one at supabase.com.
2. **Database:** in the Supabase **SQL Editor**, run these files in order:
   1. `supabase/migrations/20261115000001_alumni_schema.sql`
   2. `supabase/migrations/20261115000002_alumni_security_and_functions.sql`
   3. `supabase/migrations/20261127000003_pin_touch_updated_at_search_path.sql`
   4. `supabase/migrations/20261208000004_require_host_institution.sql`
   5. `supabase/migrations/20261208000005_add_all_institutions.sql` (all 56 accredited Palestinian universities and colleges)
   6. `supabase/seed.sql` (203 fake alumni)
3. **Admin login:** go to Authentication → Users → Add user (email + password, tick *Auto confirm*). Then run this in the SQL Editor:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
4. **App:**
   ```bash
   cd apps/alumni-directory
   cp .env.example .env   # paste the Project URL and anon key from Project Settings → API
   npm install
   npm run dev            # http://localhost:5173/admin/login
   ```

## Try the import (this is the demo)

Sign in, open **Import**, and upload `demo-data/neo_sample_messy.csv`. It's built to look like a real office sheet: mixed Arabic and English headers, "PPU" vs "بوليتكنك فلسطين", "Germany" vs "ألمانيا", "2023/24" vs "23/24". With the seed loaded, the review screen should show:

- **14 new people.** One of them has two trips in two rows, grouped into one person.
- **2 already in the directory** with the same email (typed in capitals). The default is to merge into the existing record.
- **1 possible duplicate**: a respelled name with no email, at the same university. It's flagged, and NEO decides.
- **2 rows that can't be imported**: one with no name, one with the country "Atlantis".

Change one possible duplicate to "Same person", save, and you get the result counts.

## For the other features

Get data only through `backend` from `src/backend`. Add the methods your screen needs to `DataBackend` (for example `submitAlumniForm`, `listAlumni`, `getAlumnus`) and implement them in **both** adapters. Do `demoBackend.ts` first, so you can build and demo without any database. The database owner then adds the real version.

**Data model:** `alumni` 1 → many `mobilities`. Countries are ISO codes (`countryName()` in `src/features/import/countries.ts` gives the Arabic or English name). `possible_duplicate_of` marks records NEO should check. `visibility` stays `neo_only` unless the person consented. The demo data has the same shape: `src/backend/demo-seed.json`.

**Public form (Ameer):** call `backend.submitAlumniForm(form)`. It works signed out, in both modes. It always saves a new record (never changes an existing one) and flags a repeated email for NEO. If the form breaks a rule it throws `FormSubmissionError` with a `reason` to show the right message. `validateAlumniForm(form)` gives the same reason before sending:

```ts
import { backend, FormSubmissionError } from '../../backend';

try {
  await backend.submitAlumniForm({
    full_name_ar: 'سارة عودة', full_name_en: 'Sara Odeh', email: 'sara@example.com', consent: true,
    home_university_id: 3, visibility: 'alumni',         // 'neo_only' (default) | 'alumni' | 'public'
    field_of_study: 'Computer Science', current_job_title: 'Software Engineer',
    current_organization: '...', current_country: 'PS', linkedin_url: '...', story: '...',
    mobilities: [{ program: 'credit_mobility', level: 'bachelor', host_country: 'RO',
                   host_institution: 'Dunărea de Jos University of Galați', academic_year: '2025/2026' }],
  });
  // show the thank-you screen
} catch (err) {
  if (err instanceof FormSubmissionError) {
    // err.reason: 'consent_required' | 'invalid_email' | 'name_required' | 'mobility_required' | 'invalid_value'
  } else {
    // network or server problem: ask them to try again
  }
}
```

**Directory and dashboard on Supabase (Salem):** a signed-in admin can `select` from `alumni`, `mobilities` and `universities`, for example `select('*, mobilities(*), universities(name_en, name_ar)')`. Use `exceljs` (already installed) for the .xlsx export so Arabic stays readable.

## Tests

```bash
npm test          # import logic, demo backend, locales, and the full demo scenario
npm run test:db   # schema, security rules and functions on a local PostgreSQL 16
                  # (needs createdb/psql; set PGHOST/PGPORT/PGUSER if not the defaults)
npm run demo-data # regenerate seed.sql + the demo sheet (deterministic)
```

All data in this folder is invented. Never commit a real NEO sheet. The repo is public.
