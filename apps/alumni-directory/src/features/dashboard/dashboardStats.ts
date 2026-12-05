import type { AlumnusDirectoryRecord } from '../../backend/backend';

export interface DashboardMetrics {
  totalAlumni: number;
  totalMobilities: number;
  totalHostCountries: number;
  totalHomeUniversities: number;
}

export interface CountryStat {
  countryCode: string;
  uniqueAlumniCount: number;
  mobilitiesCount: number;
  percentageOfAlumni: number;
}

export interface UniversityStat {
  universityId: number;
  nameEn: string;
  nameAr: string;
  uniqueAlumniCount: number;
  percentageOfAlumni: number;
}

export interface YearTrendStat {
  academicYear: string;
  mobilitiesCount: number;
  uniqueAlumniCount: number;
}

export interface ProgramStat {
  program: string;
  mobilitiesCount: number;
  uniqueAlumniCount: number;
  percentageOfMobilities: number;
}

export interface LevelStat {
  level: string;
  mobilitiesCount: number;
  uniqueAlumniCount: number;
  percentageOfMobilities: number;
}

export interface DashboardStatsData {
  metrics: DashboardMetrics;
  countries: CountryStat[];
  universities: UniversityStat[];
  years: YearTrendStat[];
  programs: ProgramStat[];
  levels: LevelStat[];
}

export function calculateDashboardStats(alumni: AlumnusDirectoryRecord[]): DashboardStatsData {
  const totalAlumni = alumni.length;
  let totalMobilities = 0;

  const countryAlumniMap = new Map<string, Set<string>>();
  const countryMobilitiesMap = new Map<string, number>();

  const uniAlumniMap = new Map<number, { nameEn: string; nameAr: string; alumniIds: Set<string> }>();

  const yearMobilitiesMap = new Map<string, number>();
  const yearAlumniMap = new Map<string, Set<string>>();

  const programMobilitiesMap = new Map<string, number>();
  const programAlumniMap = new Map<string, Set<string>>();

  const levelMobilitiesMap = new Map<string, number>();
  const levelAlumniMap = new Map<string, Set<string>>();

  for (const alumnus of alumni) {
    // Home University (unique alumni count)
    if (alumnus.home_university_id) {
      let entry = uniAlumniMap.get(alumnus.home_university_id);
      if (!entry) {
        entry = {
          nameEn: alumnus.home_university?.name_en || `University ${alumnus.home_university_id}`,
          nameAr: alumnus.home_university?.name_ar || alumnus.home_university?.name_en || `University ${alumnus.home_university_id}`,
          alumniIds: new Set<string>(),
        };
        uniAlumniMap.set(alumnus.home_university_id, entry);
      }
      entry.alumniIds.add(alumnus.id);
    }

    totalMobilities += alumnus.mobilities.length;

    for (const mobility of alumnus.mobilities) {
      // Host Country
      const country = mobility.host_country.toUpperCase();
      if (country) {
        countryMobilitiesMap.set(country, (countryMobilitiesMap.get(country) || 0) + 1);
        let alumniSet = countryAlumniMap.get(country);
        if (!alumniSet) {
          alumniSet = new Set<string>();
          countryAlumniMap.set(country, alumniSet);
        }
        alumniSet.add(alumnus.id);
      }

      // Academic Year
      const year = mobility.academic_year || 'Unknown';
      yearMobilitiesMap.set(year, (yearMobilitiesMap.get(year) || 0) + 1);
      let yearAlumni = yearAlumniMap.get(year);
      if (!yearAlumni) {
        yearAlumni = new Set<string>();
        yearAlumniMap.set(year, yearAlumni);
      }
      yearAlumni.add(alumnus.id);

      // Program
      const prog = mobility.program || 'other';
      programMobilitiesMap.set(prog, (programMobilitiesMap.get(prog) || 0) + 1);
      let progAlumni = programAlumniMap.get(prog);
      if (!progAlumni) {
        progAlumni = new Set<string>();
        programAlumniMap.set(prog, progAlumni);
      }
      progAlumni.add(alumnus.id);

      // Level
      const lvl = mobility.level || 'unspecified';
      levelMobilitiesMap.set(lvl, (levelMobilitiesMap.get(lvl) || 0) + 1);
      let lvlAlumni = levelAlumniMap.get(lvl);
      if (!lvlAlumni) {
        lvlAlumni = new Set<string>();
        levelAlumniMap.set(lvl, lvlAlumni);
      }
      lvlAlumni.add(alumnus.id);
    }
  }

  // Compile Countries stats sorted by unique alumni count descending
  const countries: CountryStat[] = Array.from(countryAlumniMap.entries())
    .map(([countryCode, alumniSet]) => ({
      countryCode,
      uniqueAlumniCount: alumniSet.size,
      mobilitiesCount: countryMobilitiesMap.get(countryCode) || alumniSet.size,
      percentageOfAlumni: totalAlumni > 0 ? (alumniSet.size / totalAlumni) * 100 : 0,
    }))
    .sort((a, b) => b.uniqueAlumniCount - a.uniqueAlumniCount || b.mobilitiesCount - a.mobilitiesCount);

  // Compile Universities stats sorted by unique alumni count descending
  const universities: UniversityStat[] = Array.from(uniAlumniMap.entries())
    .map(([universityId, { nameEn, nameAr, alumniIds }]) => ({
      universityId,
      nameEn,
      nameAr,
      uniqueAlumniCount: alumniIds.size,
      percentageOfAlumni: totalAlumni > 0 ? (alumniIds.size / totalAlumni) * 100 : 0,
    }))
    .sort((a, b) => b.uniqueAlumniCount - a.uniqueAlumniCount);

  // Compile Academic Years sorted chronologically
  const years: YearTrendStat[] = Array.from(yearMobilitiesMap.keys())
    .filter((y) => y !== 'Unknown')
    .sort()
    .map((academicYear) => ({
      academicYear,
      mobilitiesCount: yearMobilitiesMap.get(academicYear) || 0,
      uniqueAlumniCount: yearAlumniMap.get(academicYear)?.size || 0,
    }));

  if (yearMobilitiesMap.has('Unknown')) {
    years.push({
      academicYear: 'Unknown',
      mobilitiesCount: yearMobilitiesMap.get('Unknown') || 0,
      uniqueAlumniCount: yearAlumniMap.get('Unknown')?.size || 0,
    });
  }

  // Compile Programs stats sorted by mobilities count descending
  const programs: ProgramStat[] = Array.from(programMobilitiesMap.entries())
    .map(([program, mobCount]) => ({
      program,
      mobilitiesCount: mobCount,
      uniqueAlumniCount: programAlumniMap.get(program)?.size || 0,
      percentageOfMobilities: totalMobilities > 0 ? (mobCount / totalMobilities) * 100 : 0,
    }))
    .sort((a, b) => b.mobilitiesCount - a.mobilitiesCount);

  // Compile Study Levels sorted by standard order
  const levelOrder = ['bachelor', 'master', 'phd', 'staff', 'unspecified'];
  const levels: LevelStat[] = Array.from(levelMobilitiesMap.entries())
    .map(([level, mobCount]) => ({
      level,
      mobilitiesCount: mobCount,
      uniqueAlumniCount: levelAlumniMap.get(level)?.size || 0,
      percentageOfMobilities: totalMobilities > 0 ? (mobCount / totalMobilities) * 100 : 0,
    }))
    .sort((a, b) => {
      const idxA = levelOrder.indexOf(a.level);
      const idxB = levelOrder.indexOf(b.level);
      return (idxA >= 0 ? idxA : 99) - (idxB >= 0 ? idxB : 99);
    });

  return {
    metrics: {
      totalAlumni,
      totalMobilities,
      totalHostCountries: countryAlumniMap.size,
      totalHomeUniversities: uniAlumniMap.size,
    },
    countries,
    universities,
    years,
    programs,
    levels,
  };
}
