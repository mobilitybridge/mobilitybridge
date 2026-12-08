export interface DirectoryFilterState {
  search: string;
  hostCountry: string;
  hostInstitution: string;
  homeUniversityId: number | null;
  program: string;
  level: string;
  academicYear: string;
}

export const INITIAL_FILTERS: DirectoryFilterState = {
  search: '',
  hostCountry: '',
  hostInstitution: '',
  homeUniversityId: null,
  program: '',
  level: '',
  academicYear: '',
};

export type SortField = 'name' | 'university' | 'mobilitiesCount' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface DirectorySortState {
  field: SortField;
  direction: SortDirection;
}

export const INITIAL_SORT: DirectorySortState = {
  field: 'createdAt',
  direction: 'desc',
};
