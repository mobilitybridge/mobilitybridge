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
  /** Saves all records in one transaction: all of them or none. */
  importBatch(fileName: string, records: ImportRecord[]): Promise<ImportResult>;
}
