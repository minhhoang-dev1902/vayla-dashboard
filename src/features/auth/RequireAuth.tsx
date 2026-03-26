import { Navigate, Outlet, useLocation } from 'react-router';
import { Layout } from '../shared/components/Layout';
import { getStoredToken } from '@/lib/api/client';

/** Chặn toàn bộ route con: không có JWT thì chuyển về `/login`. */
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
