import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Eye,
  Inbox,
  Mail,
  MailOpen,
  MoreHorizontal,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { NotificationDetailsModal } from '../../components/admin/notifications/NotificationDetailsModal';
import { NOTIFICATION_CATEGORY_META } from '../../components/admin/notifications/notificationCategoryMeta';
import { useAdminNotifications } from '../../context/AdminNotificationsContext';
import {
  ADMIN_NOTIFICATION_CATEGORIES,
  type AdminNotificationCategory,
  type AdminNotificationRecord,
} from '../../data/adminNotificationsMockData';
import { useNotification } from '../../hooks/useNotification';
import {
  INITIAL_ADMIN_NOTIFICATION_FILTERS,
  computeNotificationSummary,
  filterAdminNotifications,
  type AdminNotificationFilters,
  type NotificationReadFilter,
} from '../../utils/adminNotificationsHelpers';

interface OpenMenuState {
  id: string;
  top: number;
  right: number;
}

export function AdminNotifications() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const notify = useNotification();

  const {
    notifications,
    getNotificationById,
    markAdminInboxRead,
    markAdminInboxUnread,
    toggleAdminInboxRead,
    markAllAdminInboxRead,
    dismissNotification,
  } = useAdminNotifications();

  const [filters, setFilters] = useState<AdminNotificationFilters>(
    INITIAL_ADMIN_NOTIFICATION_FILTERS
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<OpenMenuState | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Support deep linking from header dropdown (?view=<id>)
  const viewParam = searchParams.get('view');
  useEffect(() => {
    if (!viewParam) return;
    const matched = getNotificationById(viewParam);
    if (matched) {
      setSelectedId(matched.id);
      markAdminInboxRead(matched.id);
    }
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('view');
    setSearchParams(nextParams, { replace: true });
  }, [viewParam, getNotificationById, markAdminInboxRead, searchParams, setSearchParams]);

  // Close row actions menu on outside click, Escape, or scroll/resize
  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };
    const handleDismiss = () => setOpenMenu(null);

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleDismiss, true);
    window.addEventListener('resize', handleDismiss);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleDismiss, true);
      window.removeEventListener('resize', handleDismiss);
    };
  }, [openMenu]);

  const summary = useMemo(
    () => computeNotificationSummary(notifications),
    [notifications]
  );

  const filteredNotifications = useMemo(
    () => filterAdminNotifications(notifications, filters),
    [notifications, filters]
  );

  const selectedNotification = useMemo(
    () => (selectedId ? notifications.find((n) => n.id === selectedId) ?? null : null),
    [notifications, selectedId]
  );

  const openMenuRecord = useMemo(
    () => (openMenu ? notifications.find((n) => n.id === openMenu.id) ?? null : null),
    [notifications, openMenu]
  );

  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.category !== 'All' ||
    filters.search.trim().length > 0;

  const handleResetFilters = () => {
    setFilters(INITIAL_ADMIN_NOTIFICATION_FILTERS);
  };

  const handleOpenNotification = (item: AdminNotificationRecord) => {
    if (!item.read) {
      markAdminInboxRead(item.id);
    }
    setSelectedId(item.id);
    setOpenMenu(null);
  };

  const handleMarkAllRead = () => {
    if (summary.unread === 0) return;
    markAllAdminInboxRead();
    notify.success({
      title: 'All Caught Up',
      message: 'All notifications have been marked as read.',
    });
  };

  const handleDismiss = (id: string) => {
    const target = notifications.find((n) => n.id === id);
    dismissNotification(id);
    setOpenMenu(null);
    if (selectedId === id) {
      setSelectedId(null);
    }
    notify.info({
      title: 'Notification Dismissed',
      message: target
        ? `"${target.title}" has been removed from your inbox.`
        : 'Notification removed from your inbox.',
    });
  };

  const handleToggleMenu = (
    event: React.MouseEvent<HTMLButtonElement>,
    id: string
  ) => {
    event.stopPropagation();
    if (openMenu?.id === id) {
      setOpenMenu(null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const menuHeight = 148;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow < menuHeight + 12
        ? Math.max(12, rect.top - menuHeight - 6)
        : rect.bottom + 6;
    const right = Math.max(12, window.innerWidth - rect.right);
    setOpenMenu({ id, top, right });
  };

  const statusTabs: Array<{
    id: NotificationReadFilter;
    label: string;
    count: number;
  }> = [
    { id: 'all', label: 'All', count: summary.total },
    { id: 'unread', label: 'Unread', count: summary.unread },
    { id: 'read', label: 'Read', count: summary.read },
  ];

  return (
    <AdminLayout pageTitle="Notifications" breadcrumbLabel="Notifications">
      <div className="space-y-5 sm:space-y-6">
        {/* 1. Clean Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-[#E2E8F0]/90 dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#111827] px-5 py-4 sm:px-6 sm:py-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#172554] dark:text-[#F8FAFC] tracking-tight leading-snug">
              Notifications
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
              Stay updated with important student activities, applications, interviews,
              placements, and system updates.
            </p>
          </div>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={summary.unread === 0}
              data-testid="inbox-mark-all-read"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#172033] px-4 py-2 text-xs sm:text-sm font-semibold text-[#334155] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] hover:text-[#172554] dark:hover:text-[#FFFFFF] hover:border-[#CBD5E1] dark:hover:border-[#475569] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/40 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap w-full sm:w-auto"
            >
              <CheckCheck
                className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0"
                aria-hidden="true"
              />
              <span>Mark All as Read</span>
            </button>
          </div>
        </div>

        {/* 2. Three Compact Summary Cards */}
        <section
          aria-label="Notification summary"
          className="grid grid-cols-3 gap-2.5 sm:gap-4"
        >
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, status: 'all' }))}
            data-testid="summary-card-total"
            className={`text-left rounded-2xl border bg-[#FFFFFF] dark:bg-[#111827] p-3.5 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/40 transition-colors cursor-pointer ${
              filters.status === 'all'
                ? 'border-[#2563EB]/50 ring-1 ring-[#2563EB]/15 dark:border-[#3B82F6] dark:ring-[#3B82F6]/30'
                : 'border-[#E2E8F0]/90 hover:border-[#CBD5E1] dark:border-[#334155] dark:hover:border-[#475569]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-[#64748B] dark:text-[#CBD5E1] truncate">
                  <span className="sm:hidden">Total</span>
                  <span className="hidden sm:inline">Total Notifications</span>
                </p>
                <p
                  data-testid="summary-count-total"
                  className="mt-1 sm:mt-1.5 font-mono text-xl sm:text-2xl font-bold text-[#172554] dark:text-[#F8FAFC] tabular-nums leading-none"
                >
                  {summary.total}
                </p>
              </div>
              <span
                className="hidden sm:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]"
                aria-hidden="true"
              >
                <Bell className="h-5 w-5" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, status: 'unread' }))}
            data-testid="summary-card-unread"
            className={`text-left rounded-2xl border bg-[#FFFFFF] dark:bg-[#111827] p-3.5 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8]/40 transition-colors cursor-pointer ${
              filters.status === 'unread'
                ? 'border-[#6366F1]/50 ring-1 ring-[#6366F1]/15 dark:border-[#818CF8] dark:ring-[#818CF8]/30'
                : 'border-[#E2E8F0]/90 hover:border-[#CBD5E1] dark:border-[#334155] dark:hover:border-[#475569]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-[#64748B] dark:text-[#CBD5E1] truncate">
                  Unread
                </p>
                <p
                  data-testid="summary-count-unread"
                  className="mt-1 sm:mt-1.5 font-mono text-xl sm:text-2xl font-bold text-[#172554] dark:text-[#F8FAFC] tabular-nums leading-none"
                >
                  {summary.unread}
                </p>
              </div>
              <span
                className="hidden sm:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5] dark:bg-[#6366F1]/15 dark:text-[#A5B4FC]"
                aria-hidden="true"
              >
                <Inbox className="h-5 w-5" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, status: 'read' }))}
            data-testid="summary-card-read"
            className={`text-left rounded-2xl border bg-[#FFFFFF] dark:bg-[#111827] p-3.5 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34D399]/40 transition-colors cursor-pointer ${
              filters.status === 'read'
                ? 'border-[#10B981]/50 ring-1 ring-[#10B981]/15 dark:border-[#34D399] dark:ring-[#34D399]/30'
                : 'border-[#E2E8F0]/90 hover:border-[#CBD5E1] dark:border-[#334155] dark:hover:border-[#475569]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-[#64748B] dark:text-[#CBD5E1] truncate">
                  Read
                </p>
                <p
                  data-testid="summary-count-read"
                  className="mt-1 sm:mt-1.5 font-mono text-xl sm:text-2xl font-bold text-[#172554] dark:text-[#F8FAFC] tabular-nums leading-none"
                >
                  {summary.read}
                </p>
              </div>
              <span
                className="hidden sm:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669] dark:bg-[#10B981]/15 dark:text-[#34D399]"
                aria-hidden="true"
              >
                <CheckCircle2 className="h-5 w-5" />
              </span>
            </div>
          </button>
        </section>

        {/* 3. Single Organized Filter & Search Toolbar */}
        <section
          aria-label="Filter notifications"
          className="rounded-2xl border border-[#E2E8F0]/90 dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#111827] p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none space-y-3"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            {/* All / Unread / Read segmented control */}
            <div
              role="tablist"
              aria-label="Filter by read status"
              className="inline-flex items-center rounded-xl bg-[#F1F5F9] dark:bg-[#0B1120] border border-transparent dark:border-[#334155]/80 p-1 self-start w-full sm:w-auto"
            >
              {statusTabs.map((tab) => {
                const active = filters.status === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`filter-status-${tab.id}`}
                    onClick={() => setFilters((prev) => ({ ...prev, status: tab.id }))}
                    className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/40 ${
                      active
                        ? 'bg-[#FFFFFF] dark:bg-[#1E293B] text-[#172554] dark:text-[#F8FAFC] shadow-xs dark:ring-1 dark:ring-[#334155]'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active
                          ? 'text-[#2563EB] dark:text-[#60A5FA]'
                          : 'text-[#94A3B8] dark:text-[#64748B]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Category filter + Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8] dark:text-[#94A3B8]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                  }
                  placeholder="Search notification titles and messages..."
                  aria-label="Search notifications"
                  data-testid="notifications-search-input"
                  className="w-full min-h-[40px] rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A] pl-9 pr-8 py-2 text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:focus:ring-[#3B82F6]/30 focus:border-[#2563EB] dark:focus:border-[#3B82F6] [&::-webkit-search-cancel-button]:appearance-none"
                />
                {filters.search && (
                  <button
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-md text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] hover:text-[#334155] dark:hover:text-[#F8FAFC] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    category: e.target.value as 'All' | AdminNotificationCategory,
                  }))
                }
                aria-label="Filter by category"
                data-testid="notifications-category-select"
                className="min-h-[40px] sm:w-[190px] rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A] px-3 py-2 text-xs sm:text-sm font-medium text-[#334155] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:focus:ring-[#3B82F6]/30 focus:border-[#2563EB] dark:focus:border-[#3B82F6] cursor-pointer"
              >
                <option
                  value="All"
                  className="bg-[#FFFFFF] text-[#0F172A] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                >
                  All Categories
                </option>
                {ADMIN_NOTIFICATION_CATEGORIES.map((category) => (
                  <option
                    key={category}
                    value={category}
                    className="bg-[#FFFFFF] text-[#0F172A] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] dark:border-[#1E293B] pt-2.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <p className="font-mono tabular-nums">
              Showing{' '}
              <span className="font-semibold text-[#1E293B] dark:text-[#F8FAFC]">
                {filteredNotifications.length}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-[#1E293B] dark:text-[#F8FAFC]">
                {summary.total}
              </span>{' '}
              notifications
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                data-testid="notifications-reset-filters"
                className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-[#93C5FD] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            )}
          </div>
        </section>

        {/* 4. Notification Inbox List */}
        <section
          aria-label="Notification inbox"
          className="rounded-2xl border border-[#E2E8F0]/90 dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#111827] shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none overflow-hidden"
        >
          {filteredNotifications.length === 0 ? (
            <div
              data-testid="notifications-empty-state"
              className="px-6 py-14 text-center flex flex-col items-center justify-center bg-[#FFFFFF] dark:bg-[#111827]"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1F5F9] dark:bg-[#1E293B] text-[#64748B] dark:text-[#94A3B8] mb-3">
                <BellOff className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm sm:text-base font-bold text-[#172554] dark:text-[#F8FAFC]">
                {notifications.length === 0
                  ? "You're all caught up"
                  : 'No matching notifications'}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] max-w-sm leading-relaxed">
                {notifications.length === 0
                  ? 'All notifications have been cleared. New student, application, interview, and placement updates will appear here.'
                  : 'Try adjusting your status tab, category filter, or search keywords.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#172033] px-4 py-2 text-xs font-semibold text-[#334155] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          ) : (
            <ul
              data-testid="notifications-inbox-list"
              className="divide-y divide-[#F1F5F9] dark:divide-[#334155]/80"
            >
              {filteredNotifications.map((item) => {
                const meta = NOTIFICATION_CATEGORY_META[item.category];
                const CategoryIcon = meta.icon;
                const showRelatedLabel =
                  item.relatedModule &&
                  item.relatedModule.toLowerCase() !== item.category.toLowerCase();

                return (
                  <li
                    key={item.id}
                    data-testid={`inbox-item-${item.id}`}
                    data-read={item.read ? 'true' : 'false'}
                    className={`transition-colors ${
                      item.read
                        ? 'bg-[#FFFFFF] hover:bg-[#F8FAFC] dark:bg-[#172033] dark:hover:bg-[#1E293B]'
                        : 'bg-[#EFF6FF]/60 hover:bg-[#EFF6FF] dark:bg-[#1A2742] dark:hover:bg-[#1E293B]'
                    }`}
                  >
                    <div className="flex items-start gap-3 sm:gap-4 px-4 py-4 sm:px-5 sm:py-4">
                      {/* Clickable main notification body */}
                      <button
                        type="button"
                        onClick={() => handleOpenNotification(item)}
                        data-testid={`inbox-item-open-${item.id}`}
                        className="flex flex-1 min-w-0 items-start gap-3 sm:gap-3.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/40 rounded-xl"
                      >
                        <span
                          className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.iconBoxClass}`}
                          aria-hidden="true"
                        >
                          <CategoryIcon className="h-4.5 w-4.5" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            {!item.read && (
                              <span
                                aria-label="Unread notification"
                                className="h-2 w-2 rounded-full bg-[#2563EB] dark:bg-[#3B82F6] shrink-0"
                              />
                            )}
                            <span
                              className={`text-sm leading-snug truncate ${
                                item.read
                                  ? 'font-medium text-[#1E293B] dark:text-[#E2E8F0]'
                                  : 'font-semibold text-[#172554] dark:text-[#F8FAFC]'
                              }`}
                            >
                              {item.title}
                            </span>
                          </span>

                          <span className="mt-1 block text-xs sm:text-[13px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed line-clamp-2">
                            {item.shortMessage}
                          </span>

                          <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[#64748B] dark:text-[#94A3B8]">
                            <span className="font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                              {item.timestampLabel}
                            </span>
                            <span
                              className="text-[#CBD5E1] dark:text-[#475569]"
                              aria-hidden="true"
                            >
                              ·
                            </span>
                            <span className={`font-medium ${meta.textClass}`}>
                              {item.category}
                            </span>
                            {showRelatedLabel && (
                              <>
                                <span
                                  className="text-[#CBD5E1] dark:text-[#475569]"
                                  aria-hidden="true"
                                >
                                  ·
                                </span>
                                <span className="text-[#64748B] dark:text-[#94A3B8] truncate">
                                  {item.relatedModule}
                                </span>
                              </>
                            )}
                            <span
                              className="text-[#CBD5E1] dark:text-[#475569]"
                              aria-hidden="true"
                            >
                              ·
                            </span>
                            <span
                              className={
                                item.read
                                  ? 'text-[#94A3B8] dark:text-[#94A3B8] font-medium'
                                  : 'text-[#2563EB] dark:text-[#60A5FA] font-semibold'
                              }
                            >
                              {item.read ? 'Read' : 'Unread'}
                            </span>
                          </span>
                        </span>
                      </button>

                      {/* More actions menu trigger */}
                      <div className="shrink-0 flex items-center">
                        <button
                          type="button"
                          onClick={(event) => handleToggleMenu(event, item.id)}
                          aria-label={`More actions for ${item.title}`}
                          aria-haspopup="menu"
                          aria-expanded={openMenu?.id === item.id}
                          data-testid={`inbox-item-menu-${item.id}`}
                          className="inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#263348] hover:text-[#1E293B] dark:hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/40 transition-colors cursor-pointer"
                        >
                          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Fixed-position Row More Actions Popover (never clipped by container) */}
      {openMenu && openMenuRecord && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`Actions for ${openMenuRecord.title}`}
          data-testid="inbox-action-menu"
          style={{ top: `${openMenu.top}px`, right: `${openMenu.right}px` }}
          className="fixed z-50 w-48 rounded-xl border border-[#E2E8F0]/90 dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#111827] p-1.5 shadow-[0_16px_40px_-12px_rgba(15,23,42,0.22)] dark:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.65)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => handleOpenNotification(openMenuRecord)}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#334155] dark:text-[#E2E8F0] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] hover:text-[#172554] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
          >
            <Eye
              className="h-3.5 w-3.5 text-[#64748B] dark:text-[#94A3B8]"
              aria-hidden="true"
            />
            <span>View Details</span>
          </button>

          <button
            type="button"
            role="menuitem"
            data-testid="menu-toggle-read"
            onClick={() => {
              if (openMenuRecord.read) {
                markAdminInboxUnread(openMenuRecord.id);
              } else {
                markAdminInboxRead(openMenuRecord.id);
              }
              setOpenMenu(null);
            }}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#334155] dark:text-[#E2E8F0] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] hover:text-[#172554] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
          >
            {openMenuRecord.read ? (
              <>
                <Mail
                  className="h-3.5 w-3.5 text-[#64748B] dark:text-[#94A3B8]"
                  aria-hidden="true"
                />
                <span>Mark as Unread</span>
              </>
            ) : (
              <>
                <MailOpen
                  className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]"
                  aria-hidden="true"
                />
                <span>Mark as Read</span>
              </>
            )}
          </button>

          <div className="my-1 border-t border-[#F1F5F9] dark:border-[#334155]/80" />

          <button
            type="button"
            role="menuitem"
            data-testid="menu-dismiss-notification"
            onClick={() => handleDismiss(openMenuRecord.id)}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#DC2626] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#EF4444]/15 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dismiss</span>
          </button>
        </div>
      )}

      {/* Notification Details Modal */}
      <NotificationDetailsModal
        notification={selectedNotification}
        onClose={() => setSelectedId(null)}
        onToggleRead={(id) => toggleAdminInboxRead(id)}
        onDismiss={handleDismiss}
        onNavigateRelated={(route) => navigate(route)}
      />
    </AdminLayout>
  );
}
