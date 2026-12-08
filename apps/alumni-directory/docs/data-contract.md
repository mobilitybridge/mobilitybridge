# Data contract: what the app needs from the database

For whoever owns the database. The app never talks to a database directly: it goes through one interface, [`src/backend/backend.ts`](../src/backend/backend.ts). Two adapters exist today:

| Adapter | When | Notes |
| --- | --- | --- |
| [`supabaseBackend.ts`](../src/backend/supabaseBackend.ts) | default (`VITE_DATA_MODE=supabase`) | Ready. Schema, security rules and functions in `supabase/migrations/`, already deployed to the shared project. |
| [`demoBackend.ts`](../src/backend/demoBackend.ts) | `npm run demo` | Fake data in the browser, no setup, resets on reload. Use it for demos and for building screens before the database is ready. |

**Using another database** (Firebase, Spring Boot, anything): write `src/backend/<name>Backend.ts` that implements `DataBackend`, and pick it in [`src/backend/index.ts`](../src/backend/index.ts). No screen or import code changes. Your adapter is correct when `npm test` passes with the demo sheet scenario pointed at it (see "Check your adapter" below).

## The backend methods

| Method | Who may call it | Must return |
| --- | --- | --- |
| `getUser()` | anyone | the signed-in user's `{ email }`, or `null` |
| `onUserChange(cb)` | anyone | calls `cb` on every sign-in and sign-out; returns an unsubscribe function |
| `signIn(email, password)` | anyone | `true` if the email and password are right, else `false` (never throw for a wrong password) |
| `signOut()` | anyone | nothing |
| `isAdmin()` | signed in | `true` only for NEO admins |
| `listUniversities()` | **anyone**, including logged-out visitors (the public form needs the list) | every university: `{ id, name_en, name_ar, aliases }` |
| `listAlumniForMatching()` | **admins only** | every alumnus, only `{ id, full_name_en, full_name_ar, email, home_university_id }` |
| `listAlumni()` | **admins only** | every alumnus with their full record, joined `mobilities` array, and `home_university` details |
| `getAlumnus(id)` | **admins only** | one alumnus in the same shape as `listAlumni()`, or `null` if there's no such id (or the caller isn't an admin). Fetch only that record. |
| `importBatch(fileName, records)` | **admins only** | `{ batch_id, inserted, merged, skipped, mobilities_added }` |
| `submitAlumniForm(form)` | **anyone**, including logged-out visitors | nothing; throws `FormSubmissionError` with a `reason` when the form breaks a rule |

"Admins only" has to be enforced by the database or server, not just the screen. A logged-out visitor or a signed-in non-admin must get nothing back from those methods.

## Records sent to `importBatch`

The import has already mapped columns, cleaned values and resolved duplicates. Each record:

| Field | Type | Meaning |
| --- | --- | --- |
| `action` | `"insert"` \| `"merge"` \| `"skip"` | what NEO chose on the review screen |
| `merge_into` | id or `null` | for `merge`: the existing alumnus |
| `possible_duplicate_of` | id or `null` | for `insert`: an existing alumnus NEO should double-check later |
| `alumni` | object | `full_name_en`, `full_name_ar`, `email`, `phone`, `gender` (`female`/`male`), `home_university_id`, `field_of_study`, `current_job_title`, `current_organization`, `linkedin_url`; any can be `null` |
| `mobilities` | list | `program` (`credit_mobility`, `erasmus_mundus`, `staff_mobility`, `other`), `level` (`bachelor`, `master`, `phd`, `staff` or `null`), `host_country` (ISO code, e.g. `RO`), `host_institution`, `academic_year` (`2024/2025` or `null`), `start_date`, `end_date` (`YYYY-MM-DD` or `null`) |

## The rules `importBatch` must follow

1. **All or nothing.** If any record fails, nothing is saved.
2. Record a batch (file name, row count, who imported it, when) and return its id.
3. **insert:** create the alumnus with `source = import`, `visibility = neo_only` and no consent date. Store `possible_duplicate_of` and the batch id. Store the email in lower case.
4. **merge:** fill only the fields that are empty on the existing alumnus. Never overwrite a value that's already there. A missing `merge_into` is an error.
5. **skip:** count it and do nothing else.
6. **Mobilities** (insert and merge): add each one, unless that alumnus already has a mobility with the same host country, the same host institution (ignoring case and surrounding spaces) and the same academic year. Store country codes in upper case.
7. Count `inserted`, `merged`, `skipped` and `mobilities_added` (only the mobilities actually added).

The two reference implementations follow these rules: SQL in `supabase/migrations/20261115000002_alumni_security_and_functions.sql` (`import_alumni_batch`) and TypeScript in `applyImport` in `src/backend/demoBackend.ts`.

## The rules `submitAlumniForm` must follow

The form sends an `AlumniFormSubmission` (`src/backend/backend.ts`): the alumnus fields listed above plus `current_country`, `story`, `visibility` (`neo_only`, `alumni` or `public`; default `neo_only`), `consent` and a `mobilities` list.

1. Refuse, in this order, with these reasons: no consent → `consent_required`; an email that isn't `x@y.z` → `invalid_email`; no mobility → `mobility_required`; no name in either language → `name_required`; any other value the tables refuse (unknown program, level, gender or visibility, a country that isn't two letters, an unknown university, a blank host institution, an academic year that isn't `2024/2025`, a bad date, an end date before the start date) → `invalid_value`.
2. **Always create a new alumnus. Never change an existing one**, so nobody can edit someone else's record through a public form.
3. Store `source = self`, the consent time, the email in lower case and countries in upper case. Trim text and store empty text as `null`.
4. **Repeated email:** still save, and set `possible_duplicate_of` to the oldest alumnus with that email, for NEO to review.
5. Add every mobility as sent.

The rules live in one place, `src/backend/alumniForm.ts`: `validateAlumniForm` (the form can also call it before sending) and `applyFormSubmission` (the demo version). The SQL version is `submit_alumni_form` plus the table constraints. Both were run on the same 22 good and bad forms against PostgreSQL and agree, with one deliberate difference: the database also reads the text `"yes"` as consent, while the TypeScript check takes only `true`.

## Check your adapter

Importing `demo-data/neo_sample_messy.csv` into the seed data (`supabase/seed.sql` or `src/backend/demo-seed.json`, both the same 203 fake people) with the default choices on the review screen must return:

```
inserted 15, merged 2, skipped 0, mobilities_added 18
```

Both reference implementations return exactly this (see `src/backend/demoBackend.test.ts`). Import the same file a second time and the review screen should show 0 new people.
