import { describe, expect, it } from 'vitest';
import type { AlumnusDirectoryRecord } from '../../backend/backend';
import seed from '../../backend/demo-seed.json';
import { calculateDashboardStats } from './dashboardStats';

describe('calculateDashboardStats', () => {
  it('correctly calculates metrics and distributions against demo seed data', () => {
    // Construct AlumnusDirectoryRecord[] from demo-seed.json
    const uniMap = new Map(seed.universities.map((u) => [u.id, u]));
    const demoAlumni: AlumnusDirectoryRecord[] = seed.alumni.map((a) => ({
      ...a,
      mobilities: seed.mobilities.filter((m) => m.alumni_id === a.id),
      home_university: a.home_university_id ? uniMap.get(a.home_university_id) ?? null : null,
    })) as AlumnusDirectoryRecord[];

    const stats = calculateDashboardStats(demoAlumni);

    // Summary metrics
    expect(stats.metrics.totalAlumni).toBe(203);
    expect(stats.metrics.totalMobilities).toBe(242);
    expect(stats.metrics.totalHostCountries).toBe(21);
    expect(stats.metrics.totalHomeUniversities).toBe(10);

    // Top host countries (by unique alumni)
    expect(stats.countries[0].countryCode).toBe('RO');
    expect(stats.countries[0].uniqueAlumniCount).toBe(34);
    expect(stats.countries[1].countryCode).toBe('ES');
    expect(stats.countries[1].uniqueAlumniCount).toBe(26);
    expect(stats.countries[2].countryCode).toBe('DE');
    expect(stats.countries[2].uniqueAlumniCount).toBe(21);

    // Total mobilities by program
    const creditProg = stats.programs.find((p) => p.program === 'credit_mobility');
    expect(creditProg?.mobilitiesCount).toBe(184);

    const mundusProg = stats.programs.find((p) => p.program === 'erasmus_mundus');
    expect(mundusProg?.mobilitiesCount).toBe(31);

    const staffProg = stats.programs.find((p) => p.program === 'staff_mobility');
    expect(staffProg?.mobilitiesCount).toBe(24);

    const otherProg = stats.programs.find((p) => p.program === 'other');
    expect(otherProg?.mobilitiesCount).toBe(3);

    // Sum of program mobilities must equal total mobilities
    const sumProgMobs = stats.programs.reduce((acc, p) => acc + p.mobilitiesCount, 0);
    expect(sumProgMobs).toBe(242);
  });

  it('does not double count alumni with multiple mobilities in home university statistics', () => {
    const mockAlumni: AlumnusDirectoryRecord[] = [
      {
        id: 'a1',
        full_name_en: 'Student One',
        full_name_ar: null,
        email: null,
        phone: null,
        gender: null,
        home_university_id: 1,
        field_of_study: null,
        current_job_title: null,
        current_organization: null,
        current_country: null,
        linkedin_url: null,
        story: null,
        consent_given_at: null,
        visibility: 'neo_only',
        source: 'self',
        import_batch_id: null,
        possible_duplicate_of: null,
        verified: true,
        created_at: '2026-01-01T00:00:00Z',
        mobilities: [
          {
            alumni_id: 'a1',
            program: 'credit_mobility',
            level: 'bachelor',
            host_country: 'DE',
            host_institution: 'TU Dresden',
            academic_year: '2022/2023',
            start_date: null,
            end_date: null,
          },
          {
            alumni_id: 'a1',
            program: 'erasmus_mundus',
            level: 'master',
            host_country: 'DE',
            host_institution: 'University of Göttingen',
            academic_year: '2024/2025',
            start_date: null,
            end_date: null,
          },
        ],
        home_university: { id: 1, name_en: 'An-Najah', name_ar: 'النجاح', aliases: [] },
      },
    ];

    const stats = calculateDashboardStats(mockAlumni);
    expect(stats.metrics.totalAlumni).toBe(1);
    expect(stats.metrics.totalMobilities).toBe(2);

    // University 1 must have exactly 1 unique alumnus despite 2 mobilities
    const uni1 = stats.universities.find((u) => u.universityId === 1);
    expect(uni1?.uniqueAlumniCount).toBe(1);

    // Country DE has 1 unique alumnus and 2 mobilities
    const countryDE = stats.countries.find((c) => c.countryCode === 'DE');
    expect(countryDE?.uniqueAlumniCount).toBe(1);
    expect(countryDE?.mobilitiesCount).toBe(2);
  });

  it('handles empty data and alumni without mobilities gracefully', () => {
    const emptyStats = calculateDashboardStats([]);
    expect(emptyStats.metrics).toEqual({
      totalAlumni: 0,
      totalMobilities: 0,
      totalHostCountries: 0,
      totalHomeUniversities: 0,
    });
    expect(emptyStats.countries).toHaveLength(0);
    expect(emptyStats.universities).toHaveLength(0);
    expect(emptyStats.years).toHaveLength(0);

    const alumniWithoutMobilities: AlumnusDirectoryRecord[] = [
      {
        id: 'a2',
        full_name_en: 'No Mobility Student',
        full_name_ar: null,
        email: null,
        phone: null,
        gender: null,
        home_university_id: 2,
        field_of_study: null,
        current_job_title: null,
        current_organization: null,
        current_country: null,
        linkedin_url: null,
        story: null,
        consent_given_at: null,
        visibility: 'neo_only',
        source: 'self',
        import_batch_id: null,
        possible_duplicate_of: null,
        verified: false,
        created_at: '2026-01-01T00:00:00Z',
        mobilities: [],
        home_university: { id: 2, name_en: 'Birzeit', name_ar: 'بيرزيت', aliases: [] },
      },
    ];

    const stats = calculateDashboardStats(alumniWithoutMobilities);
    expect(stats.metrics.totalAlumni).toBe(1);
    expect(stats.metrics.totalMobilities).toBe(0);
    expect(stats.metrics.totalHostCountries).toBe(0);
    expect(stats.metrics.totalHomeUniversities).toBe(1);
  });
});
