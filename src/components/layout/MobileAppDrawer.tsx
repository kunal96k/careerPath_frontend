import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Download,
  FileCheck2,
  HelpCircle,
  LayoutDashboard,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { lockPageScroll, unlockPageScroll } from '../../utils/scrollLock';
import { BrandLogo } from '../common/BrandLogo';

export interface MobileDrawerSubItem {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}

export interface MobileDrawerSectionItem {
  id: string;
  label: string;
  description: string;
  icon: typeof LayoutDashboard;
  section?: 'main' | 'system';
  active?: boolean;
  badgeCount?: number;
  subItems?: MobileDrawerSubItem[];
  onAction?: () => void;
}

interface MobileAppDrawerProps {
  isOpen: boolean;
  unreadNotificationCount: number;
  onClose: () => void;
  onOpenAppDownload: () => void;
  onOpenAccountSettings: () => void;
  onOpenHelpSupport: () => void;
  /** Optional custom role-based drawer content (used by Admin while preserving Student defaults untouched) */
  customSubtitle?: string;
  customItems?: MobileDrawerSectionItem[];
  expandedItemIds?: string[];
  onToggleExpandItem?: (id: string) => void;
}

interface DrawerActionItem {
  id: string;
  label: string;
  description: string;
  icon: typeof LayoutDashboard;
  path?: string;
  badgeCount?: number;
  onAction: () => void;
}

export function MobileAppDrawer({
  isOpen,
  unreadNotificationCount,
  onClose,
  onOpenAppDownload,
  onOpenAccountSettings,
  onOpenHelpSupport,
  customSubtitle,
  customItems,
  expandedItemIds = [],
  onToggleExpandItem,
}: MobileAppDrawerProps) {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    lockPageScroll();
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      unlockPageScroll();
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const goTo = (path: string) => {
    navigate(path);
    onClose();
  };

  const defaultStudentItems: DrawerActionItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      description: 'Placement stats, activity & upcoming interviews',
      icon: LayoutDashboard,
      path: '/dashboard',
      onAction: () => goTo('/dashboard'),
    },
    {
      id: 'jobs',
      label: 'Jobs',
      description: 'View jobs assigned by Placement Cell & apply',
      icon: Briefcase,
      path: '/jobs',
      onAction: () => goTo('/jobs'),
    },
    {
      id: 'applications',
      label: 'My Applications',
      description: 'Track recruitment stages, timelines & offers',
      icon: FileCheck2,
      path: '/applications',
      onAction: () => goTo('/applications'),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      description: 'Interview schedules, job alerts & notices',
      icon: Bell,
      path: '/notifications',
      badgeCount: unreadNotificationCount,
      onAction: () => goTo('/notifications'),
    },
    {
      id: 'profile',
      label: 'My Profile',
      description: 'Manage personal info, skills, projects & resume',
      icon: User,
      path: '/profile',
      onAction: () => goTo('/profile'),
    },
    {
      id: 'download-app',
      label: 'Download Mobile App',
      description: 'Get CareerPath by TechnoKraft Android app (v1.0.0)',
      icon: Download,
      onAction: () => {
        onClose();
        onOpenAppDownload();
      },
    },
    {
      id: 'account-settings',
      label: 'Account Settings',
      description: 'Notification preferences & security settings',
      icon: Settings,
      onAction: () => {
        onClose();
        onOpenAccountSettings();
      },
    },
    {
      id: 'help-support',
      label: 'Help & Support',
      description: 'TechnoKraft placement cell contact & FAQs',
      icon: HelpCircle,
      onAction: () => {
        onClose();
        onOpenHelpSupport();
      },
    },
  ];

  const mainCustomItems = customItems?.filter((item) => item.section !== 'system') ?? [];
  const systemCustomItems = customItems?.filter((item) => item.section === 'system') ?? [];

  const renderCustomCard = (item: MobileDrawerSectionItem) => {
    const Icon = item.icon;
    const hasSubItems = Boolean(item.subItems && item.subItems.length > 0);
    const isExpanded = hasSubItems && expandedItemIds.includes(item.id);
    const active = Boolean(item.active);

    return (
      <div
        key={item.id}
        className={`rounded-2xl border overflow-hidden transition-colors ${
          active
            ? 'border-indigo-200 bg-indigo-50/60'
            : 'border-slate-200/80 bg-slate-50/70'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            if (hasSubItems && onToggleExpandItem) {
              onToggleExpandItem(item.id);
            } else if (item.onAction) {
              item.onAction();
            }
          }}
          aria-expanded={hasSubItems ? isExpanded : undefined}
          aria-current={!hasSubItems && active ? 'page' : undefined}
          className="w-full flex items-center justify-between gap-3 p-3.5 text-left hover:bg-indigo-50/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-white shadow-2xs ${
                active
                  ? 'border-indigo-200 text-indigo-600'
                  : 'border-slate-200/80 text-indigo-600'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p
                className={`text-sm font-bold truncate ${
                  active ? 'text-indigo-700' : 'text-slate-900'
                }`}
              >
                {item.label}
              </p>
              <p className="text-xs text-slate-500 truncate mt-0.5">{item.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
              <span className="inline-flex min-w-[22px] h-[22px] items-center justify-center rounded-full bg-indigo-600 px-1.5 font-mono text-[11px] font-bold text-white tabular-nums">
                {item.badgeCount}
              </span>
            )}
            {hasSubItems ? (
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                  isExpanded ? 'rotate-180 text-indigo-600' : ''
                }`}
                aria-hidden="true"
              />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            )}
          </div>
        </button>

        {hasSubItems && (
          <div
            aria-hidden={!isExpanded}
            className={`grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-out ${
              isExpanded
                ? 'grid-rows-[1fr] opacity-100 visible'
                : 'grid-rows-[0fr] opacity-0 invisible pointer-events-none'
            }`}
          >
            <div className="overflow-hidden">
              <ul
                role="list"
                aria-label={`${item.label} submenu`}
                className="border-t border-slate-200/70 bg-white/80 px-3 py-2 flex flex-col gap-1"
              >
                {item.subItems!.map((sub) => (
                  <li key={sub.id} className="w-full">
                    <button
                      type="button"
                      tabIndex={isExpanded ? 0 : -1}
                      onClick={sub.onSelect}
                      aria-current={sub.active ? 'page' : undefined}
                      className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                        sub.active
                          ? 'bg-indigo-50 text-indigo-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="block truncate">{sub.label}</span>
                      <ChevronRight
                        className={`h-3.5 w-3.5 shrink-0 ${
                          sub.active ? 'text-indigo-500' : 'text-slate-300'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    );
  };

  return createPortal(
    <div
      id="mobile-app-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="CareerPath by TechnoKraft quick menu drawer"
      className="lg:hidden fixed inset-0 z-50 flex items-end justify-center"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom Sheet Panel */}
      <div className="relative z-10 w-full max-w-xl max-h-[85vh] flex flex-col rounded-t-[26px] bg-white shadow-[0_-14px_44px_rgba(15,23,42,0.2)] pb-[env(safe-area-inset-bottom)]">
        {/* Grab Handle */}
        <div className="flex justify-center pt-3 pb-1.5 shrink-0" aria-hidden="true">
          <span className="h-1.5 w-11 rounded-full bg-slate-300/90" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-1 pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo
              sizeClass="h-10 w-10"
              radiusClass="rounded-xl"
              alt="CareerPath by TechnoKraft logo"
            />
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-slate-900 leading-tight">
                CareerPath <span className="font-medium text-indigo-600">by TechnoKraft</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                {customSubtitle ??
                  'Open any module below to explore, apply, or manage your profile.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close app menu drawer"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Stacked Card List (Matching Student Bottom Sheet Style) */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-2.5">
          {customItems ? (
            <>
              {mainCustomItems.map(renderCustomCard)}
              {systemCustomItems.length > 0 && (
                <div className="pt-2.5 mt-2.5 border-t border-slate-200/80 space-y-2.5">
                  <p className="px-1 text-[11px] font-semibold text-slate-400">System</p>
                  {systemCustomItems.map(renderCustomCard)}
                </div>
              )}
            </>
          ) : (
            defaultStudentItems.map((item) => {
              const Icon = item.icon;
              const active = Boolean(item.path && location.pathname.startsWith(item.path));

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onAction}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-indigo-200 bg-indigo-50/60'
                      : 'border-slate-200/80 bg-slate-50/70 hover:bg-indigo-50/40 hover:border-indigo-200/70'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-white shadow-2xs ${
                        active
                          ? 'border-indigo-200 text-indigo-600'
                          : 'border-slate-200/80 text-indigo-600'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{item.label}</p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{item.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                      <span className="inline-flex min-w-[22px] h-[22px] items-center justify-center rounded-full bg-indigo-600 px-1.5 font-mono text-[11px] font-bold text-white tabular-nums">
                        {item.badgeCount}
                      </span>
                    )}
                    <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Sheet Footer */}
        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
          <span>CareerPath by TechnoKraft</span>
          <span className="font-mono tabular-nums">v1.0.0</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
