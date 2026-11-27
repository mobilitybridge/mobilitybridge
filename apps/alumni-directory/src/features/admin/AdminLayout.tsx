import { useTranslation } from 'react-i18next';
import { NavLink, Outlet } from 'react-router';
import LanguageSwitch from '../../LanguageSwitch';
import DemoBanner from '../../DemoBanner';
import { backend } from '../../backend';
import Wordmark from '../../Wordmark';

export default function AdminLayout() {
  const { t } = useTranslation();
  const tab = ({ isActive }: { isActive: boolean }) =>
    `border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
      isActive ? 'border-olive text-ink' : 'border-transparent text-muted hover:text-ink'
    }`;
  return (
    <div className="min-h-screen">
      <DemoBanner />
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-10 gap-y-2 px-6 pt-3">
          <Wordmark />
          <nav className="flex gap-6" aria-label={t('nav.label')}>
            <NavLink to="/admin" end className={tab}>
              {t('nav.directory')}
            </NavLink>
            <NavLink to="/admin/dashboard" className={tab}>
              {t('nav.dashboard')}
            </NavLink>
            <NavLink to="/admin/import" className={tab}>
              {t('nav.import')}
            </NavLink>
          </nav>
          <span className="ms-auto flex gap-2 pb-2">
            <LanguageSwitch />
            <button className="btn-quiet px-3 py-1.5" onClick={() => void backend.signOut()}>
              {t('auth.signOut')}
            </button>
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
