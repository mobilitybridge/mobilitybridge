import { describe, expect, it } from 'vitest';
import { guessMapping, TARGET_FIELDS, TEMPLATE_HEADERS } from './columns';
import { findMatches, sortForReview } from './dedupe';
import { readXlsx } from './readSheet';
import { buildTemplate } from './template';

describe('the blank template', () => {
  it.each(['ar', 'en'] as const)('maps every %s header straight back to its field', (language) => {
    const headers = TARGET_FIELDS.map((f) => TEMPLATE_HEADERS[language][f]);
    const mapping = guessMapping(headers);
    TARGET_FIELDS.forEach((field, index) => expect(mapping[field], field).toBe(index));
  });

  it('builds an .xlsx whose first sheet has the template headers', async () => {
    const blob = await buildTemplate('ar', 'اقرأني');
    const sheet = await readXlsx(await blob.arrayBuffer());
    expect(sheet.headers).toEqual(TARGET_FIELDS.map((f) => TEMPLATE_HEADERS.ar[f]));
    expect(sheet.rows).toEqual([]);
  });
});

describe('sortForReview', () => {
  it('puts possible duplicates first, then same-email matches, then new people, keeping sheet order', () => {
    const person = (email: string | null, name: string, uni: number | null) => ({
      rows: [], mobilities: [],
      alumni: { full_name_en: name, full_name_ar: null, email, phone: null, gender: null, home_university_id: uni,
        field_of_study: null, current_job_title: null, current_organization: null, linkedin_url: null },
    });
    const existing = [
      { id: 'a', full_name_en: 'Sara Odeh', full_name_ar: null, email: 'sara@example.com', home_university_id: 1 },
      { id: 'b', full_name_en: 'Rami Issa', full_name_ar: null, email: null, home_university_id: 2 },
    ];
    const sorted = sortForReview(findMatches([
      person(null, 'New One', 1),
      person('sara@example.com', 'Sara O.', 1),
      person(null, 'Rami Isa', 2),
      person(null, 'New Two', 1),
    ], existing));
    expect(sorted.map((d) => d.person.alumni.full_name_en)).toEqual(['Rami Isa', 'Sara O.', 'New One', 'New Two']);
  });
});
