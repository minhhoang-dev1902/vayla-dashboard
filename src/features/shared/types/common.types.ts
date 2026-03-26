export interface Event {
  id: string;
  initials: string;
  color: string;
  name: string;
  status: 'active' | 'pending' | 'draft' | 'closed';
  submissions: number;
  prizePool: string;
  date: string;
}

export interface DashboardStats {
  activeEvents: number;
  totalSubmissions: number;
  settlementPending: number;
  totalUsers: number;
}

export interface Platform {
  id: string;
  name: string;
  logo: string;
  feesCollected: string;
  distributed: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  subItems?: SubNavItem[];
}

export interface SubNavItem {
  id: string;
  label: string;
  path: string;
}
