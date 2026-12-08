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

export interface AlumniMobilityInput {
  program: 'credit_mobility' | 'erasmus_mundus' | 'staff_mobility' | 'other';
  level: 'bachelor' | 'master' | 'phd' | 'staff' | '';
  host_country: string;
  host_institution: string;
  academic_year: string;
  start_date: string;
  end_date: string;
}

export interface AlumniFormInput {
  full_name_ar: string;
  full_name_en: string;
  email: string;
  phone: string;
  gender: 'female' | 'male' | '';
  home_university_id: number | null;
  field_of_study: string;
  current_job_title: string;
  current_organization: string;
  current_country: string;
  linkedin_url: string;
  story: string;
  consent: boolean;
  visibility: 'neo_only' | 'alumni' | 'public';
  mobilities: AlumniMobilityInput[];
}

export interface AlumniProfile {
  id: string;
  full_name_ar: string | null;
  full_name_en: string | null;
  email: string | null;
  phone: string | null;
  gender: string | null;
  home_university_id: number | null;
  university_name_en: string | null;
  university_name_ar: string | null;
  field_of_study: string | null;
  current_job_title: string | null;
  current_organization: string | null;
  current_country: string | null;
  linkedin_url: string | null;
  story: string | null;
  visibility: 'neo_only' | 'alumni' | 'public';
  mobilities: Array<Omit<AlumniMobilityInput, 'level' | 'academic_year' | 'start_date' | 'end_date'> & {
    level: AlumniMobilityInput['level'] | null;
    academic_year: string | null;
    start_date: string | null;
    end_date: string | null;
  }>;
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
  submitAlumniForm(input: AlumniFormInput): Promise<void>;
  getAlumnus(id: string): Promise<AlumniProfile | null>;
  /** Everyone already in the directory, with just the fields duplicate detection needs. */
  listAlumniForMatching(): Promise<ExistingAlumnus[]>;
  /** Saves all records in one transaction: all of them or none. */
  importBatch(fileName: string, records: ImportRecord[]): Promise<ImportResult>;
}
