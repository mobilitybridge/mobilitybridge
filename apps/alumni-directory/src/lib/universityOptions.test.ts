import { describe, expect, it } from 'vitest';
import { universityOptions } from './universityOptions';

const universities = [
  { id: 1, name_en: 'Birzeit University', name_ar: 'جامعة بيرزيت' },
  { id: 2, name_en: 'Al-Aqsa University', name_ar: 'جامعة الأقصى' },
  { id: 3, name_en: 'Modern University College', name_ar: 'الكلية العصرية الجامعية' },
  { id: 4, name_en: 'Caritas Hospital Nursing College', name_ar: null },
];

describe('universityOptions', () => {
  it('sorts by the English name in English', () => {
    expect(universityOptions(universities, 'en').map((o) => o.label)).toEqual([
      'Al-Aqsa University', 'Birzeit University', 'Caritas Hospital Nursing College', 'Modern University College',
    ]);
  });

  it('shows and sorts by the Arabic name in Arabic, falling back to English when there is none', () => {
    const options = universityOptions(universities, 'ar');
    // Arabic order puts Arabic letters first, so a name with no Arabic version comes last.
    expect(options.map((o) => o.label)).toEqual([
      'الكلية العصرية الجامعية', 'جامعة الأقصى', 'جامعة بيرزيت', 'Caritas Hospital Nursing College',
    ]);
  });
});
