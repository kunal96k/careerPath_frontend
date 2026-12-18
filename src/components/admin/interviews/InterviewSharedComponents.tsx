import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lock,
  MapPin,
  PauseCircle,
  Phone,
  RefreshCw,
  Star,
  UserX,
  Video,
  XCircle,
} from 'lucide-react';
import type {
  AdminInterviewRecord,
  InterviewMode,
  InterviewResult,
  InterviewStatus,
} from '../../../data/adminInterviewsMockData';
import { INTERVIEW_RESULT_OPTIONS } from '../../../data/adminInterviewsMockData';
import type { SubmitFeedbackPayload } from '../../../context/AdminInterviewsContext';
import {
  detectSchedulingConflicts,
  formatTimeRange,
  isPhysicalInterviewMode,
  isVirtualInterviewMode,
  validateCancelReason,
  validateFeedbackForm,
  validateRescheduleForm,
} from '../../../utils/adminInterviewsHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import type { StatStripItem } from '../students/StudentSharedComponents';

const STAT_TONE_CLASSES: Record<StatStripItem['tone'], string> = {
  blue: 'bg-blue-50 text-[#2563EB]',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
  indigo: 'bg-indigo-50 text-indigo-700',
  slate: 'bg-slate-100 text-slate-700',
};

export function InterviewsStatGrid({
  items,
  columns = 6,
  ariaLabel,
}: {
  items: StatStripItem[];
  columns?: 5 | 6;
  ariaLabel: string;
}) {
  const gridClass =
    columns === 6
      ? 'grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5'
      : 'grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5';

  return (
    <section aria-label={ariaLabel} className={`grid ${gridClass}`}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article
            key={item.id}
            className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 leading-snug">{item.label}</p>
                <p className="mt-1.5 font-mono text-xl font-bold text-slate-900 tabular-nums leading-none">
                  {item.value.toLocaleString()}
                </p>
              </div>
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${STAT_TONE_CLASSES[item.tone]}`}
                aria-hidden="true"
              >
                <Icon className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">{item.caption}</p>
          </article>
        );
      })}
    </section>
  );
}

export function InterviewStatusBadge({ status }: { status: InterviewStatus }) {
  const config: Record<InterviewStatus, { classes: string; Icon: typeof Clock }> = {
    Scheduled: {
      classes: 'bg-blue-50 text-[#2563EB] border-blue-200/80',
      Icon: CalendarClock,
    },
    Rescheduled: {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: RefreshCw,
    },
    Completed: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: CheckCircle2,
    },
    Cancelled: {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: XCircle,
    },
    'No Show': {
      classes: 'bg-slate-100 text-slate-700 border-slate-200/90',
      Icon: UserX,
    },
    'On Hold': {
      classes: 'bg-slate-100 text-slate-700 border-slate-300',
      Icon: PauseCircle,
    },
  };
  const { classes, Icon } = config[status] ?? config.Scheduled;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function InterviewResultBadge({ result }: { result: InterviewResult }) {
  const config: Record<InterviewResult, { classes: string; Icon: typeof Clock }> = {
    Pending: {
      classes: 'bg-slate-50 text-slate-600 border-slate-200/80',
      Icon: Clock,
    },
    Cleared: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: CheckCircle2,
    },
    Selected: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: CheckCircle2,
    },
    Rejected: {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: XCircle,
    },
    'On Hold': {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: PauseCircle,
    },
    'Next Round': {
      classes: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      Icon: ArrowRightCircle,
    },
    Cancelled: {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: XCircle,
    },
  };
  const { classes, Icon } = config[result] ?? config.Pending;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{result}</span>
    </span>
  );
}

export function InterviewModeBadge({ mode }: { mode: InterviewMode }) {
  const isVirtual = isVirtualInterviewMode(mode);
  const isPhysical = isPhysicalInterviewMode(mode);
  const Icon = isVirtual ? Video : isPhysical ? MapPin : Phone;
  const classes = isVirtual
    ? 'bg-sky-50 text-sky-700 border-sky-200/80'
    : isPhysical
      ? 'bg-violet-50 text-violet-700 border-violet-200/80'
      : 'bg-slate-100 text-slate-700 border-slate-200/90';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{mode}</span>
    </span>
  );
}

export function FeedbackStatusBadge({ submitted }: { submitted: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${
        submitted
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
          : 'bg-amber-50 text-amber-800 border-amber-200/80'
      }`}
    >
      {submitted ? (
        <ClipboardCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      <span>{submitted ? 'Submitted' : 'Pending'}</span>
    </span>
  );
}

/**
 * Reschedule modal: shows current slot, validates new slot + reason, runs live conflict checks,
 * allows explicit admin conflict override confirmation, and preserves old->new slot history.
 */
export function RescheduleInterviewModal({
  interview,
  studentName,
  allInterviews,
  onClose,
  onConfirmReschedule,
}: {
  interview: AdminInterviewRecord | null;
  studentName: string;
  allInterviews: AdminInterviewRecord[];
  onClose: () => void;
  onConfirmReschedule: (data: {
    date: string;
    startTime: string;
    endTime: string;
    meetingUrl?: string;
    venue?: string;
    phoneContactDetails?: string;
    reason: string;
  }) => void;
}) {
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [meetingUrl, setMeetingUrl] = useState('');
  const [venue, setVenue] = useState('');
  const [phoneContactDetails, setPhoneContactDetails] = useState('');
  const [reason, setReason] = useState('');
  const [overrideConflict, setOverrideConflict] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (interview) {
      setDate(interview.date);
      setStartTime(interview.startTime);
      setEndTime(interview.endTime);
      setMeetingUrl(interview.meetingUrl ?? '');
      setVenue(interview.venue ?? '');
      setPhoneContactDetails(interview.phoneContactDetails ?? '');
      setReason('');
      setOverrideConflict(false);
      setErrors({});
    }
  }, [interview]);

  const conflicts = useMemo(() => {
    if (!interview) return [];
    return detectSchedulingConflicts(
      {
        excludeInterviewId: interview.id,
        studentRecordId: interview.studentRecordId,
        jobId: interview.jobId,
        round: interview.round,
        date,
        startTime,
        endTime,
        panelName: interview.panelName,
        panelMembers: interview.panelMembers,
      },
      allInterviews
    ).filter((c) => c.type !== 'duplicate-round');
  }, [interview, date, startTime, endTime, allInterviews]);

  if (!interview) return null;

  const handleSubmit = () => {
    const nextErrors = validateRescheduleForm({ date, startTime, endTime, reason });
    if (conflicts.length > 0 && !overrideConflict) {
      nextErrors.conflict = 'Confirm conflict override or pick a non-overlapping time slot.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onConfirmReschedule({
      date,
      startTime,
      endTime,
      meetingUrl: isVirtualInterviewMode(interview.mode) ? meetingUrl : undefined,
      venue: isPhysicalInterviewMode(interview.mode) ? venue : undefined,
      phoneContactDetails: interview.mode === 'Phone' ? phoneContactDetails : undefined,
      reason: reason.trim(),
    });
  };

  return (
    <Modal
      isOpen={Boolean(interview)}
      onClose={onClose}
      title="Reschedule Interview"
      subtitle={`${studentName} · ${interview.interviewCode} (${interview.round})`}
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={handleSubmit}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Confirm Reschedule
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
          <p className="font-semibold text-slate-700">Current Schedule</p>
          <p className="mt-0.5 font-mono text-slate-900">
            {formatIsoDateDisplay(interview.date)} · {formatTimeRange(interview.startTime, interview.endTime)}{' '}
            ({interview.mode})
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="resched-date" className="block font-semibold text-slate-700 mb-1">
              New Date <span className="text-rose-600">*</span>
            </label>
            <input
              id="resched-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setErrors((prev) => ({ ...prev, date: '' }));
              }}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs"
            />
            {errors.date && <p role="alert" className="mt-1 text-rose-600">{errors.date}</p>}
          </div>
          <div>
            <label htmlFor="resched-start" className="block font-semibold text-slate-700 mb-1">
              Start Time <span className="text-rose-600">*</span>
            </label>
            <input
              id="resched-start"
              type="time"
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value);
                setErrors((prev) => ({ ...prev, startTime: '', endTime: '' }));
              }}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs"
            />
            {errors.startTime && <p role="alert" className="mt-1 text-rose-600">{errors.startTime}</p>}
          </div>
          <div>
            <label htmlFor="resched-end" className="block font-semibold text-slate-700 mb-1">
              End Time <span className="text-rose-600">*</span>
            </label>
            <input
              id="resched-end"
              type="time"
              value={endTime}
              onChange={(e) => {
                setEndTime(e.target.value);
                setErrors((prev) => ({ ...prev, endTime: '' }));
              }}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs"
            />
            {errors.endTime && <p role="alert" className="mt-1 text-rose-600">{errors.endTime}</p>}
          </div>
        </div>

        {isVirtualInterviewMode(interview.mode) && (
          <div>
            <label htmlFor="resched-url" className="block font-semibold text-slate-700 mb-1">
              Updated Meeting Link
            </label>
            <input
              id="resched-url"
              type="url"
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              placeholder="https://teams.microsoft.com/..."
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
            />
          </div>
        )}

        {isPhysicalInterviewMode(interview.mode) && (
          <div>
            <label htmlFor="resched-venue" className="block font-semibold text-slate-700 mb-1">
              Updated Venue
            </label>
            <input
              id="resched-venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
            />
          </div>
        )}

        {interview.mode === 'Phone' && (
          <div>
            <label htmlFor="resched-phone" className="block font-semibold text-slate-700 mb-1">
              Updated Contact Details
            </label>
            <input
              id="resched-phone"
              type="text"
              value={phoneContactDetails}
              onChange={(e) => setPhoneContactDetails(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
            />
          </div>
        )}

        {conflicts.length > 0 && (
          <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2 text-amber-950">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Scheduling Conflict Detected</p>
                <ul className="mt-1 list-disc pl-4 space-y-0.5">
                  {conflicts.map((c, idx) => (
                    <li key={idx}>{c.message}</li>
                  ))}
                </ul>
              </div>
            </div>
            <label className="flex items-center gap-2 pt-1 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={overrideConflict}
                onChange={(e) => {
                  setOverrideConflict(e.target.checked);
                  setErrors((prev) => ({ ...prev, conflict: '' }));
                }}
                className="rounded border-amber-400"
              />
              <span>Authorize scheduling conflict override</span>
            </label>
            {errors.conflict && <p className="text-rose-700 font-medium">{errors.conflict}</p>}
          </div>
        )}

        <div>
          <label htmlFor="resched-reason" className="block font-semibold text-slate-700 mb-1">
            Reason for Rescheduling <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="resched-reason"
            rows={2}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setErrors((prev) => ({ ...prev, reason: '' }));
            }}
            placeholder="Explain why the interview slot is changing (logged in history & sent to student)..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
          {errors.reason && <p role="alert" className="mt-1 text-rose-600">{errors.reason}</p>}
        </div>
      </div>
    </Modal>
  );
}

/**
 * Cancel interview modal requiring a cancellation reason and confirmation. Never deletes the record.
 */
export function CancelInterviewModal({
  interview,
  studentName,
  onClose,
  onConfirmCancel,
}: {
  interview: AdminInterviewRecord | null;
  studentName: string;
  onClose: () => void;
  onConfirmCancel: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (interview) {
      setReason('');
      setError(undefined);
    }
  }, [interview]);

  if (!interview) return null;

  const handleConfirm = () => {
    const err = validateCancelReason(reason);
    if (err) {
      setError(err);
      return;
    }
    onConfirmCancel(reason.trim());
  };

  return (
    <Modal
      isOpen={Boolean(interview)}
      onClose={onClose}
      title="Cancel Interview"
      subtitle={`${studentName} · ${interview.interviewCode} (${interview.round})`}
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Keep Scheduled
          </PrimaryButton>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer w-full sm:w-auto"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Confirm Cancellation</span>
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-900">
          <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Cancelling sets interview status to <strong>Cancelled</strong>, notifies participants,
            and preserves the original schedule ({formatIsoDateDisplay(interview.date)} ·{' '}
            {formatTimeRange(interview.startTime, interview.endTime)}) in audit history. Records are
            never permanently deleted.
          </p>
        </div>

        <div>
          <label htmlFor="cancel-interview-reason" className="block font-semibold text-slate-700 mb-1">
            Cancellation Reason <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="cancel-interview-reason"
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError(undefined);
            }}
            placeholder="Provide reason for cancellation (e.g., panel rescheduled campus drive, student unavailable)..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
          {error && <p role="alert" className="mt-1 text-rose-600">{error}</p>}
        </div>
      </div>
    </Modal>
  );
}

const RATING_FIELDS: Array<{
  key:
    | 'technicalKnowledge'
    | 'communicationSkills'
    | 'problemSolvingSkills'
    | 'subjectKnowledge'
    | 'confidence'
    | 'overallPerformance';
  label: string;
}> = [
  { key: 'technicalKnowledge', label: 'Technical Knowledge' },
  { key: 'communicationSkills', label: 'Communication Skills' },
  { key: 'problemSolvingSkills', label: 'Problem-Solving Skills' },
  { key: 'subjectKnowledge', label: 'Subject Knowledge' },
  { key: 'confidence', label: 'Confidence' },
  { key: 'overallPerformance', label: 'Overall Performance' },
];

/**
 * Structured Interview Feedback & Result Modal.
 */
export function InterviewFeedbackModal({
  interview,
  studentName,
  onClose,
  onSaveFeedback,
}: {
  interview: AdminInterviewRecord | null;
  studentName: string;
  onClose: () => void;
  onSaveFeedback: (payload: SubmitFeedbackPayload) => void;
}) {
  const [ratings, setRatings] = useState({
    technicalKnowledge: 4,
    communicationSkills: 4,
    problemSolvingSkills: 4,
    subjectKnowledge: 4,
    confidence: 4,
    overallPerformance: 4,
  });
  const [interviewerComments, setInterviewerComments] = useState('');
  const [strengths, setStrengths] = useState('');
  const [areasForImprovement, setAreasForImprovement] = useState('');
  const [approvedForStudentView, setApprovedForStudentView] = useState(false);
  const [result, setResult] = useState<InterviewResult>('Pending');
  const [resultRemark, setResultRemark] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (interview) {
      const fb = interview.feedback;
      setRatings({
        technicalKnowledge: fb?.technicalKnowledge ?? 4,
        communicationSkills: fb?.communicationSkills ?? 4,
        problemSolvingSkills: fb?.problemSolvingSkills ?? 4,
        subjectKnowledge: fb?.subjectKnowledge ?? 4,
        confidence: fb?.confidence ?? 4,
        overallPerformance: fb?.overallPerformance ?? 4,
      });
      setInterviewerComments(fb?.interviewerComments ?? '');
      setStrengths(fb?.strengths ?? '');
      setAreasForImprovement(fb?.areasForImprovement ?? '');
      setApprovedForStudentView(fb?.approvedForStudentView ?? false);
      setResult(interview.result);
      setResultRemark(interview.resultRemark ?? '');
      setErrors({});
    }
  }, [interview]);

  if (!interview) return null;

  const handleSave = () => {
    const nextErrors = validateFeedbackForm({
      interviewerComments,
      strengths,
      areasForImprovement,
    });
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onSaveFeedback({
      ...ratings,
      interviewerComments: interviewerComments.trim(),
      strengths: strengths.trim(),
      areasForImprovement: areasForImprovement.trim(),
      internalFeedbackOnly: !approvedForStudentView,
      approvedForStudentView,
      result,
      resultRemark: resultRemark.trim() || undefined,
    });
  };

  return (
    <Modal
      isOpen={Boolean(interview)}
      onClose={onClose}
      title={interview.feedback ? 'Edit Interview Feedback' : 'Add Interview Feedback'}
      subtitle={`${studentName} · ${interview.round} (${interview.interviewCode})`}
      maxWidthClass="max-w-2xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            leftIcon={<ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={handleSave}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Save Evaluation &amp; Result
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-blue-900">
          Recording interview results here evaluates this round only. Final Application Status
          (Selected / Offered / Rejected) is managed separately inside{' '}
          <strong>Applications Management</strong>.
        </div>

        {/* 6 Structured Rating Criteria */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {RATING_FIELDS.map((field) => {
            const val = ratings[field.key];
            return (
              <div
                key={field.key}
                className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <span className="font-semibold text-slate-800">{field.label}</span>
                <div className="flex items-center gap-1" role="radiogroup" aria-label={field.label}>
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      type="button"
                      role="radio"
                      aria-checked={val === score}
                      aria-label={`${field.label}: ${score} out of 5`}
                      onClick={() => setRatings((prev) => ({ ...prev, [field.key]: score }))}
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                        score <= val
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {score}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <label htmlFor="fb-comments" className="block font-semibold text-slate-700 mb-1">
            Interviewer Comments <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="fb-comments"
            rows={3}
            value={interviewerComments}
            onChange={(e) => {
              setInterviewerComments(e.target.value);
              setErrors((prev) => ({ ...prev, interviewerComments: '' }));
            }}
            placeholder="Summarize technical depth, coding approach, and overall round performance..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
          {errors.interviewerComments && (
            <p role="alert" className="mt-1 text-rose-600">{errors.interviewerComments}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="fb-strengths" className="block font-semibold text-slate-700 mb-1">
              Strengths
            </label>
            <textarea
              id="fb-strengths"
              rows={2}
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              placeholder="Key standout strengths observed..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="fb-improvements" className="block font-semibold text-slate-700 mb-1">
              Areas for Improvement
            </label>
            <textarea
              id="fb-improvements"
              rows={2}
              value={areasForImprovement}
              onChange={(e) => setAreasForImprovement(e.target.value)}
              placeholder="Topics to strengthen for upcoming rounds..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>

        {/* Result & Visibility */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label htmlFor="fb-result" className="block font-semibold text-slate-700 mb-1">
              Interview Round Result
            </label>
            <select
              id="fb-result"
              value={result}
              onChange={(e) => setResult(e.target.value as InterviewResult)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              {INTERVIEW_RESULT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="fb-result-remark" className="block font-semibold text-slate-700 mb-1">
              Result Remark (Optional)
            </label>
            <input
              id="fb-result-remark"
              type="text"
              value={resultRemark}
              onChange={(e) => setResultRemark(e.target.value)}
              placeholder="e.g., Recommended for Final HR Round"
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-amber-950 cursor-pointer">
          <input
            type="checkbox"
            checked={approvedForStudentView}
            onChange={(e) => setApprovedForStudentView(e.target.checked)}
            className="mt-0.5 rounded border-amber-400"
          />
          <div>
            <span className="font-semibold flex items-center gap-1">
              {approvedForStudentView ? (
                <Star className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
              )}
              Approve feedback for Student View
            </span>
            <p className="text-[11px] text-amber-800 mt-0.5">
              Unchecked = Internal Staff Feedback only (strictly hidden from student). Checked =
              Student can view approved evaluation summary.
            </p>
          </div>
        </label>
      </div>
    </Modal>
  );
}
