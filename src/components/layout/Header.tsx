import { ChevronRight, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { DashboardStudent } from '../../data/dashboardMockData';
import type { StudentNotification } from '../../data/notificationsMockData';
import { BrandLogo } from '../common/BrandLogo';
import { NotificationDropdown } from '../dropdowns/NotificationDropdown';
import { ProfileDropdown } from '../dropdowns/ProfileDropdown';

interface HeaderProps {
  pageTitle: string;
  breadcrumbLabel: string;
  student: DashboardStudent;
  notifications: StudentNotification[];
  unreadNotificationCount: number;
  onOpenAppDownload: () => void;
  onSelectNotification: (notification: StudentNotification) => void;
  onMarkAllNotificationsRead: () => void;
  onViewAllNotifications: () => void;
  onOpenViewProfile: () => void;
  onOpenAccountSettings: () => void;
  onOpenChangePassword?: () => void;
  onOpenSessions?: () => void;
  onOpenHelpSupport: () => void;
}

export function Header({
  pageTitle,
  breadcrumbLabel,
  student,
  notifications,
  unreadNotificationCount,
  onOpenAppDownload,
  onSelectNotification,
  onMarkAllNotificationsRead,
  onViewAllNotifications,
  onOpenViewProfile,
  onOpenAccountSettings,
  onOpenChangePassword,
  onOpenSessions,
  onOpenHelpSupport,
}: HeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200/90">
      <div className="h-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {/* Mobile & Tablet Brand Mark (replaces hamburger sidebar trigger) */}
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            aria-label="Go to CareerPath Dashboard"
            className="lg:hidden inline-flex shrink-0 items-center justify-center rounded-xl cursor-pointer"
          >
            <BrandLogo
              sizeClass="h-9 w-9"
              radiusClass="rounded-xl"
              alt="CareerPath logo"
            />
          </button>

          <div className="min-w-0">
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <span className="whitespace-nowrap">CareerPath</span>
              <ChevronRight className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="truncate">{breadcrumbLabel}</span>
            </div>
            <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
              {pageTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* App Download Trigger beside Bell Icon (Desktop only) */}
          <button
            type="button"
            onClick={onOpenAppDownload}
            aria-label="Download CareerPath mobile app"
            title="Download CareerPath App"
            className="hidden lg:inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 text-slate-600 hover:bg-indigo-50/60 hover:border-indigo-200 hover:text-indigo-700 transition-colors cursor-pointer"
          >
            <Download className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold whitespace-nowrap">Get App</span>
          </button>

          <NotificationDropdown
            notifications={notifications}
            unreadCount={unreadNotificationCount}
            onSelectNotification={onSelectNotification}
            onMarkAllRead={onMarkAllNotificationsRead}
            onViewAllNotifications={onViewAllNotifications}
          />

          <ProfileDropdown
            student={student}
            onOpenViewProfile={onOpenViewProfile}
            onOpenAccountSettings={onOpenAccountSettings}
            onOpenChangePassword={onOpenChangePassword}
            onOpenSessions={onOpenSessions}
            onOpenHelpSupport={onOpenHelpSupport}
          />
        </div>
      </div>
    </header>
  );
}
