import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { matchUniversity } from '../features/import/normalize';
import seed from './demo-seed.json';

// The institution list lives in two places: the migration (live database) and demo-seed.json
// (demo mode, written by scripts/generate_demo_data.py). They must not drift apart.

const migration = readFileSync(
  join(__dirname, '..', '..', 'supabase', 'migrations', '20261208000005_add_all_institutions.sql'),
  'utf8',
);

/** "(12, 'Name', 'الاسم', ...)" rows of the migration, as [position, name_en, name_ar]. */
const migrationRows = [...migration.matchAll(/^ {2}\((\d+), '((?:[^']|'')*)', '((?:[^']|'')*)'/gm)].map((m) => [
  Number(m[1]),
  m[2].replaceAll("''", "'"),
  m[3].replaceAll("''", "'"),
]);

describe('home institutions', () => {
  it('lists all 56 institutions on the ministry list', () => {
    expect(seed.universities).toHaveLength(56);
  });

  it('has the same institutions, ids and Arabic names in the migration and in demo mode', () => {
    expect(migrationRows).toEqual(seed.universities.map((u) => [u.id, u.name_en, u.name_ar]));
  });

  it('matches every name and alias to its own institution, so no spelling is shadowed by another', () => {
    for (const u of seed.universities) {
      for (const spelling of [u.name_en, u.name_ar, ...u.aliases]) {
        expect(matchUniversity(spelling, seed.universities), `${spelling} → ${u.name_en}`).toBe(u.id);
      }
    }
  });
});
