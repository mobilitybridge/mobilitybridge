// The only place the app touches a database. Everything else (screens, import logic) talks to
// this interface, so whoever owns the database can swap Supabase for something else by writing
// one more adapter. What each method must do: docs/data-contract.md.

import type { ExistingAlumnus, ImportRecord } from '../features/import/dedupe';
import type { UniversityRef } from '../features/import/normalize';

export interface SessionUser {
  email: string;
}

export interface ImportResult {
  batch_id: number;
  inserted: number;
  merged: number;
  skipped: number;
  mobilities_added: number;
}

export interface MobilityRecord {
  id?: number;
  alumni_id: string;
  program: string;
  level: string | null;
  host_country: string;
  host_institution: string;
  academic_year: string | null;
  start_date: string | null;
  end_date: string | null;
}

export interface AlumnusDirectoryRecord {
  id: string;
  full_name_en: string | null;
  full_name_ar: string | null;
  email: string | null;
  phone: string | null;
  gender: string | null;
  home_university_id: number | null;
  field_of_study: string | null;
  current_job_title: string | null;
  current_organization: string | null;
  current_country: string | null;
  linkedin_url: string | null;
  story: string | null;
  consent_given_at: string | null;
  visibility: 'neo_only' | 'alumni' | 'public';
  source: 'self' | 'import';
  import_batch_id: number | null;
  possible_duplicate_of: string | null;
  verified: boolean;
  created_at: string;
  updated_at?: string;
  mobilities: MobilityRecord[];
  home_university?: UniversityRef | null;
}

/** One exchange as the public alumni form sends it. Field names match the database. */
export interface AlumniFormMobility {
  program: 'credit_mobility' | 'erasmus_mundus' | 'staff_mobility' | 'other';
  level?: 'bachelor' | 'master' | 'phd' | 'staff' | null;
  /** Two-letter ISO code, e.g. "RO". */
  host_country: string;
  host_institution: string;
  /** "2023/2024" */
  academic_year?: string | null;
  /** "YYYY-MM-DD" */
  start_date?: string | null;
  end_date?: string | null;
}

/** What the public alumni form sends. At least one name, a valid email, consent and one mobility are required. */
export interface AlumniFormSubmission {
  full_name_en?: string | null;
  full_name_ar?: string | null;
  email: string;
  phone?: string | null;
  gender?: 'female' | 'male' | null;
  home_university_id?: number | null;
  field_of_study?: string | null;
  current_job_title?: string | null;
  current_organization?: string | null;
  /** Two-letter ISO code of where they live now. */
  current_country?: string | null;
  linkedin_url?: string | null;
  story?: string | null;
  /** Who may see the record. Defaults to NEO staff only. */
  visibility?: 'neo_only' | 'alumni' | 'public';
  consent: boolean;
  mobilities: AlumniFormMobility[];
}

/** Why a form submission was refused, so the form can show the matching message. */
export type FormRejection = 'consent_required' | 'invalid_email' | 'name_required' | 'mobility_required' | 'invalid_value';

export class FormSubmissionError extends Error {
  readonly reason: FormRejection;

  constructor(reason: FormRejection) {
    super(`alumni form rejected: ${reason}`);
    this.name = 'FormSubmissionError';
    this.reason = reason;
  }
}

export interface DataBackend {
  /** 'demo' keeps fake data in the browser and resets on reload. */
  mode: 'supabase' | 'demo';
  getUser(): Promise<SessionUser | null>;
  /** Calls back on every sign-in and sign-out. Returns an unsubscribe function. */
  onUserChange(callback: (user: SessionUser | null) => void): () => void;
  /** false = wrong email or password. */
  signIn(email: string, password: string): Promise<boolean>;
  signOut(): Promise<void>;
  /** Is the signed-in user a NEO admin? */
  isAdmin(): Promise<boolean>;
  listUniversities(): Promise<UniversityRef[]>;
  /** Everyone already in the directory, with just the fields duplicate detection needs. */
  listAlumniForMatching(): Promise<ExistingAlumnus[]>;
  /** Everyone in the directory with complete mobility history and home university details (admins only). */
  listAlumni(): Promise<AlumnusDirectoryRecord[]>;
  /** Returns one alumnus from the admin-only directory. */
  getAlumnus(id: string): Promise<AlumnusDirectoryRecord | null>;
  /** Saves all records in one transaction: all of them or none. */
  importBatch(fileName: string, records: ImportRecord[]): Promise<ImportResult>;
  /**
   * Saves a public form submission as a new record. Anyone may call it, signed in or not. It never
   * changes an existing record: a repeated email is saved again and flagged as a possible duplicate
   * for NEO to review. Throws FormSubmissionError when the form breaks a rule.
   */
  submitAlumniForm(form: AlumniFormSubmission): Promise<void>;
}
