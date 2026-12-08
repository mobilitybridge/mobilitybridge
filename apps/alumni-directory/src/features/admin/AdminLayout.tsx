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
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 pt-3 sm:flex sm:flex-wrap sm:gap-x-8 sm:px-6">
          <Wordmark />
          <span className="flex justify-self-end gap-2 pb-2 sm:order-3 sm:ms-auto">
            <LanguageSwitch />
            <button className="btn-quiet px-3 py-1.5" onClick={() => void backend.signOut()}>
              {t('auth.signOut')}
            </button>
          </span>
          <nav className="col-span-2 -mx-4 flex gap-5 overflow-x-auto px-4 sm:order-2 sm:mx-0 sm:gap-6 sm:px-0" aria-label={t('nav.label')}>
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
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
