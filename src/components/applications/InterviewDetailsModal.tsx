import { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  UserCheck,
  Video,
  XCircle,
} from 'lucide-react';
import type { StudentApplication } from '../../data/applicationsMockData';
import { formatIsoDateDisplay } from '../../utils/adminStudentsHelpers';
import { getSafeExternalUrl } from '../../utils/inputSecurity';
import {
  isInterviewRoundPastDue,
  summarizeApplicationInterviewRounds,
} from '../../utils/interviewRoundHelpers';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';

interface InterviewDetailsModalProps {
  application: StudentApplication | null;
  onClose: () => void;
}

export function InterviewDetailsModal({ application, onClose }: InterviewDetailsModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const rounds = application?.interviewRounds ?? [];
  const legacyInterview = application?.interview;
  const hasAnyInterview = Boolean(application && (rounds.length > 0 || legacyInterview));
  const summary = summarizeApplicationInterviewRounds(rounds);

  const handleCopyLink = (link: string, key: string) => {
    if (!link) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
    setCopiedId(key);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <Modal
      isOpen={hasAnyInterview}
      onClose={onClose}
      title={rounds.length > 1 ? `Interview Rounds (${rounds.length})` : 'Interview Details'}
      subtitle={
        application ? `${application.company} · ${application.designation}` : undefined
      }
      maxWidthClass="max-w-2xl"
      fullScreenMobile
      footer={
        <PrimaryButton
          type="button"
          fullWidth={false}
          onClick={onClose}
          className="w-full sm:w-auto"
        >
          Close
        </PrimaryButton>
      }
    >
      {application && rounds.length > 0 ? (
        <div className="space-y-4">
          {/* Multi-Round & Application State Overview */}
          {application.status === 'Selected' && (
            <div className="rounded-xl border border-violet-200 bg-violet-50/70 px-4 py-3 text-xs text-violet-950">
              <strong>Selected · Multi-Round Process:</strong> Your application has reached the{' '}
              <strong>Selected</strong> stage while additional verification or final rounds below
              are tracked transparently.
            </div>
          )}

          {summary.allCancelled && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900"
            >
              <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong>All Scheduled Rounds Cancelled:</strong> Check each round&apos;s
                cancellation note below. The Placement Cell will notify you if a replacement round
                is scheduled.
              </p>
            </div>
          )}

          <div className="space-y-3.5">
            {rounds.map((round) => {
              const safeUrl = round.meetingLink ? getSafeExternalUrl(round.meetingLink) : null;
              const isPostponed = round.status === 'Rescheduled' || round.rescheduleCount > 0;
              const isCancelled = round.status === 'Cancelled' || round.status === 'No Show';
              const isOnHold = round.status === 'On Hold';
              const pastDue = isInterviewRoundPastDue(round);

              return (
                <article
                  key={round.id}
                  className="rounded-xl border border-slate-200/90 bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-5 items-center rounded-md bg-indigo-50 px-2 font-mono text-[10.5px] font-bold text-indigo-700">
                          Round {round.roundNumber}
                        </span>
                        <h3 className="font-semibold text-slate-900 text-sm">{round.roundName}</h3>
                      </div>
                      <p className="mt-1 font-mono text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {formatIsoDateDisplay(round.scheduledDate)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {round.startTime}
                          {round.endTime ? ` – ${round.endTime}` : ''}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          isCancelled
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : round.status === 'Rescheduled'
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : isOnHold
                                ? 'border-slate-300 bg-slate-100 text-slate-700'
                                : round.status === 'Completed'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {round.status === 'Rescheduled' ? 'Postponed / New Date' : round.status}
                      </span>
                      {round.outcome !== 'Pending' && round.outcome !== 'Cancelled' && (
                        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          {round.outcome}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Mode & Venue / Platform Details */}
                  <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 space-y-2 text-xs">
                    <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                      {round.mode === 'Virtual' ? (
                        <Video className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
                      ) : round.mode === 'On-Campus (Company)' ? (
                        <Building2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
                      ) : (
                        <MapPin className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
                      )}
                      <span>Mode: {round.mode}</span>
                    </p>

                    {round.mode === 'Virtual' ? (
                      <div className="space-y-2 pl-5">
                        <p className="text-slate-700">
                          Platform:{' '}
                          <strong className="text-slate-900">
                            {round.platformName?.trim() || 'To be confirmed'}
                          </strong>
                        </p>
                        {safeUrl ? (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-mono text-xs text-indigo-700 hover:underline break-all"
                            >
                              <span>{safeUrl}</span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyLink(safeUrl, round.id)}
                              className="self-start sm:self-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                            >
                              {copiedId === round.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          <p className="text-amber-700 font-medium">
                            Meeting link has not been shared yet — check back before your slot or
                            contact the Placement Cell.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1 pl-5">
                        {round.venueName && (
                          <p className="font-semibold text-slate-900">{round.venueName}</p>
                        )}
                        {round.venueAddress && (
                          <p className="text-slate-600 leading-relaxed">{round.venueAddress}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Edge-case status banners */}
                  {(isPostponed || isCancelled || isOnHold || round.statusReason) && (
                    <div
                      className={`rounded-lg border px-3 py-2 text-xs space-y-0.5 ${
                        isCancelled
                          ? 'border-rose-200 bg-rose-50 text-rose-900'
                          : isOnHold
                            ? 'border-slate-300 bg-slate-100 text-slate-800'
                            : 'border-amber-200 bg-amber-50 text-amber-900'
                      }`}
                    >
                      {round.previousDate && (
                        <p className="font-semibold flex items-center gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            Postponed from {formatIsoDateDisplay(round.previousDate)} at{' '}
                            {round.previousStartTime}
                          </span>
                        </p>
                      )}
                      {round.statusReason && <p>{round.statusReason}</p>}
                    </div>
                  )}

                  {pastDue && (
                    <p className="text-[11px] font-medium text-amber-700">
                      This interview date has passed and is awaiting outcome or reschedule update
                      from the Placement Cell.
                    </p>
                  )}

                  {round.panelName && (
                    <div className="text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Interview Panel: </span>
                      {round.panelName}
                    </div>
                  )}

                  {round.instructions && (
                    <div className="text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Instructions: </span>
                      {round.instructions}
                    </div>
                  )}

                  {round.documentsToBring && (
                    <div className="text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Documents to Carry: </span>
                      {round.documentsToBring}
                    </div>
                  )}

                  {round.preparationGuidelines && (
                    <div className="text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Preparation Guidelines: </span>
                      {round.preparationGuidelines}
                    </div>
                  )}

                  {round.feedbackSummary && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950 space-y-1">
                      <p className="font-semibold">
                        Shared Interview Feedback · Overall {round.feedbackSummary.overallPerformance}/5
                      </p>
                      {round.feedbackSummary.interviewerComments && (
                        <p>{round.feedbackSummary.interviewerComments}</p>
                      )}
                      {round.feedbackSummary.strengths && (
                        <p className="text-emerald-900">
                          <strong>Strengths:</strong> {round.feedbackSummary.strengths}
                        </p>
                      )}
                      {round.feedbackSummary.areasForImprovement && (
                        <p className="text-emerald-900">
                          <strong>Areas to Improve:</strong> {round.feedbackSummary.areasForImprovement}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <section className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5 text-xs">
            <h3 className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-slate-500">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Placement Coordinator Support
            </h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                info@tts.net.in
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                +91 86456 28278
              </span>
            </div>
          </section>
        </div>
      ) : (
        application &&
        legacyInterview && (
          <div className="space-y-5">
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 ${
                legacyInterview.status === 'Upcoming'
                  ? 'border-indigo-200/80 bg-indigo-50/70 text-indigo-900'
                  : 'border-emerald-200/80 bg-emerald-50/70 text-emerald-900'
              }`}
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                {legacyInterview.status === 'Upcoming' ? (
                  <Clock className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {legacyInterview.status === 'Upcoming'
                    ? 'Upcoming Interview Scheduled'
                    : 'Interview Round Completed'}
                </span>
              </div>
              <span className="font-mono text-xs font-semibold">{legacyInterview.mode} Mode</span>
            </div>

            <dl className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100 text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-4 py-3">
                <dt className="text-slate-500">Interview Round</dt>
                <dd className="font-semibold text-slate-900 sm:text-right">
                  {legacyInterview.round}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-4 py-3">
                <dt className="inline-flex items-center gap-1.5 text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Date &amp; Time
                </dt>
                <dd className="font-mono text-xs font-semibold text-slate-900 sm:text-right">
                  {legacyInterview.date} · {legacyInterview.time}
                </dd>
              </div>
            </dl>
          </div>
        )
      )}
    </Modal>
  );
}
