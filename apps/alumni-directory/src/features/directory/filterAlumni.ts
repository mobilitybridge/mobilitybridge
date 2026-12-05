import type { AlumnusDirectoryRecord, MobilityRecord } from '../../backend/backend';
import { normalizeText } from '../import/normalize';
import type { DirectoryFilterState, DirectorySortState } from './types';

export function matchesSearch(alumnus: AlumnusDirectoryRecord, query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed) return true;

  const normQuery = normalizeText(trimmed);
  const lowerQuery = trimmed.toLowerCase();

  if (alumnus.email && alumnus.email.toLowerCase().includes(lowerQuery)) {
    return true;
  }

  if (alumnus.full_name_en) {
    if (alumnus.full_name_en.toLowerCase().includes(lowerQuery)) return true;
    if (normQuery && normalizeText(alumnus.full_name_en).includes(normQuery)) return true;
  }

  if (alumnus.full_name_ar) {
    if (normQuery && normalizeText(alumnus.full_name_ar).includes(normQuery)) return true;
    if (alumnus.full_name_ar.includes(trimmed)) return true;
  }

  return false;
}

export function matchesMobilityFilters(
  mobilities: MobilityRecord[],
  filters: Pick<DirectoryFilterState, 'hostCountry' | 'hostInstitution' | 'program' | 'level' | 'academicYear'>,
): boolean {
  const hasCountry = Boolean(filters.hostCountry);
  const hasInstitution = Boolean(filters.hostInstitution);
  const hasProgram = Boolean(filters.program);
  const hasLevel = Boolean(filters.level);
  const hasYear = Boolean(filters.academicYear);

  // If no mobility-specific filters are active, any alumnus passes (including those with 0 mobilities)
  if (!hasCountry && !hasInstitution && !hasProgram && !hasLevel && !hasYear) {
    return true;
  }

  if (!mobilities || mobilities.length === 0) {
    return false;
  }

  // Combined mobility filters MUST match the same mobility record
  return mobilities.some((m) => {
    if (hasCountry && m.host_country.toUpperCase() !== filters.hostCountry.toUpperCase()) {
      return false;
    }
    if (hasInstitution && m.host_institution.toLowerCase() !== filters.hostInstitution.toLowerCase()) {
      return false;
    }
    if (hasProgram && m.program !== filters.program) {
      return false;
    }
    if (hasLevel && m.level !== filters.level) {
      return false;
    }
    if (hasYear && m.academic_year !== filters.academicYear) {
      return false;
    }
    return true;
  });
}

export function filterAlumni(alumni: AlumnusDirectoryRecord[], filters: DirectoryFilterState): AlumnusDirectoryRecord[] {
  return alumni.filter((alumnus) => {
    if (!matchesSearch(alumnus, filters.search)) {
      return false;
    }
    if (filters.homeUniversityId !== null && alumnus.home_university_id !== filters.homeUniversityId) {
      return false;
    }
    if (!matchesMobilityFilters(alumnus.mobilities, filters)) {
      return false;
    }
    return true;
  });
}

export function sortAlumni(
  alumni: AlumnusDirectoryRecord[],
  sort: DirectorySortState,
  language: 'ar' | 'en',
): AlumnusDirectoryRecord[] {
  const sorted = [...alumni];
  const factor = sort.direction === 'asc' ? 1 : -1;

  sorted.sort((a, b) => {
    switch (sort.field) {
      case 'name': {
        const nameA = (language === 'ar' ? a.full_name_ar || a.full_name_en : a.full_name_en || a.full_name_ar) ?? '';
        const nameB = (language === 'ar' ? b.full_name_ar || b.full_name_en : b.full_name_en || b.full_name_ar) ?? '';
        return factor * nameA.localeCompare(nameB, language === 'ar' ? 'ar' : 'en');
      }
      case 'university': {
        const uniA = a.home_university ? (language === 'ar' ? a.home_university.name_ar : a.home_university.name_en) : '';
        const uniB = b.home_university ? (language === 'ar' ? b.home_university.name_ar : b.home_university.name_en) : '';
        return factor * (uniA || '').localeCompare(uniB || '', language === 'ar' ? 'ar' : 'en');
      }
      case 'mobilitiesCount':
        return factor * (a.mobilities.length - b.mobilities.length);
      case 'createdAt':
      default: {
        const timeA = new Date(a.created_at).getTime() || 0;
        const timeB = new Date(b.created_at).getTime() || 0;
        return factor * (timeA - timeB);
      }
    }
  });

  return sorted;
}

export function paginateAlumni(
  alumni: AlumnusDirectoryRecord[],
  page: number,
  pageSize: number,
): { items: AlumnusDirectoryRecord[]; total: number; page: number; totalPages: number } {
  const total = alumni.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * pageSize;
  const items = alumni.slice(start, start + pageSize);

  return {
    items,
    total,
    page: currentPage,
    totalPages,
  };
}
