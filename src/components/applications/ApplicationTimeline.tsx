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
import type {
  ApplicationTimelineEvent,
  StudentApplication,
} from '../../data/applicationsMockData';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { StatusBadge } from '../common/StatusBadge';

interface ApplicationTimelineProps {
  events: ApplicationTimelineEvent[];
}

function getEventIcon(stage: ApplicationTimelineEvent['stage']) {
  switch (stage) {
    case 'Submitted':
    case 'Applied':
      return Send;
    case 'Under Review':
      return Clock;
    case 'Shortlisted':
      return ListChecks;
    case 'Interview Scheduled':
      return CalendarClock;
    case 'Interview Completed':
      return FileCheck2;
    case 'Selected':
      return CheckCircle2;
    case 'Offered':
      return Award;
    case 'Rejected':
      return XCircle;
    case 'Withdrawn':
      return Ban;
  }
}

function getEventNodeStyle(event: ApplicationTimelineEvent): {
  circleClass: string;
  label: string;
  labelClass: string;
} {
  if (event.state === 'terminal') {
    if (event.stage === 'Rejected') {
      return {
        circleClass: 'bg-rose-50 border-rose-300 text-rose-600',
        label: 'Closed',
        labelClass: 'text-rose-700 bg-rose-50 border-rose-200',
      };
    }
    return {
      circleClass: 'bg-slate-100 border-slate-300 text-slate-600',
      label: 'Withdrawn',
      labelClass: 'text-slate-600 bg-slate-100 border-slate-200',
    };
  }

  if (event.state === 'current') {
    if (event.stage === 'Offered' || event.stage === 'Selected') {
      return {
        circleClass: 'bg-emerald-600 border-emerald-600 text-white ring-4 ring-emerald-100',
        label: 'Current Stage',
        labelClass: 'text-emerald-800 bg-emerald-50 border-emerald-200',
      };
    }
    return {
      circleClass: 'bg-indigo-600 border-indigo-600 text-white ring-4 ring-indigo-100',
      label: 'Current Stage',
      labelClass: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    };
  }

  return {
    circleClass: 'bg-emerald-50 border-emerald-300 text-emerald-700',
    label: 'Completed',
    labelClass: 'text-emerald-700 bg-emerald-50/70 border-emerald-200/80',
  };
}

export function ApplicationTimeline({ events }: ApplicationTimelineProps) {
  return (
    <ol aria-label="Recorded recruitment stages" className="relative space-y-0">
      {events.map((event, index) => {
        const Icon = getEventIcon(event.stage);
        const style = getEventNodeStyle(event);
        const isLast = index === events.length - 1;

        return (
          <li key={event.id} className="relative flex gap-3.5 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute left-[17px] top-9 bottom-0 w-px bg-slate-200"
              />
            )}

            <span
              aria-hidden="true"
              className={`relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${style.circleClass}`}
            >
              <Icon className="h-4 w-4" />
            </span>

            <div className="min-w-0 flex-1 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-sm font-semibold text-slate-900">{event.title}</p>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${style.labelClass}`}
                >
                  {style.label}
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-500">{event.dateTime}</p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {event.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

interface ApplicationTimelineModalProps {
  application: StudentApplication | null;
  onClose: () => void;
  onOpenInterview?: (application: StudentApplication) => void;
}

export function ApplicationTimelineModal({
  application,
  onClose,
  onOpenInterview,
}: ApplicationTimelineModalProps) {
  return (
    <Modal
      isOpen={Boolean(application)}
      onClose={onClose}
      title="Application Timeline"
      subtitle={
        application
          ? `${application.designation} · ${application.company} (${application.id})`
          : undefined
      }
      maxWidthClass="max-w-xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Close
          </PrimaryButton>

          {application?.interview && onOpenInterview && (
            <PrimaryButton
              type="button"
              fullWidth={false}
              onClick={() => onOpenInterview(application)}
              leftIcon={<CalendarClock className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              View Interview Details
            </PrimaryButton>
          )}
        </div>
      }
    >
      {application && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Current Status
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Showing {application.timeline.length} recorded stage
                {application.timeline.length === 1 ? '' : 's'}
              </p>
            </div>
            <StatusBadge status={application.status} />
          </div>

          <ApplicationTimeline events={application.timeline} />
        </div>
      )}
    </Modal>
  );
}
