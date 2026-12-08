import { describe, expect, it } from 'vitest';
import { FormSubmissionError, validateAlumniForm, type FormRejection } from '../../backend';
import ar from '../../locales/ar.json';
import en from '../../locales/en.json';
import { emptyForm, emptyMobility, submitErrorKey, toSubmission, type AlumniFormInput } from './formSubmission';

function filled(): AlumniFormInput {
  return {
    ...emptyForm(),
    full_name_ar: '  سارة عودة ',
    email: ' sara@example.org ',
    phone: '   ',
    gender: 'female',
    home_university_id: 3,
    current_country: 'PS',
    linkedin_url: ' https://www.linkedin.com/in/sara ',
    consent: true,
    mobilities: [
      { ...emptyMobility(), level: 'bachelor', host_country: 'RO', host_institution: ' Dunărea de Jos University ', academic_year: ' 2025/2026 ' },
      { ...emptyMobility(), program: 'erasmus_mundus', host_country: 'DE', host_institution: 'TU Berlin' },
    ],
  };
}

describe('emptyForm', () => {
  it('starts with consent unticked and visibility for NEO staff only', () => {
    expect(emptyForm().consent).toBe(false);
    expect(emptyForm().visibility).toBe('neo_only');
    expect(emptyForm().mobilities).toHaveLength(1);
  });

  it('a blank form is refused for missing consent, so nobody is saved by accident', () => {
    expect(validateAlumniForm(toSubmission(emptyForm()))).toBe('consent_required');
  });
});

describe('toSubmission', () => {
  it('trims text and sends anything left empty as null', () => {
    const sent = toSubmission(filled());
    expect(sent).toMatchObject({
      full_name_ar: 'سارة عودة', full_name_en: null, email: 'sara@example.org', phone: null,
      gender: 'female', field_of_study: null, story: null, linkedin_url: 'https://www.linkedin.com/in/sara',
    });
    expect(sent.mobilities[0]).toMatchObject({ level: 'bachelor', host_institution: 'Dunărea de Jos University', academic_year: '2025/2026', start_date: null, end_date: null });
    expect(sent.mobilities[1]).toMatchObject({ program: 'erasmus_mundus', level: null, academic_year: null });
  });

  it('a filled form passes every database rule', () => {
    expect(validateAlumniForm(toSubmission(filled()))).toBeNull();
  });

  it('a host university of only spaces is refused, not saved blank', () => {
    const form = filled();
    form.mobilities[0].host_institution = '   ';
    expect(validateAlumniForm(toSubmission(form))).toBe('invalid_value');
  });
});

describe('submitErrorKey', () => {
  const reasons: FormRejection[] = ['consent_required', 'invalid_email', 'name_required', 'mobility_required', 'invalid_value'];

  it('shows the broken rule when the form was refused, and a connection message otherwise', () => {
    expect(submitErrorKey(new FormSubmissionError('invalid_email'))).toBe('alumniForm.errors.invalid_email');
    expect(submitErrorKey(new TypeError('Failed to fetch'))).toBe('alumniForm.submitError');
  });

  it('has an Arabic and an English message for every reason', () => {
    for (const reason of reasons) {
      expect(ar.alumniForm.errors[reason], `ar ${reason}`).toBeTruthy();
      expect(en.alumniForm.errors[reason], `en ${reason}`).toBeTruthy();
    }
  });
});
