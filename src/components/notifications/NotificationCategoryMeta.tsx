import { Award, Briefcase, CalendarClock, FileCheck2, Megaphone } from 'lucide-react';
import {
  NOTIFICATION_CATEGORY_LABELS,
  type NotificationCategory,
} from '../../data/notificationsMockData';

export const NOTIFICATION_CATEGORY_META: Record<
  NotificationCategory,
  {
    label: string;
    icon: typeof Briefcase;
    iconBoxClass: string;
    badgeClass: string;
  }
> = {
  job: {
    label: NOTIFICATION_CATEGORY_LABELS.job,
    icon: Briefcase,
    iconBoxClass: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  },
  application: {
    label: NOTIFICATION_CATEGORY_LABELS.application,
    icon: FileCheck2,
    iconBoxClass: 'bg-blue-50 text-blue-600 border-blue-200/80',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/80',
  },
  interview: {
    label: NOTIFICATION_CATEGORY_LABELS.interview,
    icon: CalendarClock,
    iconBoxClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
  },
  placement: {
    label: NOTIFICATION_CATEGORY_LABELS.placement,
    icon: Award,
    iconBoxClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  },
  announcement: {
    label: NOTIFICATION_CATEGORY_LABELS.announcement,
    icon: Megaphone,
    iconBoxClass: 'bg-purple-50 text-purple-700 border-purple-200/80',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200/80',
  },
};
