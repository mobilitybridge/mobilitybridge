// The rules for a public alumni form submission, in one place. They mirror the SQL function
// public.submit_alumni_form and the table constraints in supabase/migrations, so the demo adapter
// accepts and refuses exactly what the database does, and the form can check before it sends.

import type { AlumniFormSubmission, FormRejection } from './backend';
import type { DemoAlumnus, DemoData, DemoMobility } from './demoBackend';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const COUNTRY = /^[A-Za-z]{2}$/;
const ACADEMIC_YEAR = /^\d{4}\/\d{4}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const PROGRAMS = ['credit_mobility', 'erasmus_mundus', 'staff_mobility', 'other'];
const LEVELS = ['bachelor', 'master', 'phd', 'staff'];
const GENDERS = ['female', 'male'];
const VISIBILITIES = ['neo_only', 'alumni', 'public'];

/** Trimmed text, or null when empty. */
function text(value: string | null | undefined): string | null {
  const trimmed = (value ?? '').trim();
  return trimmed === '' ? null : trimmed;
}

function isDate(value: string): boolean {
  return DATE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
    new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
}

/**
 * The first rule the form breaks, or null when the database would accept it. Checked in the same
 * order as the SQL function: consent, email, mobilities, then the table constraints.
 * Pass the known university ids to also check home_university_id.
 */
export function validateAlumniForm(form: AlumniFormSubmission, universityIds?: ReadonlySet<number>): FormRejection | null {
  if (form.consent !== true) return 'consent_required';
  const email = (form.email ?? '').trim().toLowerCase();
  if (!EMAIL.test(email)) return 'invalid_email';
  if (!Array.isArray(form.mobilities) || form.mobilities.length === 0) return 'mobility_required';
  if (!text(form.full_name_en) && !text(form.full_name_ar)) return 'name_required';

  const country = text(form.current_country);
  if (form.gender && !GENDERS.includes(form.gender)) return 'invalid_value';
  if (form.visibility && !VISIBILITIES.includes(form.visibility)) return 'invalid_value';
  if (country && !COUNTRY.test(country)) return 'invalid_value';
  if (form.home_university_id != null) {
    if (!Number.isInteger(form.home_university_id)) return 'invalid_value';
    if (universityIds && !universityIds.has(form.home_university_id)) return 'invalid_value';
  }

  for (const m of form.mobilities) {
    if (!PROGRAMS.includes(m.program)) return 'invalid_value';
    if (m.level && !LEVELS.includes(m.level)) return 'invalid_value';
    if (!COUNTRY.test(m.host_country ?? '')) return 'invalid_value';
    if (!text(m.host_institution)) return 'invalid_value';
    if (m.academic_year && !ACADEMIC_YEAR.test(m.academic_year)) return 'invalid_value';
    if (m.start_date && !isDate(m.start_date)) return 'invalid_value';
    if (m.end_date && !isDate(m.end_date)) return 'invalid_value';
    if (m.start_date && m.end_date && m.end_date < m.start_date) return 'invalid_value';
  }
  return null;
}

/**
 * Saves a valid submission into demo data the way the SQL function does: always a new record with
 * source "self" and consent stamped now; a repeated email points possible_duplicate_of at the oldest
 * record with that email. Works on copies and returns them.
 */
export function applyFormSubmission(data: DemoData, form: AlumniFormSubmission, now: string, newId: () => string): DemoData {
  const email = form.email.trim().toLowerCase();
  const existing = data.alumni
    .filter((a) => a.email?.toLowerCase() === email)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
  const id = newId();

  const alumnus: DemoAlumnus = {
    id,
    full_name_en: text(form.full_name_en),
    full_name_ar: text(form.full_name_ar),
    email,
    phone: text(form.phone),
    gender: form.gender || null,
    home_university_id: form.home_university_id ?? null,
    field_of_study: text(form.field_of_study),
    current_job_title: text(form.current_job_title),
    current_organization: text(form.current_organization),
    current_country: form.current_country ? form.current_country.toUpperCase() : null,
    linkedin_url: text(form.linkedin_url),
    story: text(form.story),
    consent_given_at: now,
    visibility: form.visibility || 'neo_only',
    source: 'self',
    import_batch_id: null,
    possible_duplicate_of: existing?.id ?? null,
    verified: false,
    created_at: now,
  };
  const mobilities: DemoMobility[] = form.mobilities.map((m) => ({
    alumni_id: id,
    program: m.program,
    level: m.level || null,
    host_country: m.host_country.toUpperCase(),
    host_institution: m.host_institution.trim(),
    academic_year: m.academic_year || null,
    start_date: m.start_date || null,
    end_date: m.end_date || null,
  }));

  return { ...data, alumni: [...data.alumni, alumnus], mobilities: [...data.mobilities, ...mobilities] };
}

/** The rule behind a database error from submit_alumni_form, or null for anything else (network, outage). */
export function rejectionFromDatabase(error: { code?: string; message?: string }): FormRejection | null {
  const message = error.message ?? '';
  if (message.includes('consent is required')) return 'consent_required';
  if (message.includes('a valid email is required')) return 'invalid_email';
  if (message.includes('at least one mobility is required')) return 'mobility_required';
  if (message.includes('alumni_has_a_name')) return 'name_required';
  // check, not-null and foreign-key violations; bad dates, numbers or over-long codes
  if (['23514', '23502', '23503', '22007', '22008', '22P02', '22001'].includes(error.code ?? '')) return 'invalid_value';
  return null;
}
