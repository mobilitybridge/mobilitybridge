import { useTranslation } from 'react-i18next';
import { countryName } from '../import/countries';
import type { DashboardStatsData } from './dashboardStats';

interface DashboardChartsProps {
  stats: DashboardStatsData;
}

export default function DashboardCharts({ stats }: DashboardChartsProps) {
  const { t, i18n } = useTranslation();
  // dashboardStats groups mobilities without a year under 'Unknown'; show that bucket in the reader's language.
  const yearLabel = (year: string) => (year === 'Unknown' ? t('dashboard.charts.yearNotGiven') : year);
  const language = i18n.language === 'ar' ? 'ar' : 'en';

  const maxCountryAlumni = Math.max(...stats.countries.map((c) => c.uniqueAlumniCount), 1);
  const maxUniAlumni = Math.max(...stats.universities.map((u) => u.uniqueAlumniCount), 1);
  const maxYearMobilities = Math.max(...stats.years.map((y) => y.mobilitiesCount), 1);

  // Top 8 host countries for clean display
  const topCountries = stats.countries.slice(0, 8);

  const PROGRAM_COLORS: Record<string, { bar: string; badge: string; text: string }> = {
    credit_mobility: { bar: 'bg-olive', badge: 'bg-olive-tint text-olive', text: 'text-olive' },
    erasmus_mundus: { bar: 'bg-same', badge: 'bg-same-tint text-same', text: 'text-same' },
    staff_mobility: { bar: 'bg-decide-bar', badge: 'bg-decide-tint text-decide', text: 'text-decide' },
    other: { bar: 'bg-muted', badge: 'bg-paper text-muted', text: 'text-muted' },
  };

  const LEVEL_COLORS: Record<string, { bar: string; badge: string }> = {
    bachelor: { bar: 'bg-olive', badge: 'bg-olive-tint text-olive' },
    master: { bar: 'bg-same', badge: 'bg-same-tint text-same' },
    phd: { bar: 'bg-decide-bar', badge: 'bg-decide-tint text-decide' },
    staff: { bar: 'bg-indigo-600', badge: 'bg-indigo-50 text-indigo-700' },
    unspecified: { bar: 'bg-muted', badge: 'bg-paper text-muted' },
  };

  return (
    <div className="space-y-6" data-testid="dashboard-charts">
      {/* Row 1: Top Host Countries & Home Universities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Chart 1: Top Host Countries */}
        <section aria-labelledby="top-countries-title" className="rounded-xl border bg-white p-6 shadow-xs space-y-4">
          <div>
            <h2 id="top-countries-title" className="text-base font-semibold text-ink">
              {t('dashboard.charts.topCountries')}
            </h2>
            <p className="text-xs text-muted">{t('dashboard.charts.topCountriesHint')}</p>
          </div>

          <div className="space-y-3 pt-2">
            {topCountries.map((c) => {
              const widthPct = (c.uniqueAlumniCount / maxCountryAlumni) * 100;
              return (
                <div key={c.countryCode} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink flex items-center gap-1.5">
                      <span>{countryName(c.countryCode, language)}</span>
                      <span className="font-mono text-muted">({c.countryCode})</span>
                    </span>
                    <span className="text-muted tabular-nums">
                      <strong className="text-ink font-semibold">{t('dashboard.charts.uniqueAlumni', { count: c.uniqueAlumniCount })}</strong>{' '}
                      <span className="text-muted/60">({t('dashboard.charts.tripsCount', { count: c.mobilitiesCount })})</span>
                    </span>
                  </div>

                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
                    <div
                      className="rounded-full bg-olive transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Chart 2: Distribution by Home University */}
        <section aria-labelledby="home-unis-title" className="rounded-xl border bg-white p-6 shadow-xs space-y-4">
          <div>
            <h2 id="home-unis-title" className="text-base font-semibold text-ink">
              {t('dashboard.charts.homeUniversities')}
            </h2>
            <p className="text-xs text-muted">{t('dashboard.charts.homeUniversitiesHint')}</p>
          </div>

          <div className="space-y-3 pt-2">
            {stats.universities.map((u) => {
              const widthPct = (u.uniqueAlumniCount / maxUniAlumni) * 100;
              const name = language === 'ar' ? u.nameAr : u.nameEn;
              return (
                <div key={u.universityId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink truncate max-w-[240px] sm:max-w-xs">{name}</span>
                    <span className="text-muted tabular-nums whitespace-nowrap">
                      <strong className="text-ink font-semibold">{t('dashboard.charts.uniqueAlumni', { count: u.uniqueAlumniCount })}</strong>{' '}
                      <span className="text-muted/60">({u.percentageOfAlumni.toFixed(1)}%)</span>
                    </span>
                  </div>

                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
                    <div
                      className="rounded-full bg-same transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Row 2: Mobility Trends by Academic Year */}
      <section aria-labelledby="year-trends-title" className="rounded-xl border bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="year-trends-title" className="text-base font-semibold text-ink">
              {t('dashboard.charts.yearlyTrend')}
            </h2>
            <p className="text-xs text-muted">{t('dashboard.charts.yearlyTrendHint')}</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted">
            <span className="size-2.5 rounded-full bg-olive" aria-hidden="true" />
            <span>{t('dashboard.charts.mobilitiesCount', { count: stats.metrics.totalMobilities })}</span>
          </div>
        </div>

        {/* Column Bar Visualizer */}
        <div className="pt-6 pb-2 overflow-x-auto">
          <div className="flex items-end justify-between gap-3 min-w-[500px] h-48 border-b border-line px-2">
            {stats.years.map((y) => {
              const heightPct = Math.max((y.mobilitiesCount / maxYearMobilities) * 100, 6);
              return (
                <div key={y.academicYear} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-xs font-semibold tabular-nums text-ink opacity-90 group-hover:text-olive transition-colors">
                    {y.mobilitiesCount}
                  </span>
                  <div className="w-full max-w-[42px] bg-paper rounded-t-md overflow-hidden flex items-end h-full">
                    <div
                      className="w-full bg-olive/85 group-hover:bg-olive transition-all rounded-t-md"
                      style={{ height: `${heightPct}%` }}
                      title={`${yearLabel(y.academicYear)}: ${t('dashboard.charts.mobilitiesCount', { count: y.mobilitiesCount })} · ${t('dashboard.charts.uniqueAlumni', { count: y.uniqueAlumniCount })}`}
                    />
                  </div>
                  <span className="text-[11px] font-mono text-muted tabular-nums whitespace-nowrap pt-1">
                    {yearLabel(y.academicYear)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Row 3: Program & Study Level Distributions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Programs Breakdown */}
        <section aria-labelledby="programs-title" className="rounded-xl border bg-white p-6 shadow-xs space-y-4">
          <div>
            <h2 id="programs-title" className="text-base font-semibold text-ink">
              {t('dashboard.charts.programs')}
            </h2>
            <p className="text-xs text-muted">{t('dashboard.charts.programsHint')}</p>
          </div>

          <div className="space-y-3 pt-2">
            {stats.programs.map((p) => {
              const colors = PROGRAM_COLORS[p.program] || PROGRAM_COLORS.other;
              return (
                <div key={p.program} className="rounded-xl border bg-paper/50 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">
                      {t(`directory.programs.${p.program}`, { defaultValue: p.program })}
                    </span>
                    <span className="tabular-nums font-semibold text-ink">
                      {p.mobilitiesCount}{' '}
                      <span className="text-xs text-muted font-normal">
                        ({p.percentageOfMobilities.toFixed(1)}%)
                      </span>
                    </span>
                  </div>

                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-white border" aria-hidden="true">
                    <div
                      className={`rounded-full ${colors.bar} transition-all duration-500`}
                      style={{ width: `${p.percentageOfMobilities}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-muted">
                    <span>
                      {t('dashboard.charts.uniqueAlumni', { count: p.uniqueAlumniCount })}
                    </span>
                    <span>
                      {t('dashboard.charts.mobilitiesCount', { count: p.mobilitiesCount })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Study Levels Breakdown */}
        <section aria-labelledby="levels-title" className="rounded-xl border bg-white p-6 shadow-xs space-y-4">
          <div>
            <h2 id="levels-title" className="text-base font-semibold text-ink">
              {t('dashboard.charts.levels')}
            </h2>
            <p className="text-xs text-muted">{t('dashboard.charts.levelsHint')}</p>
          </div>

          <div className="space-y-3 pt-2">
            {stats.levels.map((lvl) => {
              const colors = LEVEL_COLORS[lvl.level] || LEVEL_COLORS.unspecified;
              return (
                <div key={lvl.level} className="rounded-xl border bg-paper/50 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">
                      {t(`directory.levels.${lvl.level}`, { defaultValue: lvl.level })}
                    </span>
                    <span className="tabular-nums font-semibold text-ink">
                      {lvl.mobilitiesCount}{' '}
                      <span className="text-xs text-muted font-normal">
                        ({lvl.percentageOfMobilities.toFixed(1)}%)
                      </span>
                    </span>
                  </div>

                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-white border" aria-hidden="true">
                    <div
                      className={`rounded-full ${colors.bar} transition-all duration-500`}
                      style={{ width: `${lvl.percentageOfMobilities}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-muted">
                    <span>
                      {t('dashboard.charts.uniqueAlumni', { count: lvl.uniqueAlumniCount })}
                    </span>
                    <span>
                      {t('dashboard.charts.mobilitiesCount', { count: lvl.mobilitiesCount })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
