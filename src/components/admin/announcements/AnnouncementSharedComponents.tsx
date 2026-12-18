import React, { useEffect, useState } from 'react';
import {
  Archive,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileEdit,
  FileText,
  Megaphone,
  Paperclip,
  Pin,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import type {
  AdminAnnouncementRecord,
  AnnouncementCategory,
  AnnouncementStatus,
} from '../../../data/adminAnnouncementsMockData';
import {
  ANNOUNCEMENTS_REFERENCE_ISO,
  formatAnnouncementDateTime,
  formatAudienceLabel,
} from '../../../utils/adminAnnouncementsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';

export function AnnouncementCategoryBadge({
  category,
}: {
  category: AnnouncementCategory;
}) {
  const styleMap: Record<AnnouncementCategory, string> = {
    'General Notice': 'bg-slate-100 text-slate-700 border-slate-200/80',
    'Job Opportunity': 'bg-blue-50 text-[#2563EB] border-blue-200/80',
    'Placement Update': 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    'Interview Announcement': 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    'Training & Workshop': 'bg-purple-50 text-purple-700 border-purple-200/80',
    'Important Notice': 'bg-rose-50 text-rose-700 border-rose-200/80',
    Event: 'bg-amber-50 text-amber-800 border-amber-200/80',
    Other: 'bg-slate-100 text-slate-600 border-slate-200/80',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${styleMap[category]}`}
    >
      {category}
    </span>
  );
}

export function AnnouncementStatusBadge({ status }: { status: AnnouncementStatus }) {
  const config: Record<AnnouncementStatus, { classes: string; Icon: LucideIcon }> = {
    Published: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: CheckCircle2,
    },
    Scheduled: {
      classes: 'bg-blue-50 text-[#2563EB] border-blue-200/80',
      Icon: CalendarClock,
    },
    Draft: {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: FileEdit,
    },
    Expired: {
      classes: 'bg-slate-100 text-slate-600 border-slate-200/90',
      Icon: Clock,
    },
    Archived: {
      classes: 'bg-slate-100 text-slate-500 border-slate-200/80',
      Icon: Archive,
    },
  };
  const { classes, Icon } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

/**
 * Safely renders formatted announcement text supporting bold (**text**) and bullet lines (- item)
 * with zero raw HTML injection.
 */
export function FormattedAnnouncementBody({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  const renderInlineBold = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n').filter((l) => l.trim().length > 0);
        const allBullets = lines.every((l) => l.trim().startsWith('- '));
        if (allBullets) {
          return (
            <ul key={bIdx} className="list-disc pl-5 space-y-1">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{renderInlineBold(line.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }
        return (
          <div key={bIdx} className="space-y-1">
            {lines.map((line, lIdx) =>
              line.trim().startsWith('- ') ? (
                <p key={lIdx} className="pl-3">
                  • {renderInlineBold(line.trim().slice(2))}
                </p>
              ) : (
                <p key={lIdx}>{renderInlineBold(line)}</p>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Student-Facing Announcement Preview matching the Student Dashboard card & notification visual style.
 */
export function StudentAnnouncementPreviewCard({
  announcement,
  estimatedRecipients,
}: {
  announcement: Pick<
    AdminAnnouncementRecord,
    | 'title'
    | 'category'
    | 'shortDescription'
    | 'content'
    | 'featuredImageUrl'
    | 'attachments'
    | 'audienceType'
    | 'targetCourses'
    | 'targetBatches'
    | 'targetStudentIds'
    | 'publishDateTime'
    | 'expiryDateTime'
    | 'isPinned'
    | 'createdBy'
    | 'sendInAppNotification'
    | 'sendEmailNotification'
  >;
  estimatedRecipients: number;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#172554]">
          Student Dashboard Preview — CareerPath Portal View
        </span>
        <span className="font-mono text-[11px] font-semibold text-[#2563EB]">
          Target: {formatAudienceLabel(announcement)} ({estimatedRecipients} student
          {estimatedRecipients === 1 ? '' : 's'})
        </span>
      </div>

      {/* Simulated Student Dashboard Announcement Card */}
      <article className="rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden">
        {announcement.featuredImageUrl && (
          <div className="h-44 w-full bg-slate-100 overflow-hidden border-b border-slate-200/80">
            <img
              src={announcement.featuredImageUrl}
              alt={announcement.title || 'Announcement visual'}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <AnnouncementCategoryBadge category={announcement.category} />
              {announcement.isPinned && (
                <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                  <Pin className="h-3 w-3" aria-hidden="true" />
                  <span>Pinned Important</span>
                </span>
              )}
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              {formatAnnouncementDateTime(announcement.publishDateTime)}
            </span>
          </div>

          <div>
            <h4 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {announcement.title || 'Untitled Announcement'}
            </h4>
            {announcement.shortDescription && (
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                {announcement.shortDescription}
              </p>
            )}
          </div>

          <div className="border-t border-slate-100 pt-3">
            <FormattedAnnouncementBody
              content={
                announcement.content || 'Announcement message content will appear here...'
              }
            />
          </div>

          {announcement.attachments.length > 0 && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Attachments ({announcement.attachments.length})</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {announcement.attachments.map((att) => (
                  <span
                    key={att.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span className="truncate max-w-[200px]">{att.fileName}</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      ({att.fileSizeKb} KB)
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            <span>Posted by {announcement.createdBy || 'TechnoKraft T&P Cell'}</span>
            {announcement.expiryDateTime && (
              <span className="font-mono">
                Visible until {formatAnnouncementDateTime(announcement.expiryDateTime)}
              </span>
            )}
          </div>
        </div>
      </article>

      {/* Simulated Student Notification Bell Preview */}
      {announcement.sendInAppNotification && (
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
            <Bell className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>Student In-App Notification Preview</span>
          </p>
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
              <Megaphone className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {announcement.isPinned ? '[Important] ' : ''}
                  {announcement.title || 'Announcement Title'}
                </p>
                <span className="text-[10px] font-medium text-[#2563EB] shrink-0">Just now</span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-600 line-clamp-2">
                {announcement.shortDescription || announcement.content.slice(0, 120)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Quick Schedule Announcement Modal for All Announcements row actions.
 */
export function ScheduleAnnouncementModal({
  announcement,
  onClose,
  onConfirmSchedule,
}: {
  announcement: AdminAnnouncementRecord | null;
  onClose: () => void;
  onConfirmSchedule: (publishDateTime: string, expiryDateTime?: string) => void;
}) {
  const [publishDateTime, setPublishDateTime] = useState('2026-12-08T09:00');
  const [expiryDateTime, setExpiryDateTime] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (announcement) {
      setPublishDateTime(
        announcement.publishDateTime > ANNOUNCEMENTS_REFERENCE_ISO
          ? announcement.publishDateTime
          : '2026-12-08T09:00'
      );
      setExpiryDateTime(announcement.expiryDateTime ?? '');
      setError(null);
    }
  }, [announcement]);

  if (!announcement) return null;

  const handleConfirm = () => {
    if (!publishDateTime) {
      setError('Select a scheduled publication date and time.');
      return;
    }
    if (publishDateTime <= ANNOUNCEMENTS_REFERENCE_ISO) {
      setError('Scheduled date and time must be later than the current time.');
      return;
    }
    if (expiryDateTime && expiryDateTime <= publishDateTime) {
      setError('Expiry date/time must be later than the scheduled publication date/time.');
      return;
    }
    onConfirmSchedule(publishDateTime, expiryDateTime || undefined);
  };

  return (
    <Modal
      isOpen={Boolean(announcement)}
      onClose={onClose}
      title="Schedule Announcement"
      subtitle={`${announcement.code} · ${announcement.title}`}
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[38px]"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            leftIcon={<CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={handleConfirm}
            className="min-h-[38px]"
          >
            Confirm Schedule
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div>
          <label
            htmlFor="sched-pub-dt"
            className="block font-semibold text-slate-700 mb-1"
          >
            Publication Date &amp; Time <span className="text-rose-600">*</span>
          </label>
          <input
            id="sched-pub-dt"
            type="datetime-local"
            value={publishDateTime}
            onChange={(e) => {
              setPublishDateTime(e.target.value);
              setError(null);
            }}
            className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs"
          />
        </div>
        <div>
          <label
            htmlFor="sched-exp-dt"
            className="block font-semibold text-slate-700 mb-1"
          >
            Expiry Date &amp; Time (Optional)
          </label>
          <input
            id="sched-exp-dt"
            type="datetime-local"
            value={expiryDateTime}
            onChange={(e) => {
              setExpiryDateTime(e.target.value);
              setError(null);
            }}
            className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs"
          />
        </div>
        {error && (
          <p role="alert" className="flex items-center gap-1.5 text-rose-600 font-medium">
            <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </Modal>
  );
}
