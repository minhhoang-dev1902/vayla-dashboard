import {
  LayoutDashboard,
  Calendar,
  ListChecks,
  CheckCircle,
  Users,
  Wallet,
  ShieldAlert,
  Settings,
  LogOut,
  Zap,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import { cn } from '../../../lib/utils';
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/app/components/ui/sidebar';
import { clearCredentials } from '@/lib/api/client';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path: string;
  subItems?: { id: string; label: string; path: string }[];
}

const navigationItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/',
  },
  {
    id: 'events',
    label: 'Active Events',
    icon: Calendar,
    path: '/events',
    subItems: [
      { id: 'event-list', label: 'Event List', path: '/events' },
      { id: 'event-detail', label: 'Event Detail', path: '/events/detail' },
    ],
  },
  {
    id: 'submissions',
    label: 'Total Submissions',
    icon: ListChecks,
    path: '/submissions',
    subItems: [
      { id: 'submission-list', label: 'Submission List', path: '/submissions' },
      { id: 'submission-detail', label: 'Submission Detail', path: '/submissions/detail' },
    ],
  },
  {
    id: 'settlement',
    label: 'Settlement Pending',
    icon: CheckCircle,
    path: '/settlement',
    subItems: [
      { id: 'result-finalize', label: 'Result Finalize', path: '/settlement/finalize' },
    ],
  },
  {
    id: 'users',
    label: 'Users',
    icon: Users,
    path: '/users',
    subItems: [
      { id: 'user-list', label: 'User List', path: '/users' },
      { id: 'user-summary', label: 'User Summary', path: '/users/summary' },
    ],
  },
  {
    id: 'treasury',
    label: 'Treasury',
    icon: Wallet,
    path: '/treasury',
    subItems: [
      { id: 'asset-overview', label: 'Asset Overview', path: '/treasury' },
    ],
  },
  {
    id: 'risk',
    label: 'Risk / Monitoring',
    icon: ShieldAlert,
    path: '/risk',
    subItems: [
      { id: 'failed-transactions', label: 'Failed Transactions', path: '/risk/transactions' },
      { id: 'risk-flags', label: 'Risk Flags', path: '/risk/flags' },
    ],
  },
  {
    id: 'admin',
    label: 'Admin / Settings',
    icon: Settings,
    path: '/admin',
    subItems: [
      { id: 'admins-roles', label: 'Admins & Roles', path: '/admin/roles' },
      { id: 'audit-log', label: 'Audit Log', path: '/admin/audit' },
      { id: 'system-settings', label: 'System Settings', path: '/admin/settings' },
    ],
  },
];

/** Khi sidebar thu gọn (icon rail): chỉ icon, ẩn chữ; icon nhỏ gọn + padding trong ô */
const menuIconCollapsed = cn(
  'group-data-[collapsible=icon]:!h-9 group-data-[collapsible=icon]:!w-9 group-data-[collapsible=icon]:!min-h-0',
  'group-data-[collapsible=icon]:shrink-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0',
  'group-data-[collapsible=icon]:!p-1.5',
  'group-data-[collapsible=icon]:[&>span]:hidden',
  'group-data-[collapsible=icon]:[&>svg]:!size-4'
);

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActiveRoute = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <ShadcnSidebar
      collapsible="icon"
      className="border-[#1a7a5e]/30 [&_[data-sidebar=sidebar]]:bg-[#0d2318] [&_[data-sidebar=sidebar]]:text-white"
    >
      <SidebarHeader className="gap-0 border-0 p-4 group-data-[collapsible=icon]:px-3 group-data-[collapsible=icon]:py-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-md outline-hidden ring-[#2ec99e] transition-opacity hover:opacity-90 focus-visible:ring-2 group-data-[collapsible=icon]:justify-center"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2ec99e] group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:w-9">
            <Zap
              className="h-6 w-6 text-white group-data-[collapsible=icon]:h-[18px] group-data-[collapsible=icon]:w-[18px]"
              fill="white"
            />
          </div>
          <span className="truncate text-lg font-bold tracking-wide group-data-[collapsible=icon]:hidden">
            VAYLA ARENA
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="min-h-0 px-2 group-data-[collapsible=icon]:px-3 group-data-[collapsible=icon]:py-2">
        <SidebarMenu className="gap-0.5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = isActiveRoute(item.path);

            return (
              <SidebarMenuItem
                key={item.id}
                className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
              >
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={item.label}
                  size="lg"
                  className={cn(
                    menuIconCollapsed,
                    'h-11 text-[#c9e4d8] hover:bg-[#2ec99e]/10 hover:text-white [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-[#2ec99e]',
                    isActive &&
                      'bg-gradient-to-r from-[#1a7a5e] to-[#0f5e47] font-medium text-white shadow-lg hover:text-white data-[active=true]:bg-gradient-to-r data-[active=true]:from-[#1a7a5e] data-[active=true]:to-[#0f5e47] [&>svg]:text-white'
                  )}
                >
                  <Link to={item.path}>
                    <Icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>

                {item.subItems && item.subItems.length > 0 && (
                  <SidebarMenuSub className="mx-2 border-[#1a7a5e]/40 px-2">
                    {item.subItems.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.id}>
                        <SidebarMenuSubButton
                          asChild
                          isActive={location.pathname === subItem.path}
                          size="md"
                          className={cn(
                            'text-[13px] text-[#7ab89a] hover:bg-[#2ec99e]/10 hover:text-white',
                            location.pathname === subItem.path && 'text-[#2ec99e]'
                          )}
                        >
                          <Link to={subItem.path}>- {subItem.label}</Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="border-t border-[#1a7a5e]/30 p-2 group-data-[collapsible=icon]:p-3">
        <SidebarMenu className="group-data-[collapsible=icon]:items-center">
          <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
            <SidebarMenuButton
              type="button"
              tooltip="Log out"
              size="lg"
              className={cn(
                menuIconCollapsed,
                'h-11 text-[#7ab89a] hover:bg-[#2ec99e]/10 hover:text-white [&>svg]:size-5 [&>svg]:shrink-0'
              )}
              onClick={() => {
                clearCredentials();
                navigate('/login', { replace: true });
              }}
            >
              <LogOut />
              <span>Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </ShadcnSidebar>
  );
}
