import {
  Ban,
  CalendarClock,
  Clock,
  Eye,
  GitCommitVertical,
  MapPin,
} from 'lucide-react';
import type { StudentApplication } from '../../data/applicationsMockData';
import { canWithdrawApplication } from '../../utils/applicationsFilter';
import {
  formatRoundLocationSummary,
  summarizeApplicationInterviewRounds,
} from '../../utils/interviewRoundHelpers';
import { StatusBadge } from '../common/StatusBadge';
import { CompanyLogoAvatar } from '../admin/companies/CompanySharedComponents';
import { OfferDetailsCard } from './OfferDetailsCard';

interface ApplicationCardProps {
  application: StudentApplication;
  onViewDetails: (application: StudentApplication) => void;
  onViewTimeline: (application: StudentApplication) => void;
  onViewInterview: (application: StudentApplication) => void;
  onWithdraw: (application: StudentApplication) => void;
}

export function ApplicationCard({
  application,
  onViewDetails,
  onViewTimeline,
  onViewInterview,
  onWithdraw,
}: ApplicationCardProps) {
  const withdrawCheck = canWithdrawApplication(application);
  const rounds = application.interviewRounds ?? [];
  const roundsSummary = summarizeApplicationInterviewRounds(rounds);
  const showInterviewButton = Boolean(
    rounds.length > 0 ||
      (application.interview &&
        (application.status === 'Interview Scheduled' ||
          application.status === 'Interview Completed'))
  );
  const showOfferCard = Boolean(
    application.offer &&
      (application.status === 'Selected' || application.status === 'Offered')
  );

  return (
    <article
      aria-label={`${application.designation} at ${application.company}`}
      className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300/90 transition-colors space-y-4"
    >
      {/* Top Row: Company Info + Status Badge */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <CompanyLogoAvatar
            name={application.company}
            initials={application.companyInitials}
            logoTint={application.companyTint}
            logoUrl={application.companyLogoUrl}
            size="lg"
          />

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="font-display text-base font-semibold text-slate-900 leading-snug">
                {application.designation}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
              <span className="font-medium text-slate-800">{application.company}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                {application.location} ({application.workMode})
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between sm:flex-col sm:items-end gap-1.5 shrink-0">
          <StatusBadge status={application.status} />
          <span className="font-mono text-[11px] text-slate-400">{application.id}</span>
        </div>
      </div>

      {/* Metadata Line (Zero-pill structured text with tabular numerals) */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
        <span className="font-medium text-slate-700">{application.employmentType}</span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span className="font-mono font-semibold text-slate-800">{application.salaryPackage}</span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span className="font-mono text-[11px]">Applied {application.appliedDate}</span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          Updated {application.lastUpdatedDate}
        </span>
      </div>

      {/* Current Stage Preview */}
      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
        <span className="font-semibold text-slate-800">{application.currentStage}:</span>{' '}
        {application.hrRemarks}
      </p>

      {/* Multi-Round / Corner-Case Status Callout */}
      {rounds.length > 0 && roundsSummary.latestRound && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs space-y-1 ${
            roundsSummary.allCancelled
              ? 'border-rose-200 bg-rose-50/70 text-rose-900'
              : roundsSummary.postponedCount > 0 && roundsSummary.activeCount > 0
                ? 'border-amber-200 bg-amber-50/70 text-amber-900'
                : 'border-blue-200/80 bg-blue-50/60 text-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
            <span>
              {rounds.length > 1
                ? `${rounds.length} Interview Rounds · Latest: Round ${roundsSummary.latestRound.roundNumber} (${roundsSummary.latestRound.roundName})`
                : `Round ${roundsSummary.latestRound.roundNumber}: ${roundsSummary.latestRound.roundName}`}
            </span>
            <span className="font-mono text-[11px]">
              {roundsSummary.nextUpcomingRound
                ? `${roundsSummary.nextUpcomingRound.scheduledDate} · ${roundsSummary.nextUpcomingRound.startTime}`
                : roundsSummary.allCancelled
                  ? 'All Rounds Cancelled'
                  : roundsSummary.latestRound.status}
            </span>
          </div>
          {roundsSummary.nextUpcomingRound ? (
            <p className="text-[11px] opacity-90">
              {roundsSummary.nextUpcomingRound.status === 'Rescheduled' &&
              roundsSummary.nextUpcomingRound.previousDate
                ? `Postponed from ${roundsSummary.nextUpcomingRound.previousDate} (${roundsSummary.nextUpcomingRound.statusReason || 'Rescheduled'}) · `
                : ''}
              {formatRoundLocationSummary(roundsSummary.nextUpcomingRound)}
            </p>
          ) : roundsSummary.allCancelled && roundsSummary.latestRound.statusReason ? (
            <p className="text-[11px]">{roundsSummary.latestRound.statusReason}</p>
          ) : null}
        </div>
      )}

      {/* Special Offer / Selection Card when Selected or Offered */}
      {showOfferCard && application.offer && (
        <OfferDetailsCard
          company={application.company}
          designation={application.designation}
          offer={application.offer}
          compact
        />
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => onViewDetails(application)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>View Details</span>
          </button>

          <button
            type="button"
            onClick={() => onViewTimeline(application)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <GitCommitVertical className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span>View Timeline</span>
          </button>

          {showInterviewButton && (
            <button
              type="button"
              onClick={() => onViewInterview(application)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/70 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {rounds.length > 1
                  ? `View Interviews (${rounds.length})`
                  : 'View Interview Details'}
              </span>
            </button>
          )}
        </div>

        {withdrawCheck.allowed && (
          <button
            type="button"
            onClick={() => onWithdraw(application)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Withdraw Application</span>
          </button>
        )}
      </div>
    </article>
  );
}
