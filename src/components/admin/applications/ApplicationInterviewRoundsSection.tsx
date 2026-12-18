import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  MapPin,
  PauseCircle,
  Plus,
  UserX,
  Video,
  XCircle,
} from 'lucide-react';
import type {
  AdminApplicationStatus,
  ApplicationInterviewRound,
  InterviewRoundStatus,
  ShortcutInterviewMode,
} from '../../../data/adminApplicationsMockData';
import type { CompanyRecord } from '../../../data/adminCompaniesMockData';
import type { UpdateInterviewRoundActionPayload } from '../../../utils/adminApplicationsApi';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { getSafeExternalUrl } from '../../../utils/inputSecurity';
import {
  SHORTCUT_INTERVIEW_MODE_OPTIONS,
  buildModeLogisticsDefaults,
  isInterviewRoundOpen,
  isInterviewRoundPastDue,
  summarizeApplicationInterviewRounds,
  validateShortcutInterviewInput,
} from '../../../utils/interviewRoundHelpers';

const ROUND_STATUS_BADGE_MAP: Record<
  InterviewRoundStatus,
  { bg: string; text: string; border: string; label: string }
> = {
  Scheduled: {
    bg: 'bg-blue-50',
    text: 'text-[#2563EB]',
    border: 'border-blue-200',
    label: 'Scheduled',
  },
  Rescheduled: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    label: 'Postponed / Rescheduled',
  },
  Completed: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    label: 'Completed',
  },
  Cancelled: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    label: 'Cancelled',
  },
  'No Show': {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-300',
    label: 'Candidate No Show',
  },
  'On Hold': {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    label: 'On Hold',
  },
};

export function InterviewRoundStatusBadge({ status }: { status: InterviewRoundStatus }) {
  const cfg = ROUND_STATUS_BADGE_MAP[status] ?? ROUND_STATUS_BADGE_MAP.Scheduled;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      {cfg.label}
    </span>
  );
}

export function InterviewRoundsTableBadge({
  rounds,
}: {
  rounds?: ApplicationInterviewRound[];
}) {
  if (!rounds || rounds.length === 0) return null;
  const summary = summarizeApplicationInterviewRounds(rounds);
  const latest = summary.latestRound;
  if (!latest) return null;

  const badgeTone = summary.allCancelled
    ? 'border-rose-200 bg-rose-50 text-rose-700'
    : summary.postponedCount > 0 && summary.activeCount > 0
      ? 'border-amber-200 bg-amber-50 text-amber-800'
      : summary.onHoldCount > 0
        ? 'border-slate-300 bg-slate-100 text-slate-700'
        : 'border-blue-200 bg-blue-50 text-[#2563EB]';

  const statusTag = summary.allCancelled
    ? 'All Cancelled'
    : summary.nextUpcomingRound
      ? `R${summary.nextUpcomingRound.roundNumber} ${
          summary.nextUpcomingRound.status === 'Rescheduled'
            ? 'Postponed'
            : summary.nextUpcomingRound.status
        }`
      : `R${latest.roundNumber} ${latest.outcome !== 'Pending' ? latest.outcome : latest.status}`;

  return (
    <span
      className={`mt-1 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${badgeTone}`}
    >
      <Calendar className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
      <span>
        {summary.total} {summary.total === 1 ? 'Round' : 'Rounds'} · {statusTag}
      </span>
    </span>
  );
}

interface ApplicationInterviewRoundsSectionProps {
  applicationId: string;
  applicationStatus: AdminApplicationStatus;
  rounds: ApplicationInterviewRound[];
  company?: CompanyRecord;
  onScheduleNewRound?: () => void;
  onUpdateRound?: (
    applicationId: string,
    roundId: string,
    payload: UpdateInterviewRoundActionPayload
  ) => Promise<{ ok: boolean; error?: string }>;
}

type ActiveRoundAction = {
  round: ApplicationInterviewRound;
  type: 'POSTPONE' | 'CANCEL' | 'HOLD' | 'NO_SHOW' | 'COMPLETE' | 'EDIT';
};

export function ApplicationInterviewRoundsSection({
  applicationId,
  applicationStatus,
  rounds,
  company,
  onScheduleNewRound,
  onUpdateRound,
}: ApplicationInterviewRoundsSectionProps) {
  const [activeAction, setActiveAction] = useState<ActiveRoundAction | null>(null);
  const [formDate, setFormDate] = useState('');
  const [formStartTime, setFormStartTime] = useState('');
  const [formEndTime, setFormEndTime] = useState('');
  const [formMode, setFormMode] = useState<ShortcutInterviewMode>('Virtual');
  const [formPlatform, setFormPlatform] = useState('');
  const [formLink, setFormLink] = useState('');
  const [formVenueName, setFormVenueName] = useState('');
  const [formVenueAddress, setFormVenueAddress] = useState('');
  const [formInstructions, setFormInstructions] = useState('');
  const [formOutcome, setFormOutcome] = useState<'Cleared' | 'Selected' | 'Rejected' | 'On Hold'>('Cleared');
  const [formReason, setFormReason] = useState('');
  const [formOverrideConflict, setFormOverrideConflict] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const summary = summarizeApplicationInterviewRounds(rounds);
  const canSchedule =
    applicationStatus !== 'Rejected' &&
    applicationStatus !== 'Withdrawn' &&
    applicationStatus !== 'Offered';

  const normalizeShortcutMode = (mode: string): ShortcutInterviewMode => {
    if (
      mode === 'Virtual' ||
      mode === 'On-Campus (Company)' ||
      mode === 'On Technokraft Office' ||
      mode === 'Other Venue'
    ) {
      return mode;
    }
    if (mode === 'Online') return 'Virtual';
    return 'Other Venue';
  };

  const openRoundAction = (
    round: ApplicationInterviewRound,
    type: ActiveRoundAction['type']
  ) => {
    const normalizedMode = normalizeShortcutMode(round.mode);
    setActiveAction({ round, type });
    setFormDate(round.scheduledDate);
    setFormStartTime((round.startTime || '').slice(0, 5));
    setFormEndTime((round.endTime || '').slice(0, 5));
    setFormMode(normalizedMode);
    setFormPlatform(round.platformName ?? '');
    setFormLink(round.meetingLink ?? '');
    setFormVenueName(round.venueName ?? '');
    setFormVenueAddress(round.venueAddress ?? '');
    setFormInstructions(round.instructions ?? '');
    setFormOutcome('Cleared');
    setFormReason('');
    setFormOverrideConflict(false);
    setFormError('');
  };

  const handleModeSwitch = (nextMode: ShortcutInterviewMode) => {
    setFormMode(nextMode);
    const defaults = buildModeLogisticsDefaults(nextMode, company);
    setFormPlatform(defaults.platformName);
    setFormLink(nextMode === activeAction?.round.mode ? activeAction.round.meetingLink ?? '' : '');
    setFormVenueName(defaults.venueName);
    setFormVenueAddress(defaults.venueAddress);
    setFormError('');
  };

  const handleSubmitAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAction || !onUpdateRound) return;

    const { round, type } = activeAction;
    if ((type === 'POSTPONE' || type === 'CANCEL' || type === 'HOLD') && !formReason.trim()) {
      setFormError('Please provide a reason so both Admin history and Student status stay informed.');
      return;
    }

    if (type === 'POSTPONE' || type === 'EDIT') {
      const validationErr = validateShortcutInterviewInput({
        roundName: round.roundName,
        scheduledDate: formDate,
        startTime: formStartTime,
        endTime: formEndTime,
        mode: formMode,
        meetingLink: formLink,
        venueName: formVenueName,
        venueAddress: formVenueAddress,
      });
      if (validationErr) {
        setFormError(validationErr);
        return;
      }
    }

    setSubmitting(true);
    setFormError('');
    try {
      const res = await onUpdateRound(applicationId, round.id, {
        action: type,
        scheduledDate: type === 'POSTPONE' || type === 'EDIT' ? formDate : undefined,
        startTime: type === 'POSTPONE' || type === 'EDIT' ? formStartTime : undefined,
        endTime: type === 'POSTPONE' || type === 'EDIT' ? formEndTime || undefined : undefined,
        mode: type === 'POSTPONE' || type === 'EDIT' ? formMode : undefined,
        platformName: type === 'POSTPONE' || type === 'EDIT' ? formPlatform : undefined,
        meetingLink: type === 'POSTPONE' || type === 'EDIT' ? formLink : undefined,
        venueName: type === 'POSTPONE' || type === 'EDIT' ? formVenueName : undefined,
        venueAddress: type === 'POSTPONE' || type === 'EDIT' ? formVenueAddress : undefined,
        instructions: type === 'POSTPONE' || type === 'EDIT' ? formInstructions : undefined,
        outcome: type === 'COMPLETE' ? formOutcome : undefined,
        reason: formReason.trim() || undefined,
        allowConflictOverride: formOverrideConflict,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Unable to update interview round.');
        return;
      }
      setActiveAction(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Header & Multi-round contextual guidance */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5">
        <div>
          <p className="font-semibold text-slate-900">
            Interview Rounds Track ({rounds.length})
          </p>
          <p className="mt-0.5 text-[11px] text-slate-600">
            {rounds.length === 0
              ? 'No interview rounds scheduled yet for this application.'
              : `${summary.activeCount} active · ${summary.completedCount} completed · ${summary.postponedCount} postponed · ${summary.cancelledCount} cancelled`}
          </p>
        </div>

        {canSchedule && onScheduleNewRound && (
          <button
            type="button"
            onClick={onScheduleNewRound}
            className="inline-flex items-center justify-center gap-1.5 min-h-[36px] rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{rounds.length > 0 ? `Schedule Round ${rounds.length + 1}` : 'Schedule Interview'}</span>
          </button>
        )}
      </div>

      {applicationStatus === 'Selected' && (
        <div className="flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50/80 px-3.5 py-2.5 text-violet-900">
          <AlertTriangle className="h-4 w-4 text-violet-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Multi-Round Track Active:</strong> This application is currently marked{' '}
            <strong>Selected</strong>. You can still schedule or update additional client/HR rounds
            without overriding selection history.
          </p>
        </div>
      )}

      {summary.allCancelled && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-900"
        >
          <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>All Scheduled Rounds Cancelled:</strong> The student sees the cancellation
            reasons on their dashboard. Schedule a replacement round or update the application
            status.
          </p>
        </div>
      )}

      {summary.hasMissingVirtualLink && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-amber-900">
          <Video className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Virtual Link Pending:</strong> At least one active Virtual round does not have a
            meeting link yet. Use <strong>Edit Details</strong> once the link is ready.
          </p>
        </div>
      )}

      {/* Chronological Round Cards */}
      {rounds.length > 0 && (
        <div className="space-y-3">
          {rounds.map((round) => {
            const safeUrl = round.meetingLink ? getSafeExternalUrl(round.meetingLink) : null;
            const pastDue = isInterviewRoundPastDue(round);
            const openForAction = isInterviewRoundOpen(round.status);

            return (
              <article
                key={round.id}
                className="rounded-xl border border-slate-200/90 bg-white p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-5 items-center rounded-md bg-slate-100 px-2 font-mono text-[10.5px] font-bold text-slate-700">
                        Round {round.roundNumber}
                      </span>
                      <h4 className="font-semibold text-slate-900 text-sm">{round.roundName}</h4>
                      <InterviewRoundStatusBadge status={round.status} />
                      {round.outcome !== 'Pending' && round.outcome !== 'Cancelled' && (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          Outcome: {round.outcome}
                        </span>
                      )}
                      {pastDue && (
                        <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          Slot Date Passed — Update Status
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-600">
                      <Clock className="inline h-3 w-3 mr-1 text-slate-400" aria-hidden="true" />
                      {formatIsoDateDisplay(round.scheduledDate)} · {round.startTime}
                      {round.endTime ? ` – ${round.endTime}` : ''} · <strong>{round.mode}</strong>
                    </p>
                  </div>
                </div>

                {/* Mode Logistics */}
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5 space-y-1">
                  {round.mode === 'Virtual' ? (
                    <>
                      <p className="font-medium text-slate-800 inline-flex items-center gap-1.5">
                        <Video className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        <span>
                          Platform:{' '}
                          {round.platformName?.trim()
                            ? round.platformName
                            : 'Not specified (Optional)'}
                        </span>
                      </p>
                      {safeUrl ? (
                        <p className="text-[11px] break-all">
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[#2563EB] hover:underline"
                          >
                            <span>{safeUrl}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        </p>
                      ) : (
                        <p className="text-[11px] text-amber-700 font-medium">
                          Meeting link not added yet (optional) — can be attached via Edit Details.
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="space-y-0.5">
                      <p className="font-medium text-slate-800 inline-flex items-center gap-1.5">
                        {round.mode === 'On-Campus (Company)' ? (
                          <Building2 className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        ) : (
                          <MapPin className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        )}
                        <span>{round.venueName || round.mode}</span>
                      </p>
                      {round.venueAddress && (
                        <p className="text-[11px] text-slate-600 pl-5">{round.venueAddress}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Postponement / Cancellation / Reason Notice */}
                {(round.previousDate || round.statusReason) && (
                  <div
                    className={`rounded-lg border px-3 py-2 text-[11px] space-y-0.5 ${
                      round.status === 'Cancelled' || round.status === 'No Show'
                        ? 'border-rose-200 bg-rose-50/70 text-rose-900'
                        : 'border-amber-200 bg-amber-50/70 text-amber-900'
                    }`}
                  >
                    {round.previousDate && (
                      <p className="font-semibold">
                        Postponed from {formatIsoDateDisplay(round.previousDate)} at{' '}
                        {round.previousStartTime} (Rescheduled {round.rescheduleCount}x)
                      </p>
                    )}
                    {round.statusReason && <p>{round.statusReason}</p>}
                  </div>
                )}

                {round.instructions && (
                  <p className="text-[11px] text-slate-600">
                    <strong>Instructions:</strong> {round.instructions}
                  </p>
                )}

                {/* Per-round Actions */}
                {onUpdateRound && round.status !== 'Cancelled' && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => openRoundAction(round, 'EDIT')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" aria-hidden="true" />
                      <span>Edit Link / Venue</span>
                    </button>

                    {openForAction && (
                      <>
                        <button
                          type="button"
                          onClick={() => openRoundAction(round, 'COMPLETE')}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Complete &amp; Outcome</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openRoundAction(round, 'POSTPONE')}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                        >
                          <CalendarClock className="h-3 w-3" aria-hidden="true" />
                          <span>Postpone</span>
                        </button>
                        {round.status !== 'On Hold' && (
                          <button
                            type="button"
                            onClick={() => openRoundAction(round, 'HOLD')}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <PauseCircle className="h-3 w-3" aria-hidden="true" />
                            <span>Hold</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openRoundAction(round, 'NO_SHOW')}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <UserX className="h-3 w-3" aria-hidden="true" />
                          <span>No Show</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openRoundAction(round, 'CANCEL')}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <XCircle className="h-3 w-3" aria-hidden="true" />
                          <span>Cancel Round</span>
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Inline Action Drawer/Form rendered right inside this round card */}
                {activeAction && activeAction.round.id === round.id && (
                  <form
                    onSubmit={(e) => void handleSubmitAction(e)}
                    className="mt-2 rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-blue-200/70 pb-2">
                      <h4 className="font-bold text-slate-900">
                        {activeAction.type === 'POSTPONE' && `Postpone / Reschedule Round ${activeAction.round.roundNumber}`}
                        {activeAction.type === 'CANCEL' && `Cancel Round ${activeAction.round.roundNumber}`}
                        {activeAction.type === 'HOLD' && `Put Round ${activeAction.round.roundNumber} On Hold`}
                        {activeAction.type === 'NO_SHOW' && `Mark Candidate No Show — Round ${activeAction.round.roundNumber}`}
                        {activeAction.type === 'COMPLETE' && `Complete Round ${activeAction.round.roundNumber} & Record Outcome`}
                        {activeAction.type === 'EDIT' && `Edit Details — Round ${activeAction.round.roundNumber}`}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setActiveAction(null)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>

                    {(activeAction.type === 'POSTPONE' || activeAction.type === 'EDIT') && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              {activeAction.type === 'POSTPONE' ? 'New Date *' : 'Date *'}
                            </label>
                            <input
                              type="date"
                              value={formDate}
                              onChange={(e) => setFormDate(e.target.value)}
                              className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Start Time *</label>
                            <input
                              type="time"
                              value={formStartTime}
                              onChange={(e) => setFormStartTime(e.target.value)}
                              className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">End Time</label>
                            <input
                              type="time"
                              value={formEndTime}
                              onChange={(e) => setFormEndTime(e.target.value)}
                              className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Mode *</label>
                          <select
                            value={formMode}
                            onChange={(e) => handleModeSwitch(e.target.value as ShortcutInterviewMode)}
                            className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                          >
                            {SHORTCUT_INTERVIEW_MODE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {formMode === 'Virtual' ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">
                                Platform Name (Optional)
                              </label>
                              <input
                                type="text"
                                value={formPlatform}
                                onChange={(e) => setFormPlatform(e.target.value)}
                                placeholder="Microsoft Teams"
                                className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">
                                Meeting Link (Optional)
                              </label>
                              <input
                                type="url"
                                value={formLink}
                                onChange={(e) => setFormLink(e.target.value)}
                                placeholder="https://teams.microsoft.com/..."
                                className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">
                                {formMode === 'Other Venue' ? 'Venue Name *' : 'Location Name'}
                              </label>
                              <input
                                type="text"
                                value={formVenueName}
                                onChange={(e) => setFormVenueName(e.target.value)}
                                className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">Address *</label>
                              <input
                                type="text"
                                value={formVenueAddress}
                                onChange={(e) => setFormVenueAddress(e.target.value)}
                                className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                              />
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Candidate Instructions (Optional)
                          </label>
                          <textarea
                            rows={2}
                            value={formInstructions}
                            onChange={(e) => setFormInstructions(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>

                        {activeAction.type === 'POSTPONE' && (
                          <label className="flex items-center gap-2 text-[11px] font-medium text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formOverrideConflict}
                              onChange={(e) => setFormOverrideConflict(e.target.checked)}
                              className="rounded border-slate-300"
                            />
                            <span>Allow overlapping time slot override if candidate has another round</span>
                          </label>
                        )}
                      </>
                    )}

                    {activeAction.type === 'COMPLETE' && (
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Round Outcome *</label>
                        <select
                          value={formOutcome}
                          onChange={(e) =>
                            setFormOutcome(
                              e.target.value as 'Cleared' | 'Selected' | 'Rejected' | 'On Hold'
                            )
                          }
                          className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                        >
                          <option value="Cleared">Cleared (Advance to Next Round)</option>
                          <option value="Selected">Selected in Final Evaluation</option>
                          <option value="On Hold">On Hold (Awaiting Panel Feedback)</option>
                          <option value="Rejected">Not Cleared / Rejected</option>
                        </select>
                      </div>
                    )}

                    {activeAction.type !== 'EDIT' && (
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          {activeAction.type === 'COMPLETE' || activeAction.type === 'NO_SHOW'
                            ? 'Notes / Remarks'
                            : 'Reason * (Visible on Student & Admin Tracking)'}
                        </label>
                        <textarea
                          rows={2}
                          value={formReason}
                          onChange={(e) => setFormReason(e.target.value)}
                          placeholder={
                            activeAction.type === 'POSTPONE'
                              ? 'e.g., Interview panel rescheduled by hiring manager...'
                              : activeAction.type === 'CANCEL'
                                ? 'e.g., Drive cancelled by company / candidate unavailable...'
                                : 'Enter notes for audit trail...'
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    )}

                    {formError && (
                      <p role="alert" className="text-rose-600 font-medium">
                        {formError}
                      </p>
                    )}

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveAction(null)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-lg bg-[#2563EB] px-3.5 py-1.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                      >
                        {submitting ? 'Saving...' : 'Confirm Update'}
                      </button>
                    </div>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
