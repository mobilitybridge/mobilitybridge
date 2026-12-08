// Demo mode: the whole directory lives in this browser tab, loaded from the same fake people as
// supabase/seed.sql. Nothing leaves the browser and a reload starts fresh, so every demo begins
// from the same state, with or without Wi-Fi. importBatch follows the same rules as the SQL
// function public.import_alumni_batch (see docs/data-contract.md): on the demo sheet both give
// 15 inserted, 2 merged, 18 mobilities added (checked against PostgreSQL; pinned in demoBackend.test.ts).

import type { ImportRecord } from '../features/import/dedupe';
import type { UniversityRef } from '../features/import/normalize';
import type { AlumniFormInput, AlumniProfile, DataBackend, ImportResult, SessionUser } from './backend';

export interface DemoAlumnus {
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
}

export interface DemoMobility {
  alumni_id: string;
  program: 'credit_mobility' | 'erasmus_mundus' | 'staff_mobility' | 'other';
  level: 'bachelor' | 'master' | 'phd' | 'staff' | null;
  host_country: string;
  host_institution: string;
  academic_year: string | null;
  start_date: string | null;
  end_date: string | null;
}

export interface DemoData {
  universities: (UniversityRef & { city: string | null })[];
  alumni: DemoAlumnus[];
  mobilities: DemoMobility[];
}

const MERGE_FIELDS = [
  'full_name_en', 'full_name_ar', 'email', 'phone', 'gender', 'home_university_id', 'field_of_study',
  'current_job_title', 'current_organization', 'linkedin_url',
] as const;

const blank = (value: unknown) => (value === '' || value === undefined ? null : value);

/** The import rules, on plain data. Works on copies and returns them, so a failure changes nothing. */
export function applyImport(
  data: DemoData,
  batchId: number,
  records: ImportRecord[],
  now: string,
  newId: () => string,
): { data: DemoData; result: ImportResult } {
  const alumni = data.alumni.map((a) => ({ ...a }));
  const mobilities = [...data.mobilities];
  const result: ImportResult = { batch_id: batchId, inserted: 0, merged: 0, skipped: 0, mobilities_added: 0 };

  for (const record of records) {
    const incoming = record.alumni;
    let id: string;

    if (record.action === 'skip') {
      result.skipped++;
      continue;
    } else if (record.action === 'merge') {
      const target = alumni.find((a) => a.id === record.merge_into);
      if (!target) throw new Error(`merge target ${record.merge_into} does not exist`);
      for (const field of MERGE_FIELDS) {
        let value = blank(incoming[field]);
        if (field === 'email' && typeof value === 'string') value = value.toLowerCase();
        if (target[field] === null && value !== null) (target as unknown as Record<string, unknown>)[field] = value;
      }
      id = target.id;
      result.merged++;
    } else if (record.action === 'insert') {
      id = newId();
      alumni.push({
        id,
        full_name_en: blank(incoming.full_name_en) as string | null,
        full_name_ar: blank(incoming.full_name_ar) as string | null,
        email: (blank(incoming.email) as string | null)?.toLowerCase() ?? null,
        phone: blank(incoming.phone) as string | null,
        gender: blank(incoming.gender) as string | null,
        home_university_id: incoming.home_university_id,
        field_of_study: blank(incoming.field_of_study) as string | null,
        current_job_title: blank(incoming.current_job_title) as string | null,
        current_organization: blank(incoming.current_organization) as string | null,
        current_country: null,
        linkedin_url: blank(incoming.linkedin_url) as string | null,
        story: null,
        consent_given_at: null,
        visibility: 'neo_only',
        source: 'import',
        import_batch_id: batchId,
        possible_duplicate_of: record.possible_duplicate_of,
        verified: false,
        created_at: now,
      });
      result.inserted++;
    } else {
      throw new Error(`unknown action ${String(record.action)}`);
    }

    for (const m of record.mobilities) {
      const country = m.host_country.toUpperCase();
      const institution = m.host_institution.trim();
      const exists = mobilities.some(
        (x) =>
          x.alumni_id === id &&
          x.host_country === country &&
          x.host_institution.toLowerCase() === institution.toLowerCase() &&
          (x.academic_year ?? '') === (m.academic_year ?? ''),
      );
      if (exists) continue;
      mobilities.push({
        alumni_id: id,
        program: m.program || 'other',
        level: m.level,
        host_country: country,
        host_institution: institution,
        academic_year: m.academic_year,
        start_date: m.start_date,
        end_date: m.end_date,
      });
      result.mobilities_added++;
    }
  }
  return { data: { ...data, alumni, mobilities }, result };
}

const SESSION_KEY = 'alumni-directory.demo-user';
let store: DemoData | null = null;
let currentUser: SessionUser | null | undefined;
let batchCounter = 0;
const listeners = new Set<(user: SessionUser | null) => void>();

async function load(): Promise<DemoData> {
  if (!store) {
    const seed = (await import('./demo-seed.json')).default as unknown as DemoData;
    store = structuredClone(seed);
  }
  return store;
}

function readUser(): SessionUser | null {
  if (currentUser !== undefined) return currentUser;
  try {
    const email = sessionStorage.getItem(SESSION_KEY);
    currentUser = email ? { email } : null;
  } catch {
    currentUser = null;
  }
  return currentUser;
}

function writeUser(user: SessionUser | null) {
  currentUser = user;
  try {
    if (user) sessionStorage.setItem(SESSION_KEY, user.email);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage blocked: the sign-in lasts until the next reload.
  }
  listeners.forEach((listener) => listener(user));
}

export const demoBackend: DataBackend = {
  mode: 'demo',

  async getUser() {
    return readUser();
  },

  onUserChange(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
  },

  /** Any email with any non-empty password: this mode holds only fake data. */
  async signIn(email, password) {
    if (!email.trim() || !password) return false;
    writeUser({ email: email.trim() });
    return true;
  },

  async signOut() {
    writeUser(null);
  },

  async isAdmin() {
    return readUser() !== null;
  },

  async listUniversities() {
    const data = await load();
    return [...data.universities].sort((a, b) => a.name_en.localeCompare(b.name_en));
  },

  async submitAlumniForm(input: AlumniFormInput) {
    const data = await load();
    const duplicate = data.alumni.find((alumnus) => alumnus.email?.toLowerCase() === input.email.trim().toLowerCase());
    const id = crypto.randomUUID();
    data.alumni.push({
      id, full_name_ar: input.full_name_ar.trim() || null, full_name_en: input.full_name_en.trim() || null,
      email: input.email.trim().toLowerCase(), phone: input.phone.trim() || null, gender: input.gender || null,
      home_university_id: input.home_university_id, field_of_study: input.field_of_study.trim() || null,
      current_job_title: input.current_job_title.trim() || null, current_organization: input.current_organization.trim() || null,
      current_country: input.current_country || null, linkedin_url: input.linkedin_url.trim() || null,
      story: input.story.trim() || null, consent_given_at: new Date().toISOString(), visibility: input.visibility,
      source: 'self', import_batch_id: null, possible_duplicate_of: duplicate?.id ?? null, verified: false,
      created_at: new Date().toISOString(),
    });
    for (const mobility of input.mobilities) {
      data.mobilities.push({
        alumni_id: id, program: mobility.program, level: mobility.level || null,
        host_country: mobility.host_country.toUpperCase(), host_institution: mobility.host_institution.trim(),
        academic_year: mobility.academic_year || null, start_date: mobility.start_date || null,
        end_date: mobility.end_date || null,
      });
    }
  },

  async getAlumnus(id): Promise<AlumniProfile | null> {
    const data = await load();
    const alumnus = data.alumni.find((entry) => entry.id === id);
    if (!alumnus) return null;
    const university = data.universities.find((entry) => entry.id === alumnus.home_university_id);
    return {
      ...alumnus,
      university_name_en: university?.name_en ?? null,
      university_name_ar: university?.name_ar ?? null,
      mobilities: data.mobilities.filter((mobility) => mobility.alumni_id === id).map(({ alumni_id: _id, ...mobility }) => mobility),
    };
  },

  async listAlumniForMatching() {
    const data = await load();
    return data.alumni.map(({ id, full_name_en, full_name_ar, email, home_university_id }) => ({
      id, full_name_en, full_name_ar, email, home_university_id,
    }));
  },

  async importBatch(_fileName, records) {
    const data = await load();
    batchCounter++;
    const { data: next, result } = applyImport(data, batchCounter, records, new Date().toISOString(), () => crypto.randomUUID());
    store = next;
    return result;
  },
};
