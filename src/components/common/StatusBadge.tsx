import {
  Award,
  Ban,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileCheck2,
  ListChecks,
  Send,
  XCircle,
} from 'lucide-react';
import type { ApplicationStatus } from '../../data/dashboardMockData';
import { getStatusTone } from '../../utils/dashboardHelpers';

interface StatusBadgeProps {
  status: ApplicationStatus | 'Confirmed';
  className?: string;
}

const STATUS_ICON_MAP = {
  Applied: Send,
  'Under Review': Clock,
  Shortlisted: ListChecks,
  'Interview Scheduled': CalendarClock,
  Confirmed: CalendarClock,
  'Interview Completed': FileCheck2,
  Selected: CheckCircle2,
  Offered: Award,
  Rejected: XCircle,
  Withdrawn: Ban,
} as const;

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const tone = getStatusTone(status);
  const Icon = STATUS_ICON_MAP[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${tone.badgeClass} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
