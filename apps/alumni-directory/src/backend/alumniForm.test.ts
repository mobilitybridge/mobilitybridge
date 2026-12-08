import { describe, expect, it } from 'vitest';
import { applyFormSubmission, rejectionFromDatabase, validateAlumniForm } from './alumniForm';
import { FormSubmissionError, type AlumniFormSubmission } from './backend';
import seed from './demo-seed.json';
import { demoBackend, type DemoData } from './demoBackend';

const data = seed as unknown as DemoData;
const universityIds = new Set(data.universities.map((u) => u.id));
const NOW = '2026-12-08T10:00:00.000Z';

function form(overrides: Partial<AlumniFormSubmission> = {}): AlumniFormSubmission {
  return {
    full_name_ar: '  ليان ناصر ',
    full_name_en: 'Layan Nasser',
    email: '  Layan.Nasser@Example.com ',
    gender: 'female',
    home_university_id: data.universities[0].id,
    field_of_study: 'Computer Science',
    current_country: 'ps',
    consent: true,
    mobilities: [
      { program: 'credit_mobility', level: 'bachelor', host_country: 'ro', host_institution: ' Dunărea de Jos University of Galați ', academic_year: '2025/2026', start_date: '2025-10-01', end_date: '2026-02-15' },
      { program: 'erasmus_mundus', level: 'master', host_country: 'DE', host_institution: 'TU Berlin', academic_year: '', start_date: '', end_date: '' },
    ],
    ...overrides,
  };
}

describe('validateAlumniForm', () => {
  it('accepts a complete form', () => {
    expect(validateAlumniForm(form(), universityIds)).toBeNull();
  });

  it('refuses in the same order as the SQL function', () => {
    expect(validateAlumniForm(form({ consent: false, email: 'nope' }))).toBe('consent_required');
    expect(validateAlumniForm(form({ email: 'not-an-email' }))).toBe('invalid_email');
    expect(validateAlumniForm(form({ email: 'a b@c.d' }))).toBe('invalid_email');
    expect(validateAlumniForm(form({ mobilities: [] }))).toBe('mobility_required');
    expect(validateAlumniForm(form({ full_name_ar: ' ', full_name_en: null }))).toBe('name_required');
  });

  it('accepts one name in either language', () => {
    expect(validateAlumniForm(form({ full_name_en: null }))).toBeNull();
    expect(validateAlumniForm(form({ full_name_ar: '' }))).toBeNull();
  });

  it('refuses values the database constraints would refuse', () => {
    const mobility = form().mobilities[0];
    const bad: Partial<AlumniFormSubmission>[] = [
      { current_country: 'PSE' },
      { gender: 'other' as AlumniFormSubmission['gender'] },
      { visibility: 'everyone' as AlumniFormSubmission['visibility'] },
      { home_university_id: 99999 },
      { home_university_id: 1.5 },
      { mobilities: [{ ...mobility, program: 'ka107' as never }] },
      { mobilities: [{ ...mobility, level: 'diploma' as never }] },
      { mobilities: [{ ...mobility, host_country: 'Romania' }] },
      { mobilities: [{ ...mobility, host_institution: '  ' }] },
      { mobilities: [{ ...mobility, academic_year: '2025-26' }] },
      { mobilities: [{ ...mobility, start_date: '2025-02-30' }] },
      { mobilities: [{ ...mobility, start_date: '2026-03-01', end_date: '2026-02-01' }] },
    ];
    for (const overrides of bad) expect(validateAlumniForm(form(overrides), universityIds), JSON.stringify(overrides)).toBe('invalid_value');
  });
});

describe('applyFormSubmission', () => {
  it('saves a new self-submitted record the way the SQL function does', () => {
    const after = applyFormSubmission(data, form(), NOW, () => 'new-1');
    expect(after.alumni).toHaveLength(data.alumni.length + 1);
    expect(after.alumni.at(-1)).toMatchObject({
      id: 'new-1',
      full_name_ar: 'ليان ناصر',
      email: 'layan.nasser@example.com',
      current_country: 'PS',
      source: 'self',
      visibility: 'neo_only',
      consent_given_at: NOW,
      verified: false,
      possible_duplicate_of: null,
    });
    expect(after.mobilities.slice(-2)).toEqual([
      { alumni_id: 'new-1', program: 'credit_mobility', level: 'bachelor', host_country: 'RO', host_institution: 'Dunărea de Jos University of Galați', academic_year: '2025/2026', start_date: '2025-10-01', end_date: '2026-02-15' },
      { alumni_id: 'new-1', program: 'erasmus_mundus', level: 'master', host_country: 'DE', host_institution: 'TU Berlin', academic_year: null, start_date: null, end_date: null },
    ]);
    expect(data.alumni).toHaveLength(203);
  });

  it('never overwrites a record: a repeated email is saved again and flagged for NEO', () => {
    const existing = data.alumni.find((a) => a.email)!;
    const before = structuredClone(existing);
    const after = applyFormSubmission(data, form({ email: existing.email!.toUpperCase(), full_name_en: 'Someone Else' }), NOW, () => 'new-2');
    expect(after.alumni.find((a) => a.id === existing.id)).toEqual(before);
    expect(after.alumni.at(-1)?.possible_duplicate_of).toBe(existing.id);
  });
});

describe('rejectionFromDatabase', () => {
  it('maps the database refusals to the same reasons', () => {
    expect(rejectionFromDatabase({ code: '22023', message: 'consent is required' })).toBe('consent_required');
    expect(rejectionFromDatabase({ code: '22023', message: 'a valid email is required' })).toBe('invalid_email');
    expect(rejectionFromDatabase({ code: '22023', message: 'at least one mobility is required' })).toBe('mobility_required');
    expect(rejectionFromDatabase({ code: '23514', message: 'new row for relation "alumni" violates check constraint "alumni_has_a_name"' })).toBe('name_required');
    expect(rejectionFromDatabase({ code: '23514', message: 'violates check constraint "mobilities_program_check"' })).toBe('invalid_value');
    expect(rejectionFromDatabase({ code: '23503', message: 'violates foreign key constraint' })).toBe('invalid_value');
  });

  it('leaves outages and network errors alone', () => {
    expect(rejectionFromDatabase({ message: 'Failed to fetch' })).toBeNull();
    expect(rejectionFromDatabase({ code: '57014', message: 'canceling statement due to statement timeout' })).toBeNull();
  });
});

describe('demoBackend.submitAlumniForm', () => {
  it('works without signing in, and the new record shows up in the directory', async () => {
    await demoBackend.signOut();
    await demoBackend.submitAlumniForm(form());
    await demoBackend.signIn('neo@example.com', 'x');
    const alumni = await demoBackend.listAlumni();
    expect(alumni).toHaveLength(204);
    const added = alumni.find((a) => a.email === 'layan.nasser@example.com');
    expect(added?.source).toBe('self');
    expect(added?.mobilities).toHaveLength(2);
    expect(added?.home_university?.id).toBe(data.universities[0].id);
  });

  it('refuses a broken form with a reason and saves nothing', async () => {
    const before = (await demoBackend.listAlumniForMatching()).length;
    await expect(demoBackend.submitAlumniForm(form({ consent: false }))).rejects.toEqual(new FormSubmissionError('consent_required'));
    await expect(demoBackend.submitAlumniForm(form({ home_university_id: 99999 }))).rejects.toMatchObject({ reason: 'invalid_value' });
    expect(await demoBackend.listAlumniForMatching()).toHaveLength(before);
  });
});
