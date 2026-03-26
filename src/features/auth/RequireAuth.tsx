import { Navigate, Outlet, useLocation } from 'react-router';
import { Layout } from '../shared/components/Layout';
import { getStoredToken } from '@/lib/api/client';

/** Wraps child routes: redirect to `/login` when no JWT. */
export function RequireAuth() {
  const location = useLocation();
  const token = getStoredToken();

  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}
