import { useTranslation } from 'react-i18next';
import type { AlumnusDirectoryRecord } from '../../backend/backend';
import { countryName } from '../import/countries';
import type { DirectorySortState, SortField } from './types';

interface AlumniTableProps {
  alumni: AlumnusDirectoryRecord[];
  sort: DirectorySortState;
  onSortChange: (sort: DirectorySortState) => void;
  page: number;
  pageSize: number;
  totalPages: number;
  totalMatching: number;
  onPageChange: (page: number) => void;
  onSelectAlumnus: (alumnus: AlumnusDirectoryRecord) => void;
  onClearFilters: () => void;
}

export default function AlumniTable({
  alumni,
  sort,
  onSortChange,
  page,
  pageSize,
  totalPages,
  totalMatching,
  onPageChange,
  onSelectAlumnus,
  onClearFilters,
}: AlumniTableProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.language === 'ar' ? 'ar' : 'en';

  const toggleSort = (field: SortField) => {
    if (sort.field === field) {
      onSortChange({
        field,
        direction: sort.direction === 'asc' ? 'desc' : 'asc',
      });
    } else {
      onSortChange({
        field,
        direction: field === 'name' ? 'asc' : 'desc',
      });
    }
  };

  const sortIcon = (field: SortField) => {
    if (sort.field !== field) {
      return (
        <span className="ms-1 text-muted/40" aria-hidden="true">
          ↕
        </span>
      );
    }
    return (
      <span className="ms-1 text-olive font-bold" aria-hidden="true">
        {sort.direction === 'asc' ? '↑' : '↓'}
      </span>
    );
  };

  if (totalMatching === 0) {
    return (
      <div className="rounded-xl border bg-white p-12 text-center shadow-xs" data-testid="empty-directory">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-paper text-muted mb-3" aria-hidden="true">
          <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        <h3 className="text-base font-semibold text-ink">{t('directory.table.emptyTitle')}</h3>
        <p className="mt-1 text-sm text-muted">{t('directory.table.emptyDescription')}</p>
        <div className="mt-5">
          <button type="button" onClick={onClearFilters} className="btn-quiet">
            {t('directory.filters.clear')}
          </button>
        </div>
      </div>
    );
  }

  const fromIndex = (page - 1) * pageSize + 1;
  const toIndex = Math.min(page * pageSize, totalMatching);

  return (
    <div className="space-y-4" data-testid="alumni-table-container">
      <div className="relative overflow-x-auto rounded-xl border bg-white shadow-xs">
        <table className="w-full text-sm">
          <thead className="bg-paper text-muted border-b">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('name')}
                  className="flex items-center hover:text-ink focus-visible:outline-hidden"
                >
                  {t('directory.table.name')}
                  {sortIcon('name')}
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('university')}
                  className="flex items-center hover:text-ink focus-visible:outline-hidden"
                >
                  {t('directory.table.university')}
                  {sortIcon('university')}
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium hidden md:table-cell">
                {t('directory.table.field')}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('mobilitiesCount')}
                  className="flex items-center hover:text-ink focus-visible:outline-hidden"
                >
                  {t('directory.table.mobilities')}
                  {sortIcon('mobilitiesCount')}
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium hidden lg:table-cell">
                {t('directory.table.status')}
              </th>
              <th scope="col" className="px-4 py-3 text-end font-medium">
                <span className="sr-only">{t('directory.table.actions')}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {alumni.map((alumnus) => {
              const primaryName = (language === 'ar' ? alumnus.full_name_ar || alumnus.full_name_en : alumnus.full_name_en || alumnus.full_name_ar) ?? '—';
              const secondaryName = language === 'ar' ? alumnus.full_name_en : alumnus.full_name_ar;
              const uniName = alumnus.home_university ? (language === 'ar' && alumnus.home_university.name_ar ? alumnus.home_university.name_ar : alumnus.home_university.name_en) : '—';
              const tripsCount = alumnus.mobilities.length;

              return (
                <tr
                  key={alumnus.id}
                  onClick={() => onSelectAlumnus(alumnus)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectAlumnus(alumnus);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  className="cursor-pointer transition-colors hover:bg-olive-tint/30 focus-visible:bg-olive-tint/40 focus-visible:outline-hidden"
                  data-testid={`alumnus-row-${alumnus.id}`}
                >
                  {/* Name Column */}
                  <td className="px-4 py-3">
                    <div className="flex items-start gap-2">
                      <div>
                        <div className="font-medium text-ink flex items-center gap-1.5 flex-wrap">
                          <span>{primaryName}</span>
                          {alumnus.verified && (
                            <span
                              className="inline-flex items-center rounded-full bg-olive-tint px-2 py-0.5 text-[11px] font-medium text-olive"
                              title={t('directory.table.verified')}
                            >
                              ✓ {t('directory.table.verified')}
                            </span>
                          )}
                          {alumnus.possible_duplicate_of && (
                            <span
                              className="inline-flex items-center rounded-full bg-decide-tint px-2 py-0.5 text-[11px] font-medium text-decide"
                              title={t('directory.table.duplicate')}
                            >
                              ⚠ {t('directory.table.duplicate')}
                            </span>
                          )}
                        </div>
                        {secondaryName && secondaryName !== primaryName && (
                          <div className="text-xs text-muted">{secondaryName}</div>
                        )}
                        {alumnus.email && (
                          <div className="text-xs text-muted font-mono mt-0.5">{alumnus.email}</div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* University Column */}
                  <td className="px-4 py-3 text-ink">
                    <span>{uniName}</span>
                  </td>

                  {/* Field of Study Column */}
                  <td className="px-4 py-3 text-muted hidden md:table-cell">
                    <span>{alumnus.field_of_study || '—'}</span>
                  </td>

                  {/* Mobilities Summary Column */}
                  <td className="px-4 py-3">
                    {tripsCount === 0 ? (
                      <span className="text-xs text-muted">{t('directory.table.noMobilities')}</span>
                    ) : (
                      <div className="space-y-1">
                        <span className="inline-flex items-center rounded-md border bg-paper px-2 py-0.5 text-xs font-semibold tabular-nums text-ink">
                          {t('directory.table.trips', { count: tripsCount })}
                        </span>
                        <div className="text-xs text-muted max-w-xs truncate">
                          {alumnus.mobilities.map((m, idx) => (
                            <span key={idx}>
                              {countryName(m.host_country, language)} ({m.host_institution})
                              {idx < alumnus.mobilities.length - 1 ? ' · ' : ''}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </td>

                  {/* Status / Visibility Column */}
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="inline-flex items-center rounded-full bg-paper border px-2.5 py-0.5 text-xs font-medium text-muted">
                      {t(`directory.visibility.${alumnus.visibility}`, { defaultValue: alumnus.visibility })}
                    </span>
                  </td>

                  {/* Action / Arrow Column */}
                  <td className="px-4 py-3 text-end">
                    <span className="text-xs font-medium text-olive group-hover:underline">
                      {t('directory.table.viewProfile')} <DirectionArrow />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-1">
        <p className="text-xs text-muted">
          {t('directory.table.showing', { from: fromIndex, to: toIndex, total: totalMatching })}
        </p>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5 self-center sm:self-auto">
            <button
              type="button"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="btn-quiet px-2.5 py-1 text-xs"
              aria-label={t('directory.table.prev')}
            >
              <DirectionArrow back /> {t('directory.table.prev')}
            </button>

            <span className="px-2 text-xs font-medium text-ink">
              {t('directory.table.pageOf', { page, total: totalPages })}
            </span>

            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="btn-quiet px-2.5 py-1 text-xs"
              aria-label={t('directory.table.next')}
            >
              {t('directory.table.next')} <DirectionArrow />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** An arrow that points forward in the reading direction, so it flips in Arabic. */
function DirectionArrow({ back = false }: { back?: boolean }) {
  return (
    <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
      {back ? '←' : '→'}
    </span>
  );
}
