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
  /** Saves all records in one transaction: all of them or none. */
  importBatch(fileName: string, records: ImportRecord[]): Promise<ImportResult>;
}
