import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Laptop,
  LogOut,
  Megaphone,
  Settings,
  User,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { AdminUserProfile } from '../../data/adminDashboardMockData';
import type {
  AdminNotificationCategory,
  AdminNotificationRecord,
} from '../../data/adminNotificationsMockData';
import { BrandLogo } from '../common/BrandLogo';
import { NOTIFICATION_CATEGORY_META } from './notifications/notificationCategoryMeta';

interface AdminHeaderProps {
  pageTitle: string;
  breadcrumbLabel: string;
  notifications: AdminNotificationRecord[];
  unreadCount: number;
  adminProfile: AdminUserProfile;
  onOpenAppDownload: () => void;
  onSelectNotification: (notification: AdminNotificationRecord) => void;
  onToggleNotificationRead: (notificationId: string) => void;
  onMarkAllNotificationsRead: () => void;
  onViewAllNotifications: () => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onOpenChangePassword?: () => void;
  onOpenSessions?: () => void;
  onOpenHelpSupport: () => void;
}

const NOTIF_ICON_MAP: Record<AdminNotificationCategory, typeof Bell> = {
  Students: User,
  Applications: FileText,
  Interviews: Calendar,
  Placements: GraduationCap,
  Jobs: Briefcase,
  Announcements: Megaphone,
  System: Settings,
};

export function AdminHeader({
  pageTitle,
  breadcrumbLabel,
  notifications,
  unreadCount,
  adminProfile,
  onOpenAppDownload,
  onSelectNotification,
  onToggleNotificationRead,
  onMarkAllNotificationsRead,
  onViewAllNotifications,
  onOpenProfile,
  onOpenSettings,
  onOpenChangePassword,
  onOpenSessions,
  onOpenHelpSupport,
}: AdminHeaderProps) {
  const navigate = useNavigate();
  const { signOut, activeSessionCount, maxSessionsPerUser } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!notifOpen && !profileOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [notifOpen, profileOpen]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200/90">
      <div className="h-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left Zone (Exact Student Header Parity) */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {/* Mobile & Tablet Brand Mark (matches Student Header — drawer opens from MobileBottomNav) */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Go to CareerPath Admin Dashboard"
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

        {/* Right Zone (Exact Student Header Parity: Get App + Bell + Profile) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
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

          {/* Notification Dropdown (Exact Student NotificationDropdown Styling) */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                setNotifOpen((prev) => !prev);
              }}
              aria-label={
                unreadCount > 0
                  ? `Open notifications (${unreadCount} unread)`
                  : 'Open notifications'
              }
              aria-expanded={notifOpen}
              data-testid="admin-notification-bell"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <Bell className="h-4.5 w-4.5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  data-testid="admin-unread-badge"
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-indigo-600 px-1 font-mono text-[10px] font-semibold text-white tabular-nums"
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="Recent notifications"
                data-testid="admin-notifications-dropdown"
                className="fixed left-3 right-3 top-[70px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[388px] rounded-2xl border border-[#E2E8F0]/90 bg-[#FFFFFF] dark:border-[#334155] dark:bg-[#111827] shadow-[0_20px_48px_-16px_rgba(15,23,42,0.2)] dark:shadow-[0_24px_48px_-12px_rgba(2,6,23,0.75)] overflow-hidden z-40"
              >
                <div className="flex items-center justify-between border-b border-[#E2E8F0]/80 dark:border-[#334155] px-4 py-3">
                  <div>
                    <p className="font-display text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      Notifications
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      data-testid="header-mark-all-read"
                      className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] dark:text-[#60A5FA] dark:hover:text-[#93C5FD] cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <p className="text-xs font-semibold text-[#334155] dark:text-[#F8FAFC]">
                      No notifications
                    </p>
                    <p className="mt-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      You&apos;re all caught up on recent updates.
                    </p>
                  </div>
                ) : (
                  <ul className="max-h-[348px] overflow-y-auto divide-y divide-[#F1F5F9] dark:divide-[#1E293B]">
                    {notifications.map((item) => {
                      const Icon = NOTIF_ICON_MAP[item.category] ?? Bell;
                      const iconBoxClass = (
                        NOTIFICATION_CATEGORY_META[item.category] ??
                        NOTIFICATION_CATEGORY_META.System
                      ).iconBoxClass;
                      return (
                        <li
                          key={item.id}
                          className={`transition-colors ${
                            item.read
                              ? 'bg-[#FFFFFF] hover:bg-[#F8FAFC] dark:bg-[#172033] dark:hover:bg-[#1E293B]'
                              : 'bg-[#EEF2FF]/65 hover:bg-[#EEF2FF] dark:bg-[#1A2742] dark:hover:bg-[#1E293B]'
                          }`}
                        >
                          <div className="flex items-start gap-3 px-4 py-3">
                            <button
                              type="button"
                              onClick={() => {
                                setNotifOpen(false);
                                onSelectNotification(item);
                              }}
                              data-testid={`header-notif-item-${item.id}`}
                              className="flex flex-1 min-w-0 items-start gap-3 text-left cursor-pointer"
                            >
                              <span
                                className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconBoxClass}`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                                    {item.title}
                                  </span>
                                  {!item.read && (
                                    <span
                                      aria-label="Unread"
                                      className="h-2 w-2 rounded-full bg-[#4F46E5] dark:bg-[#3B82F6] shrink-0"
                                    />
                                  )}
                                </span>
                                <span className="mt-0.5 block text-xs text-[#475569] dark:text-[#CBD5E1] line-clamp-2 leading-relaxed">
                                  {item.shortMessage}
                                </span>
                                <span className="mt-1.5 block font-mono text-[11px] text-[#94A3B8] dark:text-[#94A3B8] truncate">
                                  {item.timestampLabel} · {item.category}
                                </span>
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleNotificationRead(item.id);
                              }}
                              data-testid={`header-notif-toggle-${item.id}`}
                              aria-label={
                                item.read
                                  ? `Mark "${item.title}" as unread`
                                  : `Mark "${item.title}" as read`
                              }
                              className="shrink-0 mt-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-[#4F46E5] hover:bg-[#EEF2FF] dark:text-[#60A5FA] dark:hover:bg-[#3B82F6]/15 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {item.read ? 'Mark unread' : 'Mark read'}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="border-t border-[#E2E8F0]/80 bg-[#F8FAFC]/70 dark:border-[#334155] dark:bg-[#0F172A]/80 px-4 py-2.5 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onViewAllNotifications();
                    }}
                    data-testid="header-view-all-notifications"
                    className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] dark:text-[#60A5FA] dark:hover:text-[#93C5FD] cursor-pointer"
                  >
                    View All Notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown (Exact Student ProfileDropdown Styling) */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setProfileOpen((prev) => !prev);
              }}
              aria-label={`Open profile menu for ${adminProfile.fullName}`}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              data-testid="admin-profile-trigger"
              className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white pl-1.5 pr-2.5 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#172554] text-white font-mono text-[11px] font-bold">
                {adminProfile.initials}
              </span>
              <span className="hidden sm:block text-left leading-tight">
                <span className="block text-xs font-semibold text-slate-900">
                  {adminProfile.fullName}
                </span>
                <span className="block font-mono text-[11px] text-slate-500">
                  {adminProfile.employeeId}
                </span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                  profileOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {profileOpen && (
              <div
                role="menu"
                aria-label="Admin account menu"
                className="absolute right-0 mt-2 w-[264px] rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_48px_-16px_rgba(15,23,42,0.2)] overflow-hidden z-40"
              >
                <div className="flex items-center gap-3 border-b border-slate-200/80 p-4 bg-slate-50/60">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#172554] text-white font-mono text-xs font-bold">
                    {adminProfile.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {adminProfile.fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{adminProfile.email}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-indigo-700">
                      {adminProfile.employeeId}
                    </p>
                  </div>
                </div>

                <div className="p-1.5 space-y-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenProfile();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>My Profile</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <Settings className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Account Settings</span>
                  </button>

                  {onOpenChangePassword && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenChangePassword();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      <KeyRound className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <span>Change Password</span>
                    </button>
                  )}

                  {onOpenSessions && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenSessions();
                      }}
                      className="w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Laptop className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        <span>Active Devices</span>
                      </span>
                      <span className="font-mono text-[11px] text-indigo-700 tabular-nums">
                        {activeSessionCount}/{maxSessionsPerUser}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenHelpSupport();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Help &amp; Support</span>
                  </button>
                </div>

                <div className="border-t border-slate-200/80 p-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      void signOut().then(() => navigate('/login', { replace: true }));
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
