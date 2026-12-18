import type { ApplicationStatus, DashboardNotification } from '../data/dashboardMockData';

export function countUnreadNotifications(notifications: DashboardNotification[]): number {
  return notifications.filter((item) => !item.read).length;
}

export function markNotificationAsRead(
  notifications: DashboardNotification[],
  id: string
): DashboardNotification[] {
  return notifications.map((item) => (item.id === id ? { ...item, read: true } : item));
}

export function markAllNotificationsAsRead(
  notifications: DashboardNotification[]
): DashboardNotification[] {
  return notifications.map((item) => (item.read ? item : { ...item, read: true }));
}

export function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export interface ProfileReadinessDisplay {
  percentage: number;
  isComplete: boolean;
  buttonLabel: string;
  subtitleSuffix: string;
}

export function getProfileReadinessDisplay(value: number): ProfileReadinessDisplay {
  const percentage = clampPercentage(value);
  const isComplete = percentage >= 100;
  return {
    percentage,
    isComplete,
    buttonLabel: isComplete ? 'View My Profile' : 'Complete Your Profile',
    subtitleSuffix: isComplete
      ? 'All core profile sections are complete and ready for recruiters.'
      : 'Finish the remaining details to maximize recruiter visibility.',
  };
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface StatusTone {
  badgeClass: string;
  dotClass: string;
}

export function getStatusTone(status: ApplicationStatus | 'Confirmed'): StatusTone {
  switch (status) {
    case 'Applied':
      return {
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/80',
        dotClass: 'bg-blue-600',
      };
    case 'Under Review':
      return {
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
        dotClass: 'bg-amber-500',
      };
    case 'Shortlisted':
      return {
        badgeClass: 'bg-purple-50 text-purple-700 border-purple-200/80',
        dotClass: 'bg-purple-600',
      };
    case 'Interview Scheduled':
    case 'Confirmed':
      return {
        badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
        dotClass: 'bg-indigo-600',
      };
    case 'Interview Completed':
      return {
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200/90',
        dotClass: 'bg-slate-500',
      };
    case 'Selected':
      return {
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
        dotClass: 'bg-emerald-600',
      };
    case 'Offered':
      return {
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300/80',
        dotClass: 'bg-emerald-600',
      };
    case 'Rejected':
      return {
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/80',
        dotClass: 'bg-rose-600',
      };
    case 'Withdrawn':
      return {
        badgeClass: 'bg-slate-100 text-slate-500 border-slate-200',
        dotClass: 'bg-slate-400',
      };
  }
}
