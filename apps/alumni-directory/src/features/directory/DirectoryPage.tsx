import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { backend } from '../../backend';
import type { AlumnusDirectoryRecord } from '../../backend/backend';
import type { UniversityRef } from '../import/normalize';
import AlumniTable from './AlumniTable';
import AlumnusProfileModal from './AlumnusProfileModal';
import DirectoryFilters from './DirectoryFilters';
import { exportAlumniToExcel } from './exportExcel';
import { filterAlumni, paginateAlumni, sortAlumni } from './filterAlumni';
import { INITIAL_FILTERS, INITIAL_SORT, type DirectoryFilterState, type DirectorySortState } from './types';

const PAGE_SIZE = 20;

export default function DirectoryPage() {
  const { t, i18n } = useTranslation();
  const language = i18n.language === 'ar' ? 'ar' : 'en';

  const [alumni, setAlumni] = useState<AlumnusDirectoryRecord[]>([]);
  const [universities, setUniversities] = useState<UniversityRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<DirectoryFilterState>(INITIAL_FILTERS);
  const [sort, setSort] = useState<DirectorySortState>(INITIAL_SORT);
  const [page, setPage] = useState(1);
  const [selectedAlumnus, setSelectedAlumnus] = useState<AlumnusDirectoryRecord | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [alumniData, universitiesData] = await Promise.all([
        backend.listAlumni(),
        backend.listUniversities(),
      ]);
      setAlumni(alumniData);
      setUniversities(universitiesData);
    } catch (err) {
      console.error('Loading the directory failed', err);
      setError(t('import.errors.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Reset pagination when filters change
  const handleFiltersChange = (newFilters: DirectoryFilterState) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  // Derive unique host institutions and academic years from the data
  const { hostInstitutions, academicYears } = useMemo(() => {
    const instSet = new Set<string>();
    const yearSet = new Set<string>();

    for (const a of alumni) {
      for (const m of a.mobilities) {
        if (m.host_institution) instSet.add(m.host_institution);
        if (m.academic_year) yearSet.add(m.academic_year);
      }
    }

    return {
      hostInstitutions: Array.from(instSet).sort(),
      academicYears: Array.from(yearSet).sort().reverse(),
    };
  }, [alumni]);

  // Pure filtering, sorting, and pagination
  const filteredAlumni = useMemo(() => {
    return filterAlumni(alumni, filters);
  }, [alumni, filters]);

  const sortedAlumni = useMemo(() => {
    return sortAlumni(filteredAlumni, sort, language);
  }, [filteredAlumni, sort, language]);

  const { items: paginatedAlumni, totalPages } = useMemo(() => {
    return paginateAlumni(sortedAlumni, page, PAGE_SIZE);
  }, [sortedAlumni, page]);

  const handleExport = async () => {
    if (filteredAlumni.length === 0 || exporting) return;
    setExporting(true);
    setExportFailed(false);
    try {
      await exportAlumniToExcel(filteredAlumni, filters, language);
    } catch (err) {
      console.error('Excel export failed', err);
      setExportFailed(true);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="directory-page">
      {/* Page Title & Count Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">{t('directory.title')}</h1>
          <p className="text-sm text-muted">{t('directory.subtitle')}</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {!loading && (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1 text-xs font-semibold tabular-nums text-ink shadow-2xs">
                <span className="size-2 rounded-full bg-olive" aria-hidden="true" />
                {filters.search || filters.hostCountry || filters.hostInstitution || filters.homeUniversityId !== null || filters.program || filters.level || filters.academicYear ? (
                  <span>
                    {t('directory.matchingCount', { count: filteredAlumni.length })} ({t('directory.totalCount', { count: alumni.length })})
                  </span>
                ) : (
                  <span>{t('directory.totalCount', { count: alumni.length })}</span>
                )}
              </span>

              <button
                type="button"
                onClick={handleExport}
                disabled={filteredAlumni.length === 0 || exporting}
                className="btn-primary flex items-center gap-2 text-xs py-1.5 px-3 shadow-xs"
                title={t('directory.export.title')}
                data-testid="export-excel-button"
              >
                {exporting ? (
                  <>
                    <span className="size-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />
                    <span>{t('directory.export.exporting')}</span>
                  </>
                ) : (
                  <>
                    <svg className="size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span>{t('directory.export.button')}</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {exportFailed && (
        <p role="alert" className="rounded-lg border border-error/30 bg-error-tint px-4 py-2 text-sm text-error" data-testid="export-error">
          {t('directory.export.failed')}
        </p>
      )}

      {/* Loading State */}
      {loading && (
        <div className="rounded-xl border bg-white p-12 text-center shadow-xs" data-testid="directory-loading">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-olive border-t-transparent mb-3" />
          <p className="text-sm text-muted">{t('common.loading')}</p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-xl border border-error/30 bg-error-tint p-6 text-center text-error shadow-xs" data-testid="directory-error">
          <p className="font-semibold">{error}</p>
          <button type="button" onClick={() => void loadData()} className="btn-quiet mt-4 text-xs">
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Loaded Content */}
      {!loading && !error && (
        <div className="space-y-4">
          <DirectoryFilters
            filters={filters}
            onChange={handleFiltersChange}
            onClear={handleClearFilters}
            universities={universities}
            hostInstitutions={hostInstitutions}
            academicYears={academicYears}
          />

          <AlumniTable
            alumni={paginatedAlumni}
            sort={sort}
            onSortChange={setSort}
            page={page}
            pageSize={PAGE_SIZE}
            totalPages={totalPages}
            totalMatching={filteredAlumni.length}
            onPageChange={setPage}
            onSelectAlumnus={setSelectedAlumnus}
            onClearFilters={handleClearFilters}
          />
        </div>
      )}

      {/* Profile Drawer / Modal */}
      <AlumnusProfileModal
        alumnus={selectedAlumnus}
        onClose={() => setSelectedAlumnus(null)}
      />
    </div>
  );
}
