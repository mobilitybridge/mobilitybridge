import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { backend } from '../../backend';
import DashboardCharts from './DashboardCharts';
import DashboardMetrics from './DashboardMetrics';
import { calculateDashboardStats, type DashboardStatsData } from './dashboardStats';

export default function DashboardPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const alumni = await backend.listAlumni();
      setStats(calculateDashboardStats(alumni));
    } catch (err) {
      console.error('Loading the dashboard failed', err);
      setError(t('import.errors.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStats();
  }, []);

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-ink">{t('dashboard.title')}</h1>
        <p className="text-sm text-muted">{t('dashboard.subtitle')}</p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="rounded-xl border bg-white p-12 text-center shadow-xs" data-testid="dashboard-loading">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-olive border-t-transparent mb-3" />
          <p className="text-sm text-muted">{t('common.loading')}</p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-xl border border-error/30 bg-error-tint p-6 text-center text-error shadow-xs" data-testid="dashboard-error">
          <p className="font-semibold">{error}</p>
          <button type="button" onClick={() => void loadStats()} className="btn-quiet mt-4 text-xs">
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Loaded Content */}
      {!loading && !error && stats && (
        <div className="space-y-8">
          <DashboardMetrics metrics={stats.metrics} />
          <DashboardCharts stats={stats} />
        </div>
      )}
    </div>
  );
}
