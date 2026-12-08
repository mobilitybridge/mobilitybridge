import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ExistingAlumnus } from '../features/import/dedupe';
import type { UniversityRef } from '../features/import/normalize';
import { rejectionFromDatabase, validateAlumniForm } from './alumniForm';
import { FormSubmissionError, type AlumnusDirectoryRecord, type DataBackend, type ImportResult, type MobilityRecord } from './backend';

interface SupabaseAlumnusRow {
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
  updated_at: string;
  mobilities: MobilityRecord[];
  universities: UniversityRef | null;
}

let client: SupabaseClient | null = null;

/** Created on first use, so demo mode never needs Supabase settings. */
function db(): SupabaseClient {
  if (client) return client;
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copy .env.example to .env, or set VITE_DATA_MODE=demo.');
  }
  client = createClient(url, key);
  return client;
}

const DIRECTORY_SELECT = '*, mobilities(*), universities(id, name_en, name_ar, aliases)';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toDirectoryRecord({ universities, ...alumnus }: SupabaseAlumnusRow): AlumnusDirectoryRecord {
  return { ...alumnus, home_university: universities };
}

export const supabaseBackend: DataBackend = {
  mode: 'supabase',

  async getUser() {
    const { data } = await db().auth.getSession();
    return data.session ? { email: data.session.user.email ?? '' } : null;
  },

  onUserChange(callback) {
    const { data } = db().auth.onAuthStateChange((_event, session) =>
      callback(session ? { email: session.user.email ?? '' } : null),
    );
    return () => data.subscription.unsubscribe();
  },

  async signIn(email, password) {
    const { error } = await db().auth.signInWithPassword({ email, password });
    return !error;
  },

  async signOut() {
    await db().auth.signOut();
  },

  async isAdmin() {
    const { data } = await db().rpc('is_admin');
    return data === true;
  },

  async listUniversities() {
    const { data, error } = await db().from('universities').select('id, name_en, name_ar, aliases').order('name_en');
    if (error) throw error;
    return data;
  },

  async listAlumniForMatching() {
    // Supabase returns at most 1000 rows per request, so read in pages.
    const pageSize = 1000;
    const all: ExistingAlumnus[] = [];
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await db()
        .from('alumni')
        .select('id, full_name_en, full_name_ar, email, home_university_id')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(from, from + pageSize - 1);
      if (error) throw error;
      all.push(...data);
      if (data.length < pageSize) return all;
    }
  },

  async listAlumni(): Promise<AlumnusDirectoryRecord[]> {
    const admin = await this.isAdmin();
    if (!admin) return [];

    const pageSize = 1000;
    const all: AlumnusDirectoryRecord[] = [];
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await db()
        .from('alumni')
        .select(DIRECTORY_SELECT)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(from, from + pageSize - 1);
      if (error) throw error;
      all.push(...(data as unknown as SupabaseAlumnusRow[]).map(toDirectoryRecord));
      if (data.length < pageSize) return all;
    }
  },

  async getAlumnus(id: string): Promise<AlumnusDirectoryRecord | null> {
    // Fetches only this person; an id that isn't a uuid can't exist, so it isn't sent at all.
    if (!UUID.test(id) || !(await this.isAdmin())) return null;
    const { data, error } = await db().from('alumni').select(DIRECTORY_SELECT).eq('id', id).maybeSingle();
    if (error) throw error;
    return data ? toDirectoryRecord(data as unknown as SupabaseAlumnusRow) : null;
  },

  async importBatch(fileName, records) {
    const { data, error } = await db().rpc('import_alumni_batch', { p_file_name: fileName, p_records: records });
    if (error) throw error;
    return data as ImportResult;
  },

  async submitAlumniForm(form) {
    // Checked here first so the form gets a clear reason without a round trip; the database
    // enforces the same rules again, and its refusals map to the same reasons.
    const rejection = validateAlumniForm(form);
    if (rejection) throw new FormSubmissionError(rejection);
    const { error } = await db().rpc('submit_alumni_form', { p: form });
    if (error) {
      const reason = rejectionFromDatabase(error);
      throw reason ? new FormSubmissionError(reason) : error;
    }
  },
};
