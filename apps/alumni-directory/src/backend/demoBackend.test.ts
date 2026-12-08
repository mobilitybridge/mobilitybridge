import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildRecords } from '../features/import/buildRecords';
import { guessMapping } from '../features/import/columns';
import { findMatches, toImportPayload, type ImportRecord } from '../features/import/dedupe';
import { parseCsvText } from '../features/import/readSheet';
import seed from './demo-seed.json';
import { applyImport, demoBackend, type DemoData } from './demoBackend';

const data = seed as unknown as DemoData;
let n = 0;
const newId = () => `new-${++n}`;

function demoSheetRecords(): ImportRecord[] {
  const sheet = parseCsvText(readFileSync(new URL('../../demo-data/neo_sample_messy.csv', import.meta.url), 'utf-8'));
  const built = buildRecords(sheet, guessMapping(sheet.headers), data.universities);
  return toImportPayload(findMatches(built.people, data.alumni));
}

describe('applyImport (demo mode)', () => {
  it('gives the same result as the SQL function on the demo sheet', () => {
    const { data: after, result } = applyImport(data, 1, demoSheetRecords(), '2026-11-27T00:00:00Z', newId);
    // public.import_alumni_batch on PostgreSQL returned exactly these numbers for this payload.
    expect(result).toEqual({ batch_id: 1, inserted: 15, merged: 2, skipped: 0, mobilities_added: 18 });
    expect(after.alumni).toHaveLength(data.alumni.length + 15);
    expect(after.mobilities).toHaveLength(data.mobilities.length + 18);
    expect(after.alumni.filter((a) => a.import_batch_id === 1).every((a) => a.visibility === 'neo_only' && a.source === 'import')).toBe(true);
  });

  it('merges by filling empty fields only and skips mobilities it already has', () => {
    const target = data.alumni.find((a) => a.phone === null && data.mobilities.some((m) => m.alumni_id === a.id))!;
    const existingTrip = data.mobilities.find((m) => m.alumni_id === target.id)!;
    const { data: after, result } = applyImport(data, 2, [{
      action: 'merge', merge_into: target.id, possible_duplicate_of: null,
      alumni: { full_name_en: 'SHOULD NOT OVERWRITE', full_name_ar: null, email: null, phone: '0590000000', gender: null,
        home_university_id: null, field_of_study: null, current_job_title: null, current_organization: null, linkedin_url: null },
      mobilities: [
        { ...existingTrip, host_country: existingTrip.host_country.toLowerCase(), host_institution: ` ${existingTrip.host_institution.toUpperCase()} `, program: 'credit_mobility', level: null },
        { program: 'staff_mobility', level: 'staff', host_country: 'it', host_institution: 'Universita di Test', academic_year: '2026/2027', start_date: null, end_date: null },
      ],
    }], '2026-11-27T00:00:00Z', newId);
    const merged = after.alumni.find((a) => a.id === target.id)!;
    expect(merged.full_name_en).toBe(target.full_name_en);
    expect(merged.phone).toBe('0590000000');
    expect(result).toMatchObject({ merged: 1, mobilities_added: 1 });
    expect(after.mobilities.at(-1)).toMatchObject({ alumni_id: target.id, host_country: 'IT' });
  });

  it('changes nothing when one record fails', () => {
    const before = JSON.stringify(data);
    expect(() =>
      applyImport(data, 3, [
        ...demoSheetRecords(),
        { action: 'merge', merge_into: 'missing', possible_duplicate_of: null, alumni: demoSheetRecords()[0].alumni, mobilities: [] },
      ], '2026-11-27T00:00:00Z', newId),
    ).toThrow('merge target missing does not exist');
    expect(JSON.stringify(data)).toBe(before);
  });
});

describe('demoBackend', () => {
  it('signs in with any email and password, and only then counts as admin', async () => {
    expect(await demoBackend.isAdmin()).toBe(false);
    expect(await demoBackend.signIn('', 'x')).toBe(false);
    expect(await demoBackend.signIn('neo@example.com', 'anything')).toBe(true);
    expect(await demoBackend.getUser()).toEqual({ email: 'neo@example.com' });
    expect(await demoBackend.isAdmin()).toBe(true);
    await demoBackend.signOut();
    expect(await demoBackend.isAdmin()).toBe(false);
  });

  it('serves the seed and saves an import in memory', async () => {
    // When signed out, listAlumni returns empty list
    await demoBackend.signOut();
    expect(await demoBackend.listAlumni()).toHaveLength(0);

    // Sign in as admin
    await demoBackend.signIn('admin@example.com', 'secret');
    expect(await demoBackend.listUniversities()).toHaveLength(56);
    expect(await demoBackend.listAlumniForMatching()).toHaveLength(203);

    const alumni = await demoBackend.listAlumni();
    expect(alumni).toHaveLength(203);
    const totalMobilities = alumni.reduce((sum, a) => sum + a.mobilities.length, 0);
    expect(totalMobilities).toBe(242);

    // Verify multi-mobility alumnus
    const multi = alumni.find((a) => a.id === 'c8559664-6429-5506-b6ac-06d50c4584f8');
    expect(multi).toBeDefined();
    expect(multi?.mobilities).toHaveLength(2);
    expect(multi?.home_university?.name_en).toBe('Arab American University');

    const result = await demoBackend.importBatch('neo_sample_messy.csv', demoSheetRecords());
    expect(result).toMatchObject({ inserted: 15, merged: 2 });
    expect(await demoBackend.listAlumniForMatching()).toHaveLength(218);
    const updatedAlumni = await demoBackend.listAlumni();
    expect(updatedAlumni).toHaveLength(218);
  });
});
