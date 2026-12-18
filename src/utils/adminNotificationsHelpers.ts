import type {
  AdminNotificationCategory,
  AdminNotificationRecord,
} from '../data/adminNotificationsMockData';

export type NotificationReadFilter = 'all' | 'unread' | 'read';

export interface AdminNotificationFilters {
  status: NotificationReadFilter;
  category: 'All' | AdminNotificationCategory;
  search: string;
}

export const INITIAL_ADMIN_NOTIFICATION_FILTERS: AdminNotificationFilters = {
  status: 'all',
  category: 'All',
  search: '',
};

export interface AdminNotificationSummary {
  total: number;
  unread: number;
  read: number;
}

export function computeNotificationSummary(
  notifications: AdminNotificationRecord[]
): AdminNotificationSummary {
  const total = notifications.length;
  const unread = notifications.filter((item) => !item.read).length;
  return {
    total,
    unread,
    read: total - unread,
  };
}

export function filterAdminNotifications(
  notifications: AdminNotificationRecord[],
  filters: AdminNotificationFilters
): AdminNotificationRecord[] {
  const query = filters.search.trim().toLowerCase();

  return [...notifications]
    .filter((item) => {
      if (filters.status === 'unread' && item.read) return false;
      if (filters.status === 'read' && !item.read) return false;
      if (filters.category !== 'All' && item.category !== filters.category) return false;

      if (query) {
        const haystack = [
          item.title,
          item.shortMessage,
          item.fullMessage,
          item.category,
          item.relatedModule ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    })
    .sort((a, b) => b.createdIso.localeCompare(a.createdIso));
}

export function markNotificationRead(
  notifications: AdminNotificationRecord[],
  id: string
): AdminNotificationRecord[] {
  const target = notifications.find((item) => item.id === id);
  if (!target || target.read) return notifications;
  return notifications.map((item) => (item.id === id ? { ...item, read: true } : item));
}

export function markNotificationUnread(
  notifications: AdminNotificationRecord[],
  id: string
): AdminNotificationRecord[] {
  const target = notifications.find((item) => item.id === id);
  if (!target || !target.read) return notifications;
  return notifications.map((item) => (item.id === id ? { ...item, read: false } : item));
}

export function toggleNotificationRead(
  notifications: AdminNotificationRecord[],
  id: string
): AdminNotificationRecord[] {
  const target = notifications.find((item) => item.id === id);
  if (!target) return notifications;
  return notifications.map((item) =>
    item.id === id ? { ...item, read: !item.read } : item
  );
}

export function markAllNotificationsRead(
  notifications: AdminNotificationRecord[]
): AdminNotificationRecord[] {
  if (notifications.every((item) => item.read)) return notifications;
  return notifications.map((item) => (item.read ? item : { ...item, read: true }));
}

export function dismissAdminNotification(
  notifications: AdminNotificationRecord[],
  id: string
): AdminNotificationRecord[] {
  const next = notifications.filter((item) => item.id !== id);
  return next.length === notifications.length ? notifications : next;
}
