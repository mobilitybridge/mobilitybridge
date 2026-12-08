import { FormSubmissionError, type AlumniFormMobility, type AlumniFormSubmission } from '../../backend';

/** One exchange as the form holds it while someone is typing: every field is a string. */
export type AlumniMobilityInput = Omit<AlumniFormMobility, 'level' | 'academic_year' | 'start_date' | 'end_date'> & {
  level: NonNullable<AlumniFormMobility['level']> | '';
  academic_year: string;
  start_date: string;
  end_date: string;
};

type TextField = 'full_name_ar' | 'full_name_en' | 'phone' | 'field_of_study' | 'current_job_title' | 'current_organization' | 'current_country' | 'linkedin_url' | 'story';

/** The whole form while someone is typing. */
export type AlumniFormInput = Omit<AlumniFormSubmission, TextField | 'gender' | 'mobilities'> & Record<TextField, string> & {
  gender: 'female' | 'male' | '';
  mobilities: AlumniMobilityInput[];
};

export const emptyMobility = (): AlumniMobilityInput => ({
  program: 'credit_mobility', level: '', host_country: '', host_institution: '', academic_year: '', start_date: '', end_date: '',
});

/** A blank form. Consent starts unticked: it only counts when the person ticks it themselves. */
export const emptyForm = (): AlumniFormInput => ({
  full_name_ar: '', full_name_en: '', email: '', phone: '', gender: '', home_university_id: null, field_of_study: '',
  current_job_title: '', current_organization: '', current_country: '', linkedin_url: '', story: '', consent: false,
  visibility: 'neo_only', mobilities: [emptyMobility()],
});

const textOrNull = (value: string) => value.trim() || null;

/** What gets sent: text trimmed, and anything left empty sent as null. */
export function toSubmission(form: AlumniFormInput): AlumniFormSubmission {
  return {
    ...form,
    email: form.email.trim(),
    full_name_ar: textOrNull(form.full_name_ar),
    full_name_en: textOrNull(form.full_name_en),
    phone: textOrNull(form.phone),
    gender: form.gender || null,
    field_of_study: textOrNull(form.field_of_study),
    current_job_title: textOrNull(form.current_job_title),
    current_organization: textOrNull(form.current_organization),
    current_country: form.current_country || null,
    linkedin_url: textOrNull(form.linkedin_url),
    story: textOrNull(form.story),
    mobilities: form.mobilities.map((mobility) => ({
      ...mobility,
      host_institution: mobility.host_institution.trim(),
      level: mobility.level || null,
      academic_year: mobility.academic_year.trim() || null,
      start_date: mobility.start_date || null,
      end_date: mobility.end_date || null,
    })),
  };
}

/** The message for a failed submission: the broken rule when the form was refused, else a connection problem. */
export function submitErrorKey(error: unknown): string {
  return error instanceof FormSubmissionError ? `alumniForm.errors.${error.reason}` : 'alumniForm.submitError';
}
