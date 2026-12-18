import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileEdit,
  PauseCircle,
  XCircle,
} from 'lucide-react';
import type { AdminJobStatus } from '../../../data/adminJobsMockData';
import {
  getDaysUntilDeadline,
  getTodayJobIsoDate,
} from '../../../utils/adminJobsHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';

export function JobStatusBadge({ status }: { status: AdminJobStatus }) {
  const config: Record<AdminJobStatus, { classes: string; Icon: typeof CheckCircle2 }> = {
    Published: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: CheckCircle2,
    },
    Draft: {
      classes: 'bg-slate-100 text-slate-600 border-slate-200/90',
      Icon: FileEdit,
    },
    Paused: {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: PauseCircle,
    },
    Closed: {
      classes: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      Icon: XCircle,
    },
    Expired: {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: AlertTriangle,
    },
  };

  const { classes, Icon } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function JobDeadlineIndicator({
  deadline,
  effectiveStatus,
}: {
  deadline: string;
  effectiveStatus: AdminJobStatus;
}) {
  if (!deadline) {
    return <span className="font-mono text-[11px] text-slate-400">Not set</span>;
  }
  const days = getDaysUntilDeadline(deadline, getTodayJobIsoDate());
  const approaching = effectiveStatus === 'Published' && days !== null && days >= 0 && days <= 5;
  const passed = effectiveStatus === 'Expired' || (days !== null && days < 0);

  return (
    <div className="min-w-0">
      <p
        className={`font-mono text-[11px] tabular-nums whitespace-nowrap ${
          passed
            ? 'text-rose-700 font-semibold'
            : approaching
              ? 'text-amber-800 font-semibold'
              : 'text-slate-700'
        }`}
      >
        {formatIsoDateDisplay(deadline)}
      </p>
      {approaching && days !== null && (
        <p className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-700 whitespace-nowrap">
          <Clock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
          <span>{days === 0 ? 'Closes today' : `${days}d left`}</span>
        </p>
      )}
    </div>
  );
}
