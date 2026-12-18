import type {
  NotificationCategory,
  NotificationDateFilter,
  NotificationFilterTab,
  NotificationSortOption,
  StudentNotification,
} from '../data/notificationsMockData';

export interface NotificationDateRange {
  preset: NotificationDateFilter;
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
}

export const INITIAL_NOTIFICATION_DATE_RANGE: NotificationDateRange = {
  preset: 'all',
  fromDate: '',
  toDate: '',
};

export interface DerivedNotificationStats {
  total: number;
  unread: number;
  jobUpdates: number;
  interviewUpdates: number;
  categoryCounts: Record<NotificationCategory, number>;
}

export function computeNotificationStats(
  notifications: StudentNotification[]
): DerivedNotificationStats {
  const categoryCounts: Record<NotificationCategory, number> = {
    job: 0,
    application: 0,
    interview: 0,
    placement: 0,
    announcement: 0,
  };

  let unread = 0;

  for (const item of notifications) {
    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    if (!item.read) unread += 1;
  }

  return {
    total: notifications.length,
    unread,
    jobUpdates: categoryCounts.job,
    interviewUpdates: categoryCounts.interview,
    categoryCounts,
  };
}

export function markNotificationReadState(
  notifications: StudentNotification[],
  id: string,
  read: boolean
): StudentNotification[] {
  return notifications.map((item) => (item.id === id ? { ...item, read } : item));
}

export function markAllNotificationsRead(
  notifications: StudentNotification[]
): StudentNotification[] {
  return notifications.map((item) => (item.read ? item : { ...item, read: true }));
}

export function dismissNotificationById(
  notifications: StudentNotification[],
  id: string
): StudentNotification[] {
  return notifications.filter((item) => item.id !== id);
}

const REFERENCE_TODAY_DATE = '2026-12-04';
const REFERENCE_TODAY_END_MS = Date.parse('2026-12-04T23:59:59Z');

function matchesDateFilter(createdIso: string, dateRange: NotificationDateRange): boolean {
  if (dateRange.preset === 'all') return true;
  const itemDatePart = createdIso.slice(0, 10);

  if (dateRange.preset === 'today') {
    return itemDatePart === REFERENCE_TODAY_DATE;
  }

  const itemMs = Date.parse(createdIso);
  if (Number.isNaN(itemMs)) return true;

  if (dateRange.preset === 'last-7') {
    const diffDays = (REFERENCE_TODAY_END_MS - itemMs) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
  }

  if (dateRange.preset === 'last-30') {
    const diffDays = (REFERENCE_TODAY_END_MS - itemMs) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 30;
  }

  if (dateRange.preset === 'custom') {
    if (dateRange.fromDate && itemDatePart < dateRange.fromDate) return false;
    if (dateRange.toDate && itemDatePart > dateRange.toDate) return false;
    return true;
  }

  return true;
}

export function countActiveNotificationFilters(
  searchQuery: string,
  activeTab: NotificationFilterTab,
  dateRange: NotificationDateRange
): number {
  let count = 0;
  if (searchQuery.trim()) count += 1;
  if (activeTab !== 'all') count += 1;
  if (dateRange.preset !== 'all') count += 1;
  return count;
}

export function filterAndSortNotifications(
  notifications: StudentNotification[],
  searchQuery: string,
  activeTab: NotificationFilterTab,
  dateRange: NotificationDateRange,
  sortBy: NotificationSortOption
): StudentNotification[] {
  const q = searchQuery.trim().toLowerCase();

  const filtered = notifications.filter((item) => {
    if (activeTab === 'unread' && item.read) return false;
    if (activeTab !== 'all' && activeTab !== 'unread' && item.category !== activeTab) {
      return false;
    }

    if (q) {
      const searchable = [
        item.title,
        item.message,
        item.fullMessage,
        item.companyName || '',
        item.jobDesignation || '',
        item.applicationId || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(q)) return false;
    }

    if (!matchesDateFilter(item.createdIso, dateRange)) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return Date.parse(b.createdIso) - Date.parse(a.createdIso);
      case 'oldest':
        return Date.parse(a.createdIso) - Date.parse(b.createdIso);
      case 'unread-first': {
        if (a.read !== b.read) return a.read ? 1 : -1;
        return Date.parse(b.createdIso) - Date.parse(a.createdIso);
      }
    }
  });
}
