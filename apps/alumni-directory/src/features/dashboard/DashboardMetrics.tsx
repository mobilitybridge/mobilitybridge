import { useTranslation } from 'react-i18next';
import type { DashboardMetrics as MetricsData } from './dashboardStats';

interface DashboardMetricsProps {
  metrics: MetricsData;
}

export default function DashboardMetrics({ metrics }: DashboardMetricsProps) {
  const { t } = useTranslation();

  const cards = [
    {
      title: t('dashboard.metrics.alumni'),
      value: metrics.totalAlumni,
      hint: t('dashboard.metrics.alumniHint'),
      color: 'text-olive',
      bgColor: 'bg-olive-tint/40',
      borderColor: 'border-olive/30',
      icon: (
        <svg className="size-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      title: t('dashboard.metrics.mobilities'),
      value: metrics.totalMobilities,
      hint: t('dashboard.metrics.mobilitiesHint'),
      color: 'text-same',
      bgColor: 'bg-same-tint/40',
      borderColor: 'border-same/30',
      icon: (
        <svg className="size-6 text-same" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: t('dashboard.metrics.countries'),
      value: metrics.totalHostCountries,
      hint: t('dashboard.metrics.countriesHint'),
      color: 'text-decide',
      bgColor: 'bg-decide-tint/40',
      borderColor: 'border-decide-bar/30',
      icon: (
        <svg className="size-6 text-decide" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      title: t('dashboard.metrics.universities'),
      value: metrics.totalHomeUniversities,
      hint: t('dashboard.metrics.universitiesHint'),
      color: 'text-ink',
      bgColor: 'bg-paper',
      borderColor: 'border-line',
      icon: (
        <svg className="size-6 text-ink" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="dashboard-metrics">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className={`flex items-start justify-between rounded-xl border bg-white p-5 shadow-xs transition-shadow hover:shadow-md ${card.borderColor}`}
          data-testid={`metric-card-${idx}`}
        >
          <div className="space-y-1">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{card.title}</dt>
            <dd className={`text-3xl font-extrabold tabular-nums ${card.color}`}>{card.value}</dd>
            <p className="text-xs text-muted">{card.hint}</p>
          </div>
          <div className={`rounded-xl p-3 ${card.bgColor}`} aria-hidden="true">
            {card.icon}
          </div>
        </div>
      ))}
    </div>
  );
}
