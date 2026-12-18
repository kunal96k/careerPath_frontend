import type {
  AdminApplicationRecord,
  AdminNavId,
  AdminNavItem,
  AdminNotificationItem,
  ApplicationStatusCount,
} from '../data/adminDashboardMockData';

/**
 * Computes placement percentage rounded to 1 decimal place.
 */
export function calculatePlacementPercentage(placed: number, total: number): number {
  if (!Number.isFinite(placed) || !Number.isFinite(total) || total <= 0 || placed <= 0) {
    return 0;
  }
  const pct = (placed / total) * 100;
  return Math.min(100, Math.round(pct * 10) / 10);
}

/**
 * Computes share percentage for an application status bucket.
 */
export function calculateStatusShare(count: number, total: number): number {
  if (!Number.isFinite(count) || !Number.isFinite(total) || total <= 0 || count <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((count / total) * 1000) / 10);
}

/**
 * Computes the total count across all application status buckets.
 */
export function sumStatusCounts(items: ApplicationStatusCount[]): number {
  return items.reduce((acc, item) => acc + Math.max(0, item.count), 0);
}

/**
 * Filters recent admin applications by free-text query (student name, ID, company, role)
 * and selected status filter.
 */
export function filterAdminApplications(
  applications: AdminApplicationRecord[],
  query: string,
  statusFilter: string
): AdminApplicationRecord[] {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedStatus = statusFilter.trim();

  return applications.filter((item) => {
    const matchesStatus =
      !normalizedStatus || normalizedStatus === 'All' || item.status === normalizedStatus;
    if (!matchesStatus) return false;

    if (!normalizedQuery) return true;
    return (
      item.studentName.toLowerCase().includes(normalizedQuery) ||
      item.studentId.toLowerCase().includes(normalizedQuery) ||
      item.company.toLowerCase().includes(normalizedQuery) ||
      item.jobRole.toLowerCase().includes(normalizedQuery) ||
      item.cohort.toLowerCase().includes(normalizedQuery)
    );
  });
}

/**
 * Toggles a sidebar parent menu ID using single-open accordion behavior:
 * - Clicking the currently expanded parent collapses it.
 * - Clicking a different parent auto-closes any previously expanded parent and opens only the target.
 */
export function toggleExpandedMenu(
  expandedIds: AdminNavId[],
  targetId: AdminNavId
): AdminNavId[] {
  if (expandedIds.includes(targetId)) {
    return [];
  }
  return [targetId];
}

/**
 * Returns true if the given parent module is active directly or owns the currently active submenu.
 */
export function isParentNavActive(
  item: AdminNavItem,
  activeNavId: AdminNavId,
  activeSubmenuId: string | null
): boolean {
  if (item.id === activeNavId) return true;
  if (!activeSubmenuId || !item.submenus) return false;
  return item.submenus.some((sub) => sub.id === activeSubmenuId);
}

/**
 * Counts unread admin notifications.
 */
export function countAdminUnreadNotifications(notifications: AdminNotificationItem[]): number {
  return notifications.filter((item) => !item.read).length;
}

/**
 * Marks a single admin notification as read.
 */
export function markAdminNotificationRead(
  notifications: AdminNotificationItem[],
  id: string
): AdminNotificationItem[] {
  return notifications.map((item) => (item.id === id ? { ...item, read: true } : item));
}

/**
 * Marks all admin notifications as read.
 */
export function markAllAdminNotificationsRead(
  notifications: AdminNotificationItem[]
): AdminNotificationItem[] {
  return notifications.map((item) => (item.read ? item : { ...item, read: true }));
}
