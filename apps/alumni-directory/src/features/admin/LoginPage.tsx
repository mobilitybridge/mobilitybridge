import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation } from 'react-router';
import LanguageSwitch from '../../LanguageSwitch';
import DemoBanner from '../../DemoBanner';
import { backend, isDemo } from '../../backend';
import { afterLoginPath, useUser } from '../../lib/auth';
import { OliveMark } from '../../Wordmark';

export default function LoginPage() {
  const { t } = useTranslation();
  const user = useUser();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={afterLoginPath(location.state)} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFailed(!(await backend.signIn(email, password)));
    setBusy(false);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DemoBanner />
      <div className="grid flex-1 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <aside className="relative hidden overflow-hidden bg-olive p-12 text-white md:flex md:flex-col md:justify-end">
          <OliveMark className="absolute -end-16 -top-10 size-96 text-white opacity-10" />
          <OliveMark className="mb-6 size-12 text-white" />
          <h1 className="text-3xl font-semibold leading-snug">{t('app.title')}</h1>
          <p className="mt-2 max-w-sm text-white/80">{t('auth.tagline')}</p>
          <p className="mt-10 text-sm text-white/70">{t('app.org')}</p>
        </aside>
        <div className="flex items-center justify-center p-6">
          <form onSubmit={submit} className="w-full max-w-sm space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{t('auth.title')}</h2>
                <p className="text-sm text-muted">{t('auth.intro')}</p>
              </div>
              <LanguageSwitch />
            </div>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">{t('auth.email')}</span>
              <input type="email" required dir="ltr" autoComplete="username" value={email}
                onChange={(e) => setEmail(e.target.value)} className="field" />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">{t('auth.password')}</span>
              <input type="password" required dir="ltr" autoComplete="current-password" value={password}
                onChange={(e) => setPassword(e.target.value)} className="field" />
            </label>
            {failed && (
              <p className="rounded-md bg-error-tint px-3 py-2 text-sm text-error" role="alert">
                {t('auth.failed')}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
              {busy ? t('auth.signingIn') : t('auth.signIn')}
            </button>
            {isDemo && <p className="text-sm text-muted">{t('demo.signInHint')}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
