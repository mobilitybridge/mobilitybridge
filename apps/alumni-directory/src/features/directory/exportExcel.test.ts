import { describe, expect, it } from 'vitest';
import type { AlumnusDirectoryRecord } from '../../backend/backend';
import { readXlsx } from '../import/readSheet';
import {
  buildDirectoryExcel,
  EXPORT_COLUMNS,
  generateExportFilename,
  prepareExportRows,
} from './exportExcel';
import { INITIAL_FILTERS } from './types';

const mockAlumniForExport: AlumnusDirectoryRecord[] = [
  {
    id: 'exp-1',
    full_name_en: 'Layan Dawood',
    full_name_ar: 'ليان داود',
    email: 'layan@example.com',
    phone: '0599000000',
    gender: 'female',
    home_university_id: 5,
    field_of_study: 'Business Administration',
    current_job_title: 'Lawyer',
    current_organization: 'Legal Corp',
    current_country: 'PS',
    linkedin_url: 'https://linkedin.com/in/layan',
    story: null,
    consent_given_at: '2026-04-23T00:00:00Z',
    visibility: 'neo_only',
    source: 'import',
    import_batch_id: null,
    possible_duplicate_of: null,
    verified: true,
    created_at: '2026-04-23T00:00:00Z',
    mobilities: [
      {
        alumni_id: 'exp-1',
        program: 'credit_mobility',
        level: 'master',
        host_country: 'ES',
        host_institution: 'University of Barcelona',
        academic_year: '2019/2020',
        start_date: '2020-02-19',
        end_date: '2020-06-18',
      },
      {
        alumni_id: 'exp-1',
        program: 'erasmus_mundus',
        level: 'master',
        host_country: 'DE',
        host_institution: 'University of Göttingen',
        academic_year: '2024/2025',
        start_date: '2024-09-01',
        end_date: '2026-07-15',
      },
    ],
    home_university: {
      id: 5,
      name_en: 'Al-Quds University',
      name_ar: 'جامعة القدس',
      aliases: [],
    },
  },
  {
    id: 'exp-2',
    full_name_en: 'Salma Mansour',
    full_name_ar: 'سلمى منصور',
    email: 'salma@example.com',
    phone: null,
    gender: 'female',
    home_university_id: 2,
    field_of_study: 'Law',
    current_job_title: null,
    current_organization: null,
    current_country: null,
    linkedin_url: null,
    story: null,
    consent_given_at: null,
    visibility: 'alumni',
    source: 'self',
    import_batch_id: null,
    possible_duplicate_of: null,
    verified: false,
    created_at: '2026-05-01T00:00:00Z',
    mobilities: [],
    home_university: {
      id: 2,
      name_en: 'Birzeit University',
      name_ar: 'جامعة بيرزيت',
      aliases: [],
    },
  },
];

describe('prepareExportRows', () => {
  it('expands multi-mobility alumni and preserves zero-mobility alumni when no mobility filters are active', () => {
    const rows = prepareExportRows(mockAlumniForExport, INITIAL_FILTERS, 'en');
    // exp-1 has 2 mobilities -> 2 rows
    // exp-2 has 0 mobilities -> 1 row
    // Total = 3 rows
    expect(rows).toHaveLength(3);

    // Row 1: Layan first mobility (ES)
    expect(rows[0].full_name_en).toBe('Layan Dawood');
    expect(rows[0].host_country_code).toBe('ES');
    expect(rows[0].mobility_index).toBe('1 / 2');
    expect(rows[0].home_university).toBe('Al-Quds University');

    // Row 2: Layan second mobility (DE)
    expect(rows[1].full_name_en).toBe('Layan Dawood');
    expect(rows[1].host_country_code).toBe('DE');
    expect(rows[1].mobility_index).toBe('2 / 2');

    // Row 3: Salma (0 mobilities)
    expect(rows[2].full_name_en).toBe('Salma Mansour');
    expect(rows[2].mobility_index).toBe('None');
    expect(rows[2].host_country_code).toBe('');
    expect(rows[2].home_university).toBe('Birzeit University');
  });

  it('filters exported mobility records when mobility filters are active', () => {
    // When filtering by hostCountry: 'DE', only Layan's DE mobility record should be exported
    const filters = { ...INITIAL_FILTERS, hostCountry: 'DE' };
    const rows = prepareExportRows(mockAlumniForExport, filters, 'en');

    expect(rows).toHaveLength(1);
    expect(rows[0].full_name_en).toBe('Layan Dawood');
    expect(rows[0].host_country_code).toBe('DE');
    expect(rows[0].mobility_index).toBe('1 / 1');
  });

  it('localizes headers and values into Arabic correctly', () => {
    const rows = prepareExportRows(mockAlumniForExport, INITIAL_FILTERS, 'ar');
    expect(rows[0].full_name_ar).toBe('ليان داود');
    expect(rows[0].home_university).toBe('جامعة القدس');
    expect(rows[0].host_country_name).toBe('إسبانيا');
    expect(rows[0].gender).toBe('أنثى');
    expect(rows[0].verified).toBe('مؤكد');
  });
});

describe('buildDirectoryExcel and generateExportFilename', () => {
  it('generates filename containing date and correct locale language', () => {
    const fnEn = generateExportFilename('en');
    const fnAr = generateExportFilename('ar');
    const today = new Date().toISOString().slice(0, 10);

    expect(fnEn).toBe(`erasmus-alumni-directory-${today}.xlsx`);
    expect(fnAr).toBe(`دليل-خريجي-إيراسموس-${today}.xlsx`);
  });

  it('builds an .xlsx workbook with correct headers and data intact', async () => {
    const blob = await buildDirectoryExcel(mockAlumniForExport, INITIAL_FILTERS, 'ar');
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toContain('spreadsheetml.sheet');

    const sheet = await readXlsx(await blob.arrayBuffer());
    expect(sheet.headers).toEqual(EXPORT_COLUMNS.map((c) => c.headerAr));
    expect(sheet.rows).toHaveLength(3);

    // Verify Arabic content in row cells
    expect(sheet.rows[0][0]).toBe('ليان داود');
    expect(sheet.rows[0][2]).toBe('layan@example.com');
    expect(sheet.rows[0][17]).toBe('إسبانيا');
    expect(sheet.rows[1][17]).toBe('ألمانيا');
    expect(sheet.rows[2][0]).toBe('سلمى منصور');
  });
});
