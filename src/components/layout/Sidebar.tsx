import {
  Bell,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  HelpCircle,
  LayoutDashboard,
  User,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SIDEBAR_NAV_ITEMS, type SidebarNavItem } from '../../data/dashboardMockData';
import { BrandLogo } from '../common/BrandLogo';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onComingSoon: (label: string) => void;
  onOpenHelpSupport: () => void;
}

const NAV_ICONS: Record<SidebarNavItem['id'], typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  jobs: Briefcase,
  applications: FileCheck2,
  notifications: Bell,
  profile: User,
};

export function Sidebar({
  collapsed,
  onToggleCollapse,
  onComingSoon,
  onOpenHelpSupport,
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (item: SidebarNavItem) => {
    if (item.functional && item.path) {
      navigate(item.path);
    } else {
      onComingSoon(item.label);
    }
  };

  return (
    <aside
      aria-label="Desktop navigation sidebar"
      className={`hidden lg:flex flex-col shrink-0 sticky top-0 z-[35] h-screen bg-white border-r border-slate-200/90 transition-[width] duration-200 ${
        collapsed ? 'w-[76px]' : 'w-[256px]'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`relative h-16 flex items-center border-b border-slate-200/80 ${
          collapsed ? 'justify-center px-2' : 'justify-between gap-1.5 px-3.5'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          aria-label="CareerPath Dashboard"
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
              <span className="mt-1 w-full flex items-center justify-between gap-0.5 font-brand text-[6.3px] font-semibold uppercase leading-none text-[#152554]/80 dark:text-slate-300 whitespace-nowrap">
                <span>STUDENT</span>
                <span>CAREER</span>
                <span>&amp;</span>
                <span>PLACEMENT</span>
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

      {/* Main Navigation */}
      <nav aria-label="Portal sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const Icon = NAV_ICONS[item.id];
          const isActive = Boolean(
            item.functional && item.path && location.pathname.startsWith(item.path)
          );

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item)}
              aria-current={isActive ? 'page' : undefined}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              } ${collapsed ? 'justify-center px-2' : 'justify-between'}`}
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
              {!collapsed && !item.functional && (
                <span className="text-[11px] font-medium text-slate-400 shrink-0">Soon</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Bottom */}
      <div className="border-t border-slate-200/80 p-3 space-y-2">
        <button
          type="button"
          onClick={onOpenHelpSupport}
          title={collapsed ? 'Help & Support' : undefined}
          className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer ${
            collapsed ? 'justify-center px-2' : ''
          }`}
        >
          <HelpCircle className="h-4.5 w-4.5 shrink-0 text-slate-400" aria-hidden="true" />
          {!collapsed && <span className="truncate">Help & Support</span>}
        </button>

        {!collapsed && (
          <div className="flex items-center justify-between gap-2 px-3 py-1 text-[11px] text-slate-400">
            <span className="truncate font-medium">CareerPath by TechnoKraft</span>
            <span className="font-mono tabular-nums shrink-0">v1.0.0</span>
          </div>
        )}
      </div>
    </aside>
  );
}
