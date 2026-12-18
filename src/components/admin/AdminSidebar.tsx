import {
  Award,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Megaphone,
  Settings,
  Users,
} from 'lucide-react';
import {
  ADMIN_SIDEBAR_NAV_ITEMS,
  type AdminNavId,
  type AdminNavItem,
  type AdminSubmenuItem,
  type AdminUserProfile,
} from '../../data/adminDashboardMockData';
import { isParentNavActive } from '../../utils/adminDashboardHelpers';
import { BrandLogo } from '../common/BrandLogo';

interface AdminSidebarProps {
  activeNavId: AdminNavId;
  activeSubmenuId: string | null;
  expandedNavIds: AdminNavId[];
  collapsed: boolean;
  unreadNotifications: number;
  adminProfile: AdminUserProfile;
  onToggleCollapse: () => void;
  onToggleExpand: (navId: AdminNavId) => void;
  onSelectParentItem: (item: AdminNavItem) => void;
  onSelectSubmenuItem: (parent: AdminNavItem, submenu: AdminSubmenuItem) => void;
  onOpenAdminProfile: () => void;
}

export const ADMIN_NAV_ICONS: Record<AdminNavId, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  students: Users,
  companies: Building2,
  jobs: Briefcase,
  applications: FileText,
  interviews: CalendarClock,
  placements: Award,
  announcements: Megaphone,
  reports: BarChart3,
  notifications: Bell,
  settings: Settings,
  help: HelpCircle,
};

export function AdminSidebar({
  activeNavId,
  activeSubmenuId,
  expandedNavIds,
  collapsed,
  unreadNotifications,
  adminProfile,
  onToggleCollapse,
  onToggleExpand,
  onSelectParentItem,
  onSelectSubmenuItem,
  onOpenAdminProfile,
}: AdminSidebarProps) {
  const mainItems = ADMIN_SIDEBAR_NAV_ITEMS.filter((item) => item.section === 'main');
  const systemItems = ADMIN_SIDEBAR_NAV_ITEMS.filter((item) => item.section === 'system');

  const handleParentClick = (item: AdminNavItem) => {
    const hasSubmenus = Boolean(item.submenus && item.submenus.length > 0);
    if (!hasSubmenus) {
      onSelectParentItem(item);
      return;
    }

    if (collapsed) {
      onToggleCollapse();
      if (!expandedNavIds.includes(item.id)) {
        onToggleExpand(item.id);
      }
      return;
    }

    onToggleExpand(item.id);
  };

  return (
    <aside
      aria-label="Desktop navigation sidebar"
      data-testid="admin-desktop-sidebar"
      className={`hidden lg:flex flex-col shrink-0 sticky top-0 z-[35] h-screen bg-white border-r border-slate-200/90 transition-[width] duration-200 ${
        collapsed ? 'w-[76px]' : 'w-[256px]'
      }`}
    >
      {/* Brand Header (Exact Student Sidebar Parity) */}
      <div
        className={`relative h-16 shrink-0 flex items-center border-b border-slate-200/80 ${
          collapsed ? 'justify-center px-2' : 'justify-between gap-1.5 px-3.5'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            const dashboardItem = mainItems[0];
            if (dashboardItem?.submenus?.[0]) {
              onSelectSubmenuItem(dashboardItem, dashboardItem.submenus[0]);
            }
          }}
          aria-label="CareerPath Admin Dashboard"
          className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
        >
          <BrandLogo
            sizeClass="h-9 w-9"
            radiusClass="rounded-xl"
            alt="CareerPath logo"
          />
          {!collapsed && (
            <span className="inline-flex flex-col items-stretch justify-center min-w-0">
              <span className="block font-brand text-[15.5px] font-extrabold uppercase tracking-[0.06em] -mr-[0.06em] leading-none text-[#152554] dark:text-slate-50 whitespace-nowrap text-left">
                CAREERPATH
              </span>
              <span className="mt-1 block font-brand text-[6.5px] font-semibold uppercase tracking-[0.04em] [word-spacing:0.14em] leading-none text-[#152554]/80 dark:text-slate-300 whitespace-nowrap text-left">
                STUDENT CAREER &amp; PLACEMENT
              </span>
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className={
            collapsed
              ? 'absolute -right-3 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer'
              : 'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer'
          }
        >
          {collapsed ? (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Main & System Navigation with Expandable Submenus */}
      <nav aria-label="Admin portal sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        <div className="space-y-1">
          {mainItems.map((item) => {
            const Icon = ADMIN_NAV_ICONS[item.id];
            const hasSubmenus = Boolean(item.submenus && item.submenus.length > 0);
            const isExpanded = !collapsed && hasSubmenus && expandedNavIds.includes(item.id);
            const isParentActive = isParentNavActive(item, activeNavId, activeSubmenuId);

            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => handleParentClick(item)}
                  aria-expanded={hasSubmenus ? isExpanded : undefined}
                  aria-current={!hasSubmenus && isParentActive ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isParentActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  } ${collapsed ? 'justify-center px-2' : 'justify-between'}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 ${
                        isParentActive ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>

                  {!collapsed && hasSubmenus && (
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-indigo-600' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </button>

                {!collapsed && hasSubmenus && item.submenus && (
                  <div
                    aria-hidden={!isExpanded}
                    className={`grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-out ${
                      isExpanded
                        ? 'grid-rows-[1fr] opacity-100 visible mt-1'
                        : 'grid-rows-[0fr] opacity-0 invisible mt-0 pointer-events-none'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <ul
                        role="list"
                        aria-label={`${item.label} submenu`}
                        className="ml-5 pl-3 border-l border-slate-200/80 flex flex-col gap-1 py-0.5"
                      >
                        {item.submenus.map((submenu) => {
                          const isSubActive = activeSubmenuId === submenu.id;
                          return (
                            <li key={submenu.id} className="w-full">
                              <button
                                type="button"
                                tabIndex={isExpanded ? 0 : -1}
                                onClick={() => onSelectSubmenuItem(item, submenu)}
                                aria-current={isSubActive ? 'page' : undefined}
                                className={`w-full flex items-center rounded-lg px-2.5 py-2 text-[13px] leading-snug transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                                  isSubActive
                                    ? 'bg-indigo-50/80 text-indigo-700 font-semibold'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                                }`}
                              >
                                <span className="block truncate">{submenu.label}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* System Menu */}
        <div className="border-t border-slate-200/80 pt-3.5 space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[11px] font-semibold text-slate-400">System</p>
          )}
          {systemItems.map((item) => {
            const Icon = ADMIN_NAV_ICONS[item.id];
            const isActive = activeNavId === item.id && !activeSubmenuId;
            const showUnread = item.id === 'notifications' && unreadNotifications > 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectParentItem(item)}
                aria-current={isActive ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                } ${collapsed ? 'justify-center px-2 relative' : 'justify-between'}`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 ${
                      isActive ? 'text-indigo-600' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>

                {!collapsed && showUnread && (
                  <span className="inline-flex min-w-[20px] h-5 items-center justify-center rounded-md bg-indigo-600 px-1.5 font-mono text-[10px] font-semibold text-white tabular-nums shrink-0">
                    {unreadNotifications}
                  </span>
                )}

                {collapsed && showUnread && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-indigo-600"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Sidebar Bottom (Profile + Student Footer Stamp Parity) */}
      <div className="border-t border-slate-200/80 p-3 space-y-2 shrink-0">
        <button
          type="button"
          onClick={onOpenAdminProfile}
          title={collapsed ? `${adminProfile.fullName} — ${adminProfile.roleTitle}` : undefined}
          aria-label={`View admin profile for ${adminProfile.fullName}`}
          className={`w-full flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100/80 transition-colors cursor-pointer ${
            collapsed ? 'justify-center p-2' : 'px-2.5 py-2 text-left'
          }`}
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#172554] text-white font-mono text-xs font-bold">
            {adminProfile.initials}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-slate-900 truncate">
                {adminProfile.fullName}
              </span>
              <span className="block text-[11px] text-slate-500 truncate">
                {adminProfile.roleTitle}
              </span>
            </span>
          )}
        </button>

        {!collapsed && (
          <div className="flex items-center justify-between gap-2 px-2 py-0.5 text-[11px] text-slate-400">
            <span className="truncate font-medium">CareerPath by TechnoKraft</span>
            <span className="font-mono tabular-nums shrink-0">v1.0.0</span>
          </div>
        )}
      </div>
    </aside>
  );
}
