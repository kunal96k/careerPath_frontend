import { AlertTriangle, CalendarDays, Clock, MapPin, Video, XCircle } from 'lucide-react';
import type { UpcomingInterview } from '../../data/dashboardMockData';
import { StatusBadge } from '../common/StatusBadge';

interface UpcomingInterviewsProps {
  interviews: UpcomingInterview[];
  onSelectInterview?: (applicationId: string) => void;
}

export function UpcomingInterviews({ interviews, onSelectInterview }: UpcomingInterviewsProps) {
  return (
    <section
      aria-label="Upcoming interviews"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      <div className="border-b border-slate-200/80 px-5 py-4">
        <h3 className="font-display text-base font-semibold text-slate-900">
          Interview Schedule &amp; Updates
        </h3>
        <p className="text-xs text-slate-500">
          Live virtual, on-campus, and office interview rounds from your applications.
        </p>
      </div>

      {interviews.length === 0 ? (
        <div className="px-5 py-8 text-center text-xs text-slate-500">
          No interview rounds scheduled yet. When the Placement Cell schedules a round, it will
          appear here with venue or meeting details.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {interviews.map((item) => {
            const isCancelled = item.roundStatus === 'Cancelled' || item.roundStatus === 'No Show';
            const isRescheduled = item.roundStatus === 'Rescheduled';
            const isOnHold = item.roundStatus === 'On Hold';

            return (
              <li key={item.id} className="px-5 py-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {item.designation}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{item.company}</p>
                    {item.roundLabel && (
                      <p className="mt-0.5 text-[11px] font-medium text-indigo-700 truncate">
                        {item.roundLabel}
                      </p>
                    )}
                  </div>
                  {item.roundStatus ? (
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap ${
                        isCancelled
                          ? 'border-rose-200 bg-rose-50 text-rose-700'
                          : isRescheduled
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : isOnHold
                              ? 'border-slate-300 bg-slate-100 text-slate-700'
                              : item.roundStatus === 'Completed'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-blue-200 bg-blue-50 text-indigo-700'
                      }`}
                    >
                      {isRescheduled ? 'Postponed' : item.roundStatus}
                    </span>
                  ) : (
                    <StatusBadge status={item.status} />
                  )}
                </div>

                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {item.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {item.time}
                    </span>
                  </div>
                  <p className="inline-flex items-start gap-1.5 text-xs text-slate-500">
                    {item.mode === 'Online' ? (
                      <Video className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span>{item.details}</span>
                  </p>
                </div>

                {isRescheduled && item.previousSlot && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-900">
                    <AlertTriangle className="inline h-3 w-3 mr-1" aria-hidden="true" />
                    Postponed from {item.previousSlot}
                    {item.statusReason ? ` — ${item.statusReason}` : ''}
                  </p>
                )}

                {isCancelled && item.statusReason && (
                  <p className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-[11px] text-rose-900">
                    <XCircle className="inline h-3 w-3 mr-1" aria-hidden="true" />
                    {item.statusReason}
                  </p>
                )}

                {item.isPastDue && (
                  <p className="text-[11px] font-medium text-amber-700">
                    Slot date has passed — awaiting Placement Cell round update.
                  </p>
                )}

                {item.applicationId && onSelectInterview && (
                  <button
                    type="button"
                    onClick={() => onSelectInterview(item.applicationId!)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                  >
                    View Round Details →
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
