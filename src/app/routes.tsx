import { createBrowserRouter } from 'react-router';
import { RequireAuth } from '../features/auth/RequireAuth';
import LoginPage from '../features/auth/LoginPage';
import Dashboard from '../features/dashboard';
import EventsPage from '../features/events';
import SubmissionsPage from '../features/submissions';
import SettlementPage from '../features/settlement';
import UsersPage from '../features/users';
import TreasuryPage from '../features/treasury';
import RiskPage from '../features/risk';
import AdminPage from '../features/admin';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <RequireAuth />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'events', element: <EventsPage /> },
      { path: 'events/detail', element: <EventsPage /> },
      { path: 'submissions', element: <SubmissionsPage /> },
      { path: 'submissions/detail', element: <SubmissionsPage /> },
      { path: 'settlement', element: <SettlementPage /> },
      { path: 'settlement/finalize', element: <SettlementPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'users/summary', element: <UsersPage /> },
      { path: 'treasury', element: <TreasuryPage /> },
      { path: 'risk', element: <RiskPage /> },
      { path: 'risk/transactions', element: <RiskPage /> },
      { path: 'risk/flags', element: <RiskPage /> },
      { path: 'admin', element: <AdminPage /> },
      { path: 'admin/roles', element: <AdminPage /> },
      { path: 'admin/audit', element: <AdminPage /> },
      { path: 'admin/settings', element: <AdminPage /> },
    ],
  },
]);
