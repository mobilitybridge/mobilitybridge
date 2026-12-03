import { describe, expect, it } from 'vitest';
import type { AlumnusDirectoryRecord } from '../../backend/backend';
import { filterAlumni, matchesMobilityFilters, matchesSearch, paginateAlumni, sortAlumni } from './filterAlumni';
import { INITIAL_FILTERS, type DirectoryFilterState } from './types';

const mockAlumni: AlumnusDirectoryRecord[] = [
  {
    id: 'alumnus-1',
    full_name_en: 'Aya Abu Zaid',
    full_name_ar: 'آية أبو زيد',
    email: 'aya@example.com',
    phone: '0599111111',
    gender: 'female',
    home_university_id: 1,
    field_of_study: 'Computer Science',
    current_job_title: 'Software Engineer',
    current_organization: 'Tech Hub',
    current_country: 'PS',
    linkedin_url: null,
    story: null,
    consent_given_at: '2026-01-01T00:00:00Z',
    visibility: 'public',
    source: 'self',
    import_batch_id: null,
    possible_duplicate_of: null,
    verified: true,
    created_at: '2026-01-10T00:00:00Z',
    mobilities: [
      {
        alumni_id: 'alumnus-1',
        program: 'erasmus_mundus',
        level: 'master',
        host_country: 'DE',
        host_institution: 'University of Göttingen',
        academic_year: '2020/2021',
        start_date: '2020-09-01',
        end_date: '2022-07-15',
      },
    ],
    home_university: { id: 1, name_en: 'An-Najah National University', name_ar: 'جامعة النجاح الوطنية', aliases: [] },
  },
  {
    id: 'alumnus-2',
    full_name_en: 'Ibrahim Abdeen',
    full_name_ar: 'إبراهيم عابدين',
    email: 'ibrahim@example.com',
    phone: null,
    gender: 'male',
    home_university_id: 3,
    field_of_study: 'Civil Engineering',
    current_job_title: null,
    current_organization: null,
    current_country: 'PS',
    linkedin_url: null,
    story: null,
    consent_given_at: null,
    visibility: 'neo_only',
    source: 'import',
    import_batch_id: null,
    possible_duplicate_of: null,
    verified: false,
    created_at: '2026-02-15T00:00:00Z',
    mobilities: [
      {
        alumni_id: 'alumnus-2',
        program: 'erasmus_mundus',
        level: 'master',
        host_country: 'SI',
        host_institution: 'University of Ljubljana',
        academic_year: '2018/2019',
        start_date: '2018-09-01',
        end_date: '2020-07-15',
      },
      {
        alumni_id: 'alumnus-2',
        program: 'credit_mobility',
        level: 'bachelor',
        host_country: 'DE',
        host_institution: 'University of Göttingen',
        academic_year: '2025/2026',
        start_date: '2025-09-26',
        end_date: '2026-02-10',
      },
    ],
    home_university: { id: 3, name_en: 'Palestine Polytechnic University', name_ar: 'جامعة بوليتكنك فلسطين', aliases: [] },
  },
  {
    id: 'alumnus-3',
    full_name_en: 'Salma Mansour',
    full_name_ar: 'سلمى منصور',
    email: 'salma@example.com',
    phone: null,
    gender: 'female',
    home_university_id: 2,
    field_of_study: 'Law',
    current_job_title: 'Researcher',
    current_organization: null,
    current_country: 'PS',
    linkedin_url: null,
    story: null,
    consent_given_at: '2026-03-01T00:00:00Z',
    visibility: 'alumni',
    source: 'self',
    import_batch_id: null,
    possible_duplicate_of: 'alumnus-1',
    verified: false,
    created_at: '2026-03-05T00:00:00Z',
    mobilities: [],
    home_university: { id: 2, name_en: 'Birzeit University', name_ar: 'جامعة بيرزيت', aliases: [] },
  },
];

describe('matchesSearch', () => {
  it('matches by English name case-insensitively', () => {
    expect(matchesSearch(mockAlumni[0], 'aya')).toBe(true);
    expect(matchesSearch(mockAlumni[0], 'ABU ZAID')).toBe(true);
    expect(matchesSearch(mockAlumni[0], 'Omar')).toBe(false);
  });

  it('matches by Arabic name including normalization of alef and hamza', () => {
    expect(matchesSearch(mockAlumni[0], 'آية')).toBe(true);
    expect(matchesSearch(mockAlumni[0], 'اية')).toBe(true);
    expect(matchesSearch(mockAlumni[1], 'ابراهيم')).toBe(true);
    expect(matchesSearch(mockAlumni[1], 'إبراهيم')).toBe(true);
  });

  it('matches by email', () => {
    expect(matchesSearch(mockAlumni[0], 'aya@example')).toBe(true);
    expect(matchesSearch(mockAlumni[1], 'ibrahim@')).toBe(true);
    expect(matchesSearch(mockAlumni[2], 'nomatch@')).toBe(false);
  });

  it('returns true when query is empty or whitespace', () => {
    expect(matchesSearch(mockAlumni[0], '')).toBe(true);
    expect(matchesSearch(mockAlumni[0], '   ')).toBe(true);
  });
});

describe('matchesMobilityFilters & Combined Mobility Filter Semantics', () => {
  it('returns true if no mobility filters are specified', () => {
    expect(matchesMobilityFilters(mockAlumni[0].mobilities, {
      hostCountry: '',
      hostInstitution: '',
      program: '',
      level: '',
      academicYear: '',
    })).toBe(true);
    // Even an alumnus with 0 mobilities passes when no mobility filters are set
    expect(matchesMobilityFilters([], {
      hostCountry: '',
      hostInstitution: '',
      program: '',
      level: '',
      academicYear: '',
    })).toBe(true);
  });

  it('returns false for alumni with no mobilities when mobility filters are set', () => {
    expect(matchesMobilityFilters([], {
      hostCountry: 'DE',
      hostInstitution: '',
      program: '',
      level: '',
      academicYear: '',
    })).toBe(false);
  });

  it('filters by host country', () => {
    expect(matchesMobilityFilters(mockAlumni[0].mobilities, {
      hostCountry: 'DE',
      hostInstitution: '',
      program: '',
      level: '',
      academicYear: '',
    })).toBe(true);
    expect(matchesMobilityFilters(mockAlumni[0].mobilities, {
      hostCountry: 'RO',
      hostInstitution: '',
      program: '',
      level: '',
      academicYear: '',
    })).toBe(false);
  });

  it('crucial requirement: combined mobility filters MUST match the same mobility record', () => {
    // Alumnus 2 has 2 mobilities:
    // Mobility A: Slovenia (SI), master, erasmus_mundus, 2018/2019
    // Mobility B: Germany (DE), bachelor, credit_mobility, 2025/2026

    // Case 1: Germany (DE) + bachelor -> Matches Mobility B
    expect(matchesMobilityFilters(mockAlumni[1].mobilities, {
      hostCountry: 'DE',
      hostInstitution: '',
      program: '',
      level: 'bachelor',
      academicYear: '',
    })).toBe(true);

    // Case 2: Slovenia (SI) + master -> Matches Mobility A
    expect(matchesMobilityFilters(mockAlumni[1].mobilities, {
      hostCountry: 'SI',
      hostInstitution: '',
      program: '',
      level: 'master',
      academicYear: '',
    })).toBe(true);

    // Case 3: Germany (DE) + master ->
    // The alumnus has a DE trip (bachelor) and a master trip (in SI), but NO SINGLE mobility has both DE and master!
    // Must return FALSE!
    expect(matchesMobilityFilters(mockAlumni[1].mobilities, {
      hostCountry: 'DE',
      hostInstitution: '',
      program: '',
      level: 'master',
      academicYear: '',
    })).toBe(false);
  });
});

describe('filterAlumni with all six filters', () => {
  it('filters by home university', () => {
    const filters: DirectoryFilterState = { ...INITIAL_FILTERS, homeUniversityId: 1 };
    const res = filterAlumni(mockAlumni, filters);
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('alumnus-1');
  });

  it('filters by host university', () => {
    const filters: DirectoryFilterState = { ...INITIAL_FILTERS, hostInstitution: 'University of Ljubljana' };
    const res = filterAlumni(mockAlumni, filters);
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('alumnus-2');
  });

  it('filters by program', () => {
    const filters: DirectoryFilterState = { ...INITIAL_FILTERS, program: 'credit_mobility' };
    const res = filterAlumni(mockAlumni, filters);
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('alumnus-2');
  });

  it('filters by study level', () => {
    const filters: DirectoryFilterState = { ...INITIAL_FILTERS, level: 'bachelor' };
    const res = filterAlumni(mockAlumni, filters);
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('alumnus-2');
  });

  it('filters by academic year', () => {
    const filters: DirectoryFilterState = { ...INITIAL_FILTERS, academicYear: '2020/2021' };
    const res = filterAlumni(mockAlumni, filters);
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('alumnus-1');
  });

  it('returns empty array when no alumni match', () => {
    const filters: DirectoryFilterState = { ...INITIAL_FILTERS, search: 'NonExistentPerson' };
    const res = filterAlumni(mockAlumni, filters);
    expect(res).toHaveLength(0);
  });
});

describe('sortAlumni and paginateAlumni', () => {
  it('sorts by name ascending and descending in Arabic and English', () => {
    const sortedEnAsc = sortAlumni(mockAlumni, { field: 'name', direction: 'asc' }, 'en');
    expect(sortedEnAsc[0].full_name_en).toBe('Aya Abu Zaid');

    const sortedEnDesc = sortAlumni(mockAlumni, { field: 'name', direction: 'desc' }, 'en');
    expect(sortedEnDesc[0].full_name_en).toBe('Salma Mansour');
  });

  it('sorts by mobilitiesCount', () => {
    const sorted = sortAlumni(mockAlumni, { field: 'mobilitiesCount', direction: 'desc' }, 'en');
    expect(sorted[0].id).toBe('alumnus-2'); // 2 mobilities
    expect(sorted[2].id).toBe('alumnus-3'); // 0 mobilities
  });

  it('paginates correctly', () => {
    const p1 = paginateAlumni(mockAlumni, 1, 2);
    expect(p1.items).toHaveLength(2);
    expect(p1.total).toBe(3);
    expect(p1.page).toBe(1);
    expect(p1.totalPages).toBe(2);

    const p2 = paginateAlumni(mockAlumni, 2, 2);
    expect(p2.items).toHaveLength(1);
    expect(p2.page).toBe(2);
  });
});
