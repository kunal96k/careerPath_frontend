import {
  Briefcase,
  Calendar,
  FileText,
  GraduationCap,
  Megaphone,
  Settings,
  User,
} from 'lucide-react';
import type { AdminNotificationCategory } from '../../../data/adminNotificationsMockData';

export interface NotificationCategoryMeta {
  icon: typeof User;
  iconBoxClass: string;
  textClass: string;
}

export const NOTIFICATION_CATEGORY_META: Record<
  AdminNotificationCategory,
  NotificationCategoryMeta
> = {
  Students: {
    icon: User,
    iconBoxClass:
      'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]/80 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA] dark:border-[#3B82F6]/35',
    textClass: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  Applications: {
    icon: FileText,
    iconBoxClass:
      'bg-[#F0F9FF] text-[#0284C7] border-[#BAE6FD]/80 dark:bg-[#0EA5E9]/15 dark:text-[#38BDF8] dark:border-[#0EA5E9]/35',
    textClass: 'text-[#0369A1] dark:text-[#38BDF8]',
  },
  Interviews: {
    icon: Calendar,
    iconBoxClass:
      'bg-[#EEF2FF] text-[#4F46E5] border-[#C7D2FE]/80 dark:bg-[#6366F1]/15 dark:text-[#818CF8] dark:border-[#6366F1]/35',
    textClass: 'text-[#4338CA] dark:text-[#A5B4FC]',
  },
  Placements: {
    icon: GraduationCap,
    iconBoxClass:
      'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]/80 dark:bg-[#10B981]/15 dark:text-[#34D399] dark:border-[#10B981]/35',
    textClass: 'text-[#047857] dark:text-[#34D399]',
  },
  Jobs: {
    icon: Briefcase,
    iconBoxClass:
      'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]/80 dark:bg-[#F59E0B]/15 dark:text-[#FBBF24] dark:border-[#F59E0B]/35',
    textClass: 'text-[#B45309] dark:text-[#FBBF24]',
  },
  Announcements: {
    icon: Megaphone,
    iconBoxClass:
      'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]/80 dark:bg-[#8B5CF6]/15 dark:text-[#C4B5FD] dark:border-[#8B5CF6]/35',
    textClass: 'text-[#6D28D9] dark:text-[#C4B5FD]',
  },
  System: {
    icon: Settings,
    iconBoxClass:
      'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0] dark:bg-[#334155]/55 dark:text-[#CBD5E1] dark:border-[#475569]/75',
    textClass: 'text-[#475569] dark:text-[#CBD5E1]',
  },
};
