import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Eye,
  FileText,
  Gift,
  History,
  ListChecks,
  Lock,
  MessageSquarePlus,
  Upload,
  User,
  XCircle,
} from 'lucide-react';
import type {
  AdminManagedApplication,
  OfferResponseStatus,
} from '../../../data/adminApplicationsMockData';
import type { CompanyRecord } from '../../../data/adminCompaniesMockData';
import type { AdminJobRecord } from '../../../data/adminJobsMockData';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import {
  buildSubmittedResumeDownloadText,
  validateInternalRemark,
} from '../../../utils/adminApplicationsHelpers';
import { formatJobSalaryDisplay } from '../../../utils/adminJobsHelpers';
import {
  calculateStudentProfileCompletion,
  formatFileSize,
  formatIsoDateDisplay,
} from '../../../utils/adminStudentsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { CompanyLogoAvatar } from '../companies/CompanySharedComponents';
import { StudentAvatar, downloadTextFile } from '../students/StudentSharedComponents';
import {
  ApplicationStatusBadge,
  EligibilityBadge,
  OfferResponseBadge,
} from './ApplicationSharedComponents';
import { ApplicationInterviewRoundsSection } from './ApplicationInterviewRoundsSection';
import type { UpdateInterviewRoundActionPayload } from '../../../utils/adminApplicationsApi';

export type ApplicationDetailsTab =
  | 'overview'
  | 'submission'
  | 'interviews'
  | 'timeline'
  | 'notes'
  | 'offer';

interface ApplicationDetailsModalProps {
  application: AdminManagedApplication | null;
  student?: AdminStudentRecord;
  job?: AdminJobRecord;
  company?: CompanyRecord;
  isOpen: boolean;
  initialTab?: ApplicationDetailsTab;
  onClose: () => void;
  onViewStudentProfile: (student: AdminStudentRecord) => void;
  onViewJob: (job: AdminJobRecord) => void;
  onPreviewResume: (app: AdminManagedApplication) => void;
  onMoveToUnderReview?: (app: AdminManagedApplication) => void;
  onShortlist?: (app: AdminManagedApplication) => void;
  onMarkSelected?: (app: AdminManagedApplication) => void;
  onMarkOffered?: (app: AdminManagedApplication) => void;
  onReject?: (app: AdminManagedApplication) => void;
  onAddInternalNote: (applicationId: string, note: string) => void;
  onUpdateOfferResponse?: (
    applicationId: string,
    response: OfferResponseStatus
  ) => void;
  onUploadOfferLetter?: (applicationId: string, fileName: string) => void;
  onUploadOfferLetterFile?: (applicationId: string, file: File) => void;
  onDownloadOfferLetterFile?: (applicationId: string, fileName: string) => void;
  onScheduleInterview?: (app: AdminManagedApplication) => void;
  onUpdateInterviewRound?: (
    applicationId: string,
    roundId: string,
    payload: UpdateInterviewRoundActionPayload
  ) => Promise<{ ok: boolean; error?: string }>;
}

export function ApplicationDetailsModal({
  application,
  student,
  job,
  company,
  isOpen,
  initialTab = 'overview',
  onClose,
  onViewStudentProfile,
  onViewJob,
  onPreviewResume,
  onMoveToUnderReview,
  onShortlist,
  onMarkSelected,
  onMarkOffered,
  onReject,
  onAddInternalNote,
  onUpdateOfferResponse,
  onUploadOfferLetter,
  onUploadOfferLetterFile,
  onDownloadOfferLetterFile,
  onScheduleInterview,
  onUpdateInterviewRound,
}: ApplicationDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<ApplicationDetailsTab>(initialTab);
  const [noteInput, setNoteInput] = useState('');
  const [noteError, setNoteError] = useState<string | undefined>(undefined);
  const [offerFileInput, setOfferFileInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setNoteInput('');
      setNoteError(undefined);
      setOfferFileInput('');
    }
  }, [isOpen, application?.id, initialTab]);

  if (!application) return null;

  const studentName = student?.fullName ?? 'Unknown Student';
  const companyName = company?.name ?? 'Unknown Company';
  const jobTitle = job?.title ?? 'Job Role';
  const completion = student ? calculateStudentProfileCompletion(student) : 0;

  const interviewRounds = application.interviewRounds ?? [];
  const tabs: Array<{ id: ApplicationDetailsTab; label: string; Icon: typeof User }> = [
    { id: 'overview', label: 'Student & Job', Icon: User },
    { id: 'submission', label: 'Submitted Application', Icon: ClipboardList },
    { id: 'interviews', label: `Interviews (${interviewRounds.length})`, Icon: Calendar },
    { id: 'timeline', label: `Status Timeline (${application.history.length})`, Icon: History },
    { id: 'notes', label: `Internal Notes (${application.internalNotes.length})`, Icon: Lock },
    ...(application.status === 'Offered' || application.offer
      ? [{ id: 'offer' as const, label: 'Offer Details', Icon: Gift }]
      : []),
  ];

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateInternalRemark(noteInput);
    if (err) {
      setNoteError(err);
      return;
    }
    onAddInternalNote(application.id, noteInput.trim());
    setNoteInput('');
    setNoteError(undefined);
  };

  const handleDownloadSubmittedResume = () => {
    downloadTextFile(
      application.submittedResume.fileName,
      buildSubmittedResumeDownloadText(application, student, job, company),
      'application/octet-stream'
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${studentName} — ${jobTitle}`}
      subtitle={`${application.applicationCode} · ${companyName} · Applied ${formatIsoDateDisplay(application.appliedDate)}`}
      maxWidthClass="max-w-4xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {application.status === 'Applied' && onMoveToUnderReview && (
              <button
                type="button"
                onClick={() => onMoveToUnderReview(application)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Move to Under Review</span>
              </button>
            )}
            {application.status === 'Under Review' && onShortlist && (
              <button
                type="button"
                onClick={() => onShortlist(application)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Shortlist</span>
              </button>
            )}
            {application.status === 'Shortlisted' && onMarkSelected && (
              <button
                type="button"
                onClick={() => onMarkSelected(application)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100 cursor-pointer"
              >
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark as Selected</span>
              </button>
            )}
            {(application.status === 'Shortlisted' ||
              application.status === 'Selected' ||
              application.status === 'Under Review') &&
              onScheduleInterview && (
                <button
                  type="button"
                  onClick={() => onScheduleInterview(application)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {interviewRounds.length > 0 ? 'Add Next Round' : 'Schedule Interview'}
                  </span>
                </button>
              )}
            {application.status === 'Selected' && onMarkOffered && (
              <button
                type="button"
                onClick={() => onMarkOffered(application)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
              >
                <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark as Offered</span>
              </button>
            )}
            {(application.status === 'Applied' ||
              application.status === 'Under Review' ||
              application.status === 'Shortlisted' ||
              application.status === 'Selected') &&
              onReject && (
                <button
                  type="button"
                  onClick={() => onReject(application)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reject</span>
                </button>
              )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onPreviewResume(application)}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>View Resume</span>
            </button>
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
        </div>
      }
    >
      <div className="space-y-5">
        {/* Top Summary Strip */}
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
                <ApplicationStatusBadge status={application.status} />
                {application.offer && (
                  <OfferResponseBadge status={application.offer.offerResponseStatus} />
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 truncate">
                {student?.studentId} · {student?.course} ({student?.batch}) · Applied for{' '}
                <strong className="text-slate-700">{jobTitle}</strong> at {companyName}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <EligibilityBadge status={application.eligibilityStatus} />
            <p className="mt-1 font-mono text-[11px] text-slate-500">
              Updated {application.lastUpdatedDisplay}
            </p>
          </div>
        </div>

        {application.status === 'Rejected' && application.rejectionReason && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900"
          >
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Rejected — {application.rejectionCategory ?? 'Application Closed'}
              </p>
              <p className="mt-0.5 text-rose-800">{application.rejectionReason}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Application detail sections"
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

        {/* Section A & B: Student Information + Job Information */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            {/* A. Student Information */}
            <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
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
              <dl className="grid grid-cols-2 gap-3">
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
                    {student?.email ?? '—'} ·{' '}
                    <span className="font-mono">{student?.mobile ?? '—'}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Course &amp; Batch</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {student?.course} · {student?.batch}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Profile Completion</dt>
                  <dd className="mt-0.5 font-mono font-bold text-[#2563EB] tabular-nums">
                    {completion}%
                  </dd>
                </div>
                <div className="col-span-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-slate-500">Placement Status (Placements Module)</span>
                  <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-semibold text-slate-700">
                    {application.placementStatus}
                  </span>
                </div>
              </dl>
            </section>

            {/* B. Job Information */}
            <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  B. Job Information
                </h4>
                {job && (
                  <button
                    type="button"
                    onClick={() => onViewJob(job)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    <Briefcase className="h-3 w-3" aria-hidden="true" />
                    <span>View Job</span>
                  </button>
                )}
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
                  <p className="text-[11px] text-slate-500 truncate">
                    {companyName} · {job?.jobCode}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-slate-500">Location &amp; Mode</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {job?.location ?? '—'} ({job?.workMode ?? '—'})
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Employment Type</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {job?.employmentType ?? '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Salary / CTC</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                    {job ? formatJobSalaryDisplay(job) : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Application Deadline</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                    {job?.applicationDeadline
                      ? formatIsoDateDisplay(job.applicationDeadline)
                      : '—'}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        )}

        {/* Section C: Submitted Application */}
        {activeTab === 'submission' && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="text-slate-500">Application ID</p>
                <p className="mt-1 font-mono font-bold text-slate-900">
                  {application.applicationCode}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="text-slate-500">Submitted Date</p>
                <p className="mt-1 font-mono font-semibold text-slate-900">
                  {formatIsoDateDisplay(application.appliedDate)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="text-slate-500">Eligibility Check</p>
                <div className="mt-1">
                  <EligibilityBadge status={application.eligibilityStatus} />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {application.submittedResume.fileName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Version {application.submittedResume.version} ·{' '}
                    {application.submittedResume.fileType} ·{' '}
                    {formatFileSize(application.submittedResume.fileSizeKb)} · Locked snapshot from{' '}
                    {formatIsoDateDisplay(application.submittedResume.submittedDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onPreviewResume(application)}
                  className="inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSubmittedResume}
                  className="inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5">
              <p className="font-semibold text-slate-900">Eligibility Details</p>
              <p className="text-slate-600 leading-relaxed">{application.eligibilitySummary}</p>
            </div>

            {application.coverLetter && (
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-1.5">
                <p className="font-semibold text-slate-900">Cover Note / Statement</p>
                <p className="text-slate-600 leading-relaxed">{application.coverLetter}</p>
              </div>
            )}

            {application.screeningAnswers.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-2.5">
                <p className="font-semibold text-slate-900">Application Screening Questions</p>
                <div className="space-y-2">
                  {application.screeningAnswers.map((qa, idx) => (
                    <div key={idx} className="rounded-lg bg-slate-50/80 px-3 py-2">
                      <p className="font-medium text-slate-700">{qa.question}</p>
                      <p className="mt-0.5 text-slate-900 font-semibold">{qa.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section D: Application Status Timeline (only completed/recorded events — never future/skipped stages!) */}
        {activeTab === 'timeline' && (
          <div className="space-y-3 text-xs">
            <p className="text-slate-500">
              Complete audit log of recorded recruitment stages. Future or skipped stages are never
              marked as completed.
            </p>
            <ol className="relative border-l-2 border-slate-200 ml-3 pl-5 space-y-4">
              {application.history.map((entry, idx) => {
                const isLatest = idx === application.history.length - 1;
                return (
                  <li key={entry.id} className="relative">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[27px] top-1 inline-flex h-4 w-4 items-center justify-center rounded-full border-2 bg-white ${
                        entry.newStatus === 'Rejected'
                          ? 'border-rose-500'
                          : isLatest
                            ? 'border-[#2563EB]'
                            : 'border-emerald-500'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          entry.newStatus === 'Rejected'
                            ? 'bg-rose-500'
                            : isLatest
                              ? 'bg-[#2563EB]'
                              : 'bg-emerald-500'
                        }`}
                      />
                    </span>

                    <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ApplicationStatusBadge status={entry.newStatus} />
                          {entry.previousStatus && (
                            <span className="text-[11px] text-slate-400">
                              from {entry.previousStatus}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Updated by: <strong className="text-slate-700">{entry.changedBy}</strong>
                      </p>
                      {entry.reason && (
                        <p className="text-slate-700 leading-relaxed">{entry.reason}</p>
                      )}
                      {entry.internalRemark && (
                        <p className="mt-1 rounded-lg border border-amber-200/70 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-900">
                          <strong>Internal Remark:</strong> {entry.internalRemark}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* Section D: Interviews & Rounds */}
        {activeTab === 'interviews' && (
          <ApplicationInterviewRoundsSection
            applicationId={application.id}
            applicationStatus={application.status}
            rounds={interviewRounds}
            company={company}
            onScheduleNewRound={
              onScheduleInterview ? () => onScheduleInterview(application) : undefined
            }
            onUpdateRound={onUpdateInterviewRound}
          />
        )}

        {/* Section E: Internal Notes */}
        {activeTab === 'notes' && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-amber-900">
              <Lock className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
              <span>
                <strong>Private Placement Staff Notes:</strong> Remarks added here are strictly
                internal and never displayed on the Student Dashboard.
              </span>
            </div>

            <form onSubmit={handleAddNote} className="space-y-2.5">
              <label htmlFor="details-internal-note" className="block font-semibold text-slate-700">
                Add New Internal Remark
              </label>
              <textarea
                id="details-internal-note"
                rows={2}
                value={noteInput}
                onChange={(e) => {
                  setNoteInput(e.target.value);
                  setNoteError(undefined);
                }}
                placeholder="Write a private coordinator remark (e.g., panel feedback, verification follow-up)..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
              {noteError && (
                <p role="alert" className="text-rose-600">
                  {noteError}
                </p>
              )}
              <div className="flex justify-end">
                <PrimaryButton
                  type="submit"
                  variant="brand"
                  fullWidth={false}
                  leftIcon={<MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />}
                  className="min-h-[36px] px-4 text-xs"
                >
                  Save Internal Remark
                </PrimaryButton>
              </div>
            </form>

            {application.internalNotes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-slate-500">
                No internal remarks recorded for this application yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {application.internalNotes.map((note) => (
                  <article
                    key={note.id}
                    className="rounded-xl border border-slate-200/80 bg-white p-3.5 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {note.author}{' '}
                        <span className="font-normal text-slate-500">· {note.role}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">{note.timestamp}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{note.text}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Section F: Offer Details (when Offered) */}
        {activeTab === 'offer' && application.offer && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-blue-900">
              <strong>Status Separation Policy:</strong> Application Status (
              <strong>{application.status}</strong>), Offer Response (
              <strong>{application.offer.offerResponseStatus}</strong>), and Student Placement
              Status (<strong>{application.placementStatus}</strong>) are maintained independently.
              Accepting an offer does not automatically mark the student as Placed.
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <dt className="text-slate-500">Offered Designation</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {application.offer.offeredDesignation}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <dt className="text-slate-500">Offered CTC / Salary</dt>
                <dd className="mt-1 font-mono font-bold text-slate-900">
                  {application.offer.offeredCtc}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <dt className="text-slate-500">Offer Response</dt>
                <dd className="mt-1">
                  <OfferResponseBadge status={application.offer.offerResponseStatus} />
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <dt className="text-slate-500">Offer Issue Date</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900">
                  {formatIsoDateDisplay(application.offer.offerIssueDate)}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <dt className="text-slate-500">Response Deadline</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900">
                  {application.offer.offerResponseDeadline
                    ? formatIsoDateDisplay(application.offer.offerResponseDeadline)
                    : 'Not specified'}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <dt className="text-slate-500">Student Placement Status</dt>
                <dd className="mt-1 font-semibold text-slate-800">
                  {application.placementStatus}
                </dd>
              </div>
            </dl>

            {/* Offer Letter Document */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">Offer Letter Document (Optional Record)</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {application.offer.offerLetterFileName
                      ? `${application.offer.offerLetterFileName}${
                          application.offer.offerLetterUploadedDate || application.offer.offerIssueDate
                            ? ` (Uploaded ${formatIsoDateDisplay(
                                application.offer.offerLetterUploadedDate ??
                                  application.offer.offerIssueDate
                              )})`
                            : ''
                        }`
                      : 'No offer letter PDF uploaded yet (optional — upload if shared by the student).'}
                  </p>
                </div>
                {application.offer.offerLetterFileName && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onDownloadOfferLetterFile) {
                        onDownloadOfferLetterFile(
                          application.id,
                          application.offer!.offerLetterFileName!
                        );
                      } else {
                        downloadTextFile(
                          application.offer!.offerLetterFileName!,
                          `OFFER LETTER SUMMARY\nStudent: ${studentName}\nCompany: ${companyName}\nDesignation: ${application.offer!.offeredDesignation}\nCTC: ${application.offer!.offeredCtc || 'Not specified'}\nIssued: ${application.offer!.offerIssueDate || 'Not specified'}`,
                          'application/octet-stream'
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download Offer Letter</span>
                  </button>
                )}
              </div>

              {(onUploadOfferLetterFile || onUploadOfferLetter) && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-slate-100">
                  {onUploadOfferLetterFile ? (
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      aria-label="Upload offer letter PDF"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        onUploadOfferLetterFile(application.id, file);
                        e.target.value = '';
                      }}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#2563EB] hover:file:bg-blue-100 cursor-pointer"
                    />
                  ) : (
                    <>
                      <input
                        type="text"
                        aria-label="Offer letter filename"
                        value={offerFileInput}
                        onChange={(e) => setOfferFileInput(e.target.value)}
                        placeholder="Enter new offer letter PDF name (e.g. Offer_Letter_v2.pdf)"
                        className="flex-1 min-h-[36px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!offerFileInput.trim()) return;
                          onUploadOfferLetter?.(application.id, offerFileInput.trim());
                          setOfferFileInput('');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Attach Letter</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {onUpdateOfferResponse && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <span className="font-semibold text-slate-800">Update Offer Response</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateOfferResponse(application.id, 'Accepted')}
                    className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark Accepted</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateOfferResponse(application.id, 'Pending')}
                    className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark Pending</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateOfferResponse(application.id, 'Declined')}
                    className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark Declined</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
