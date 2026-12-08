import { useTranslation } from 'react-i18next';
import { universityOptions } from '../../lib/universityOptions';
import type { UniversityRef } from '../import/normalize';
import { COUNTRIES } from '../import/countries';
import type { DirectoryFilterState } from './types';

interface DirectoryFiltersProps {
  filters: DirectoryFilterState;
  onChange: (filters: DirectoryFilterState) => void;
  onClear: () => void;
  universities: UniversityRef[];
  hostInstitutions: string[];
  academicYears: string[];
}

export default function DirectoryFilters({
  filters,
  onChange,
  onClear,
  universities,
  hostInstitutions,
  academicYears,
}: DirectoryFiltersProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.language === 'ar' ? 'ar' : 'en';

  const updateField = <K extends keyof DirectoryFilterState>(key: K, value: DirectoryFilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const activeFiltersCount = [
    Boolean(filters.hostCountry),
    Boolean(filters.hostInstitution),
    filters.homeUniversityId !== null,
    Boolean(filters.program),
    Boolean(filters.level),
    Boolean(filters.academicYear),
  ].filter(Boolean).length;

  // Filter countries that actually appear or sort all standard countries
  const sortedCountries = [...COUNTRIES].sort((a, b) => a[language].localeCompare(b[language], language));

  return (
    <div className="space-y-3 rounded-xl border bg-white p-4 shadow-xs" data-testid="directory-filters">
      {/* Search Input Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <input
            type="search"
            value={filters.search}
            onChange={(e) => updateField('search', e.target.value)}
            placeholder={t('directory.searchPlaceholder')}
            className="field ps-9 pe-4 py-2"
            aria-label={t('directory.searchPlaceholder')}
          />
          <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-muted" aria-hidden="true">
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          {filters.search && (
            <button
              type="button"
              onClick={() => updateField('search', '')}
              className="absolute inset-y-0 end-0 flex items-center pe-3 text-muted hover:text-ink"
              aria-label={t('directory.clearSearch')}
            >
              ×
            </button>
          )}
        </div>

        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="btn-quiet whitespace-nowrap text-sm text-error hover:bg-error-tint hover:border-error/30"
          >
            {t('directory.filters.clear')} ({activeFiltersCount})
          </button>
        )}
      </div>

      {/* Six Granular Filters Grid */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 text-sm">
        {/* 1. Host Country */}
        <div>
          <label htmlFor="filter-host-country" className="sr-only">
            {t('fields.host_country')}
          </label>
          <select
            id="filter-host-country"
            value={filters.hostCountry}
            onChange={(e) => updateField('hostCountry', e.target.value)}
            className="field py-1.5 text-xs truncate"
          >
            <option value="">{t('directory.filters.allCountries')}</option>
            {sortedCountries.map((c) => (
              <option key={c.code} value={c.code}>
                {c[language]} ({c.code})
              </option>
            ))}
          </select>
        </div>

        {/* 2. Host University */}
        <div>
          <label htmlFor="filter-host-institution" className="sr-only">
            {t('fields.host_institution')}
          </label>
          <select
            id="filter-host-institution"
            value={filters.hostInstitution}
            onChange={(e) => updateField('hostInstitution', e.target.value)}
            className="field py-1.5 text-xs truncate"
          >
            <option value="">{t('directory.filters.allHostUniversities')}</option>
            {hostInstitutions.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Home University */}
        <div>
          <label htmlFor="filter-home-university" className="sr-only">
            {t('fields.home_university')}
          </label>
          <select
            id="filter-home-university"
            value={filters.homeUniversityId === null ? '' : String(filters.homeUniversityId)}
            onChange={(e) => updateField('homeUniversityId', e.target.value ? Number(e.target.value) : null)}
            className="field py-1.5 text-xs truncate"
          >
            <option value="">{t('directory.filters.allHomeUniversities')}</option>
            {universityOptions(universities, language).map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Program */}
        <div>
          <label htmlFor="filter-program" className="sr-only">
            {t('fields.program')}
          </label>
          <select
            id="filter-program"
            value={filters.program}
            onChange={(e) => updateField('program', e.target.value)}
            className="field py-1.5 text-xs truncate"
          >
            <option value="">{t('directory.filters.allPrograms')}</option>
            <option value="credit_mobility">{t('directory.programs.credit_mobility')}</option>
            <option value="erasmus_mundus">{t('directory.programs.erasmus_mundus')}</option>
            <option value="staff_mobility">{t('directory.programs.staff_mobility')}</option>
            <option value="other">{t('directory.programs.other')}</option>
          </select>
        </div>

        {/* 5. Level */}
        <div>
          <label htmlFor="filter-level" className="sr-only">
            {t('fields.level')}
          </label>
          <select
            id="filter-level"
            value={filters.level}
            onChange={(e) => updateField('level', e.target.value)}
            className="field py-1.5 text-xs truncate"
          >
            <option value="">{t('directory.filters.allLevels')}</option>
            <option value="bachelor">{t('directory.levels.bachelor')}</option>
            <option value="master">{t('directory.levels.master')}</option>
            <option value="phd">{t('directory.levels.phd')}</option>
            <option value="staff">{t('directory.levels.staff')}</option>
          </select>
        </div>

        {/* 6. Academic Year */}
        <div>
          <label htmlFor="filter-year" className="sr-only">
            {t('fields.academic_year')}
          </label>
          <select
            id="filter-year"
            value={filters.academicYear}
            onChange={(e) => updateField('academicYear', e.target.value)}
            className="field py-1.5 text-xs truncate"
          >
            <option value="">{t('directory.filters.allYears')}</option>
            {academicYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
