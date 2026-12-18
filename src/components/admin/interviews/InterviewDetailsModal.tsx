import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  ExternalLink,
  History,
  Lock,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Star,
  User,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import type { AdminManagedApplication } from '../../../data/adminApplicationsMockData';
import type { CompanyRecord } from '../../../data/adminCompaniesMockData';
import type { AdminInterviewRecord } from '../../../data/adminInterviewsMockData';
import type { AdminJobRecord } from '../../../data/adminJobsMockData';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import {
  calculateAverageFeedbackScore,
  formatTimeRange,
  isPhysicalInterviewMode,
  isVirtualInterviewMode,
} from '../../../utils/adminInterviewsHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { getSafeExternalUrl } from '../../../utils/inputSecurity';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { ApplicationStatusBadge } from '../applications/ApplicationSharedComponents';
import { CompanyLogoAvatar } from '../companies/CompanySharedComponents';
import { StudentAvatar } from '../students/StudentSharedComponents';
import {
  FeedbackStatusBadge,
  InterviewModeBadge,
  InterviewResultBadge,
  InterviewStatusBadge,
} from './InterviewSharedComponents';

export type InterviewDetailsTab = 'overview' | 'panel' | 'feedback' | 'history';

interface InterviewDetailsModalProps {
  interview: AdminInterviewRecord | null;
  student?: AdminStudentRecord;
  job?: AdminJobRecord;
  company?: CompanyRecord;
  application?: AdminManagedApplication;
  isOpen: boolean;
  initialTab?: InterviewDetailsTab;
  onClose: () => void;
  onViewStudentProfile: (student: AdminStudentRecord) => void;
  onViewApplication: (app: AdminManagedApplication) => void;
  onViewCompany: () => void;
  onEditSchedule?: (interview: AdminInterviewRecord) => void;
  onReschedule?: (interview: AdminInterviewRecord) => void;
  onCancel?: (interview: AdminInterviewRecord) => void;
  onMarkCompleted?: (interview: AdminInterviewRecord) => void;
  onOpenFeedback?: (interview: AdminInterviewRecord) => void;
  onScheduleNextRound?: (interview: AdminInterviewRecord) => void;
}

export function InterviewDetailsModal({
  interview,
  student,
  job,
  company,
  application,
  isOpen,
  initialTab = 'overview',
  onClose,
  onViewStudentProfile,
  onViewApplication,
  onViewCompany,
  onEditSchedule,
  onReschedule,
  onCancel,
  onMarkCompleted,
  onOpenFeedback,
  onScheduleNextRound,
}: InterviewDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<InterviewDetailsTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, interview?.id, initialTab]);

  if (!interview) return null;

  const studentName = student?.fullName ?? 'Unknown Student';
  const companyName = company?.name ?? 'Unknown Company';
  const jobTitle = job?.title ?? 'Job Role';
  const isUpcoming = interview.status === 'Scheduled' || interview.status === 'Rescheduled';
  const isCompleted = interview.status === 'Completed';
  const safeMeetUrl = interview.meetingUrl ? getSafeExternalUrl(interview.meetingUrl) : null;
  const avgScore = calculateAverageFeedbackScore(interview.feedback);

  const tabs: Array<{ id: InterviewDetailsTab; label: string; Icon: typeof User }> = [
    { id: 'overview', label: 'Overview & Schedule', Icon: Calendar },
    { id: 'panel', label: `Panel (${interview.panelMembers.length})`, Icon: Users },
    { id: 'feedback', label: 'Feedback & Result', Icon: ClipboardCheck },
    { id: 'history', label: `History (${interview.history.length})`, Icon: History },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={interview.title}
      subtitle={`${interview.interviewCode} · ${studentName} · ${companyName} (${interview.round})`}
      maxWidthClass="max-w-4xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {isUpcoming && onEditSchedule && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditSchedule(interview);
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit Schedule</span>
              </button>
            )}
            {isUpcoming && onReschedule && (
              <button
                type="button"
                onClick={() => onReschedule(interview)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reschedule</span>
              </button>
            )}
            {isUpcoming && onMarkCompleted && (
              <button
                type="button"
                onClick={() => onMarkCompleted(interview)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark Completed</span>
              </button>
            )}
            {isUpcoming && onCancel && (
              <button
                type="button"
                onClick={() => onCancel(interview)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel Interview</span>
              </button>
            )}
            {isCompleted && onOpenFeedback && (
              <button
                type="button"
                onClick={() => onOpenFeedback(interview)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
              >
                <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{interview.feedback ? 'Edit Feedback' : 'Add Feedback'}</span>
              </button>
            )}
            {isCompleted && onScheduleNextRound && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onScheduleNextRound(interview);
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Schedule Next Round</span>
              </button>
            )}
          </div>

          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[38px]"
          >
            Close
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5 text-xs">
        {/* Top Summary Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <StudentAvatar
              fullName={studentName}
              initials={student?.initials ?? 'ST'}
              avatarTint={student?.avatarTint ?? 'bg-blue-50 text-[#2563EB]'}
              avatarUrl={student?.avatarUrl}
              size="lg"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold text-slate-900 truncate">
                  {studentName}
                </h3>
                <InterviewStatusBadge status={interview.status} />
                <InterviewResultBadge result={interview.result} />
              </div>
              <p className="mt-0.5 text-slate-500 truncate">
                {student?.studentId} · {jobTitle} at <strong className="text-slate-700">{companyName}</strong>
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="font-mono font-bold text-slate-900">
              {formatIsoDateDisplay(interview.date)}
            </p>
            <p className="font-mono text-[11px] text-slate-600">
              {formatTimeRange(interview.startTime, interview.endTime)}
            </p>
          </div>
        </div>

        {interview.status === 'Cancelled' && interview.cancellationReason && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-900"
          >
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Interview Cancelled ({formatIsoDateDisplay(interview.cancelledDate ?? interview.lastUpdated)})
              </p>
              <p className="mt-0.5 text-rose-800">{interview.cancellationReason}</p>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Interview detail sections"
          className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 pb-px"
        >
          {tabs.map((tab) => {
            const Icon = tab.Icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                  selected
                    ? 'border-[#2563EB] text-[#2563EB]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Sections A, B, C */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* A. Student Information */}
              <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    A. Student Information
                  </h4>
                  {student && (
                    <button
                      type="button"
                      onClick={() => onViewStudentProfile(student)}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      View Student Profile
                    </button>
                  )}
                </div>
                <dl className="grid grid-cols-2 gap-2.5">
                  <div>
                    <dt className="text-slate-500">Full Name</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{studentName}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Student ID</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                      {student?.studentId ?? '—'}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500">Email &amp; Mobile</dt>
                    <dd className="mt-0.5 text-slate-800 break-all">
                      {student?.email ?? '—'} · <span className="font-mono">{student?.mobile ?? '—'}</span>
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500">Course &amp; Batch</dt>
                    <dd className="mt-0.5 font-medium text-slate-800">
                      {student?.course} · {student?.batch}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* B. Job & Company Information */}
              <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    B. Job &amp; Company
                  </h4>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewCompany();
                      }}
                      className="text-xs font-semibold text-slate-600 hover:text-[#2563EB] cursor-pointer"
                    >
                      View Company
                    </button>
                    {application && (
                      <button
                        type="button"
                        onClick={() => onViewApplication(application)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <Briefcase className="h-3 w-3" aria-hidden="true" />
                        <span>View Application</span>
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <CompanyLogoAvatar
                    name={companyName}
                    initials={company?.initials ?? 'CO'}
                    logoTint={company?.logoTint ?? 'bg-blue-50 text-[#2563EB]'}
                    logoUrl={company?.logoUrl}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{jobTitle}</p>
                    <p className="text-[11px] text-slate-500 truncate">{companyName}</p>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-2.5">
                  <div>
                    <dt className="text-slate-500">Location</dt>
                    <dd className="mt-0.5 font-medium text-slate-800">{job?.location ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Employment Type</dt>
                    <dd className="mt-0.5 font-medium text-slate-800">{job?.employmentType ?? '—'}</dd>
                  </div>
                  <div className="col-span-2 flex items-center justify-between pt-1 border-t border-slate-100">
                    <span className="text-slate-500">Linked Application Status</span>
                    {application ? (
                      <ApplicationStatusBadge status={application.status} />
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </div>
                </dl>
              </section>
            </div>

            {/* C. Interview Schedule */}
            <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  C. Interview Schedule
                </h4>
                <InterviewModeBadge mode={interview.mode} />
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <dt className="text-slate-500">Interview Round</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{interview.round}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Interview Type</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{interview.interviewType}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Date</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                    {formatIsoDateDisplay(interview.date)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Time ({interview.timeZone})</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                    {formatTimeRange(interview.startTime, interview.endTime)}
                  </dd>
                </div>
              </dl>

              {isVirtualInterviewMode(interview.mode) && (
                <div className="rounded-xl border border-sky-200/80 bg-sky-50/60 p-3 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-sky-900 flex items-center gap-1.5">
                      <Video className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
                      <span>{interview.meetingPlatform || 'Virtual Meeting Room'}</span>
                    </span>
                    {safeMeetUrl && (
                      <a
                        href={safeMeetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                      >
                        <span>Open Meeting Link</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  {interview.meetingUrl && (
                    <p className="font-mono text-[11px] text-sky-800 break-all">{interview.meetingUrl}</p>
                  )}
                  {interview.meetingInstructions && (
                    <p className="text-sky-900 pt-1">{interview.meetingInstructions}</p>
                  )}
                </div>
              )}

              {isPhysicalInterviewMode(interview.mode) && (
                <div className="rounded-xl border border-violet-200/80 bg-violet-50/60 p-3 space-y-1">
                  <p className="font-semibold text-violet-900 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-violet-700" aria-hidden="true" />
                    <span>{interview.venue || 'Campus Venue'}</span>
                  </p>
                  {interview.address && <p className="text-violet-800">{interview.address}</p>}
                  {interview.reportingInstructions && (
                    <p className="text-violet-900 pt-0.5">{interview.reportingInstructions}</p>
                  )}
                </div>
              )}

              {interview.mode === 'Phone' && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-1">
                  <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                    <span>{interview.phoneContactDetails || 'Phone Interview Line'}</span>
                  </p>
                  {interview.callingInstructions && (
                    <p className="text-slate-700">{interview.callingInstructions}</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3">
                  <p className="font-semibold text-slate-800">Student Instructions</p>
                  <p className="mt-1 text-slate-600 leading-relaxed">
                    {interview.instructionsForStudent || 'No additional instructions provided.'}
                  </p>
                  {interview.documentsToBring && (
                    <p className="mt-1.5 text-[11px] text-slate-600">
                      <strong>Documents:</strong> {interview.documentsToBring}
                    </p>
                  )}
                </div>
                <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3">
                  <p className="font-semibold text-amber-900 flex items-center gap-1">
                    <Lock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                    <span>Private Internal Admin Notes</span>
                  </p>
                  <p className="mt-1 text-amber-900/90 leading-relaxed">
                    {interview.internalAdminNotes || 'No internal administrative notes recorded.'}
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Tab 2: Section D. Interview Panel */}
        {activeTab === 'panel' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
              <div>
                <p className="text-[11px] text-slate-500">Assigned Panel</p>
                <p className="font-display text-sm font-bold text-slate-900">
                  {interview.panelName}
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-600">
                {interview.panelMembers.length} member{interview.panelMembers.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {interview.panelMembers.map((member) => (
                <article
                  key={member.id}
                  className={`rounded-xl border p-4 space-y-2 ${
                    member.isPrimary
                      ? 'border-blue-200 bg-blue-50/35'
                      : 'border-slate-200/80 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {member.name}
                      </p>
                      <p className="text-slate-600">
                        {member.designation} · {member.company}
                      </p>
                    </div>
                    {member.isPrimary && (
                      <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10.5px] font-semibold text-[#2563EB]">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 text-[11px] text-slate-600 pt-1 border-t border-slate-100">
                    <p className="flex items-center gap-1.5 break-all">
                      <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{member.email || '—'}</span>
                    </p>
                    <p className="flex items-center gap-1.5 font-mono">
                      <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{member.contactNumber || '—'}</span>
                    </p>
                    <p className="text-slate-500">{member.memberType}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Sections E & F. Interview Feedback & Result */}
        {activeTab === 'feedback' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-semibold text-slate-700">Round Result:</span>
                <InterviewResultBadge result={interview.result} />
                <FeedbackStatusBadge submitted={Boolean(interview.feedback)} />
              </div>
              {onOpenFeedback && (
                <button
                  type="button"
                  onClick={() => onOpenFeedback(interview)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{interview.feedback ? 'Edit Feedback & Result' : 'Add Structured Feedback'}</span>
                </button>
              )}
            </div>

            {interview.resultRemark && (
              <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3">
                <p className="font-semibold text-slate-800">Result Remark</p>
                <p className="mt-1 text-slate-600">{interview.resultRemark}</p>
              </div>
            )}

            {!interview.feedback ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center space-y-2">
                <p className="font-display text-sm font-bold text-slate-800">
                  Interviewer Feedback Pending
                </p>
                <p className="text-slate-500 max-w-md mx-auto">
                  Structured evaluation ratings and comments have not been submitted for this round
                  yet.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-3">
                  <div>
                    <p className="font-semibold text-slate-900">
                      Evaluated by {interview.feedback.submittedBy}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {interview.feedback.submittedTimestamp}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border ${
                        interview.feedback.approvedForStudentView
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {interview.feedback.approvedForStudentView ? (
                        <>
                          <Star className="h-3 w-3" aria-hidden="true" />
                          <span>Student Visible (Approved)</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          <span>Internal Staff Only</span>
                        </>
                      )}
                    </span>
                    <span className="font-mono text-sm font-bold text-[#2563EB] tabular-nums">
                      Avg {avgScore} / 5
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    ['Technical Knowledge', interview.feedback.technicalKnowledge],
                    ['Communication Skills', interview.feedback.communicationSkills],
                    ['Problem-Solving', interview.feedback.problemSolvingSkills],
                    ['Subject Knowledge', interview.feedback.subjectKnowledge],
                    ['Confidence', interview.feedback.confidence],
                    ['Overall Performance', interview.feedback.overallPerformance],
                  ].map(([label, score]) => (
                    <div
                      key={String(label)}
                      className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 flex items-center justify-between"
                    >
                      <span className="text-slate-600">{label}</span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {score}/5
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
                  <div>
                    <p className="font-semibold text-slate-900">Interviewer Comments</p>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      {interview.feedback.interviewerComments}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                    <div>
                      <p className="font-semibold text-emerald-800">Strengths</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">
                        {interview.feedback.strengths || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-amber-800">Areas for Improvement</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">
                        {interview.feedback.areasForImprovement || '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Section G. Interview History */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <dt className="text-slate-500">Created Date</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                  {formatIsoDateDisplay(interview.createdDate)}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <dt className="text-slate-500">Scheduled By</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{interview.scheduledBy}</dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                  {formatIsoDateDisplay(interview.lastUpdated)}
                </dd>
              </div>
            </dl>

            <ol className="relative border-l-2 border-slate-200 ml-3 pl-5 space-y-3.5">
              {interview.history.map((entry) => (
                <li key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[27px] top-1 inline-flex h-4 w-4 items-center justify-center rounded-full border-2 bg-white ${
                      entry.eventType === 'Cancelled'
                        ? 'border-rose-500'
                        : entry.eventType === 'Rescheduled'
                          ? 'border-amber-500'
                          : 'border-[#2563EB]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        entry.eventType === 'Cancelled'
                          ? 'bg-rose-500'
                          : entry.eventType === 'Rescheduled'
                            ? 'bg-amber-500'
                            : 'bg-[#2563EB]'
                      }`}
                    />
                  </span>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{entry.eventType}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p className="text-slate-700">{entry.summary}</p>
                    {entry.previousSlot && entry.newSlot && (
                      <p className="font-mono text-[11px] text-amber-800 bg-amber-50/70 rounded-lg px-2.5 py-1">
                        {entry.previousSlot} → {entry.newSlot}
                      </p>
                    )}
                    {entry.reason && (
                      <p className="text-[11px] text-slate-600">
                        <strong>Reason / Note:</strong> {entry.reason}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400">By {entry.actor}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </Modal>
  );
}
