import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation } from 'react-router';
import { backend, type SessionUser } from '../backend';

/** undefined while loading, null when signed out. */
export function useUser(): SessionUser | null | undefined {
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined);
  useEffect(() => {
    void backend.getUser().then(setUser);
    return backend.onUserChange(setUser);
  }, []);
  return user;
}

/** Where to go after signing in: the admin page that sent you to the login, or the admin home. */
export function afterLoginPath(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  const isAdminPage = typeof from === 'string' && /^\/admin(\/[\w-]+)*$/.test(from) && from !== '/admin/login';
  return isAdminPage ? from : '/admin';
}

/** Shows its children only to signed-in NEO admins. The database enforces the same rule. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const user = useUser();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    if (!user) return;
    void backend.isAdmin().then(setIsAdmin);
  }, [user]);

  if (user === null) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (user === undefined || isAdmin === undefined) return <p className="p-8 text-muted">{t('common.loading')}</p>;
  if (!isAdmin) {
    return (
      <div className="p-8">
        <p>{t('auth.notAdmin')}</p>
        <button className="btn-quiet mt-4" onClick={() => void backend.signOut()}>
          {t('auth.signOut')}
        </button>
      </div>
    );
  }
  return children;
}
