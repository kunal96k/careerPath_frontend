import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, MapPin, Phone, RotateCcw, Search, Video } from 'lucide-react';
import { useAdminApplications } from '../../../context/AdminApplicationsContext';
import { useAdminCompanies } from '../../../context/AdminCompaniesContext';
import { useAdminInterviews } from '../../../context/AdminInterviewsContext';
import { useAdminJobs } from '../../../context/AdminJobsContext';
import { useAdminStudents } from '../../../context/AdminStudentsContext';
import type { AdminManagedApplication } from '../../../data/adminApplicationsMockData';
import {
  INTERVIEW_MODE_OPTIONS,
  INTERVIEW_RESULT_OPTIONS,
  INTERVIEW_ROUND_OPTIONS,
  INTERVIEW_STATUS_OPTIONS,
  type AdminInterviewRecord,
  type InterviewMode,
  type InterviewResult,
  type InterviewRound,
  type InterviewStatus,
} from '../../../data/adminInterviewsMockData';
import type { AdminJobRecord } from '../../../data/adminJobsMockData';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import {
  formatTimeRange,
  isPhysicalInterviewMode,
  isVirtualInterviewMode,
  type FeedbackStatusFilter,
  type InterviewDateFilter,
  type InterviewLookupMaps,
  type InterviewSortOption,
  type InterviewsFilterCriteria,
} from '../../../utils/adminInterviewsHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { getTodayIsoDate } from '../../../utils/adminApplicationsHelpers';
import { getSafeExternalUrl } from '../../../utils/inputSecurity';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { ApplicationDetailsModal } from '../applications/ApplicationDetailsModal';
import { StudentQuickProfileModal } from '../applications/ApplicationSharedComponents';
import { AdminJobDetailsModal } from '../jobs/AdminJobDetailsModal';
import { ConfirmDialog } from '../students/StudentSharedComponents';
import {
  InterviewDetailsModal,
  type InterviewDetailsTab,
} from './InterviewDetailsModal';
import {
  CancelInterviewModal,
  InterviewFeedbackModal,
  InterviewModeBadge,
  RescheduleInterviewModal,
} from './InterviewSharedComponents';

export function createDefaultInterviewFilters(
  sortBy: InterviewSortOption = 'newest'
): InterviewsFilterCriteria {
  return {
    search: '',
    status: 'All',
    companyId: 'All',
    jobId: 'All',
    round: 'All',
    mode: 'All',
    dateRange: 'All',
    result: 'All',
    interviewer: '',
    feedbackStatus: 'All',
    sortBy,
  };
}

export function hasActiveInterviewFilters(
  filters: InterviewsFilterCriteria,
  defaultSort: InterviewSortOption = 'newest'
): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.companyId !== 'All' ||
    filters.jobId !== 'All' ||
    filters.round !== 'All' ||
    filters.mode !== 'All' ||
    filters.dateRange !== 'All' ||
    filters.result !== 'All' ||
    (filters.interviewer !== undefined && filters.interviewer.trim() !== '') ||
    (filters.feedbackStatus !== undefined && filters.feedbackStatus !== 'All') ||
    filters.sortBy !== defaultSort
  );
}

export function InterviewFilterBar({
  filters,
  defaultSort = 'newest',
  onUpdate,
  onClear,
  companies,
  jobs,
  interviewers = [],
  searchPlaceholder = 'Search by student name, student ID, company, job title, or interviewer...',
  showStatusFilter = false,
  statusOptions = INTERVIEW_STATUS_OPTIONS,
  showJobFilter = false,
  showModeFilter = false,
  showResultFilter = false,
  showInterviewerFilter = false,
  showFeedbackFilter = false,
  showSortFilter = true,
  ariaLabel = 'Filter interviews',
}: {
  filters: InterviewsFilterCriteria;
  defaultSort?: InterviewSortOption;
  onUpdate: <K extends keyof InterviewsFilterCriteria>(
    key: K,
    value: InterviewsFilterCriteria[K]
  ) => void;
  onClear: () => void;
  companies: Array<{ id: string; name: string }>;
  jobs: Array<{ id: string; title: string; companyId: string }>;
  interviewers?: string[];
  searchPlaceholder?: string;
  showStatusFilter?: boolean;
  statusOptions?: InterviewStatus[];
  showJobFilter?: boolean;
  showModeFilter?: boolean;
  showResultFilter?: boolean;
  showInterviewerFilter?: boolean;
  showFeedbackFilter?: boolean;
  showSortFilter?: boolean;
  ariaLabel?: string;
}) {
  const active = hasActiveInterviewFilters(filters, defaultSort);
  const visibleJobs = useMemo(
    () =>
      filters.companyId === 'All'
        ? jobs
        : jobs.filter((j) => j.companyId === filters.companyId),
    [jobs, filters.companyId]
  );

  return (
    <section
      aria-label={ariaLabel}
      className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5"
    >
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search interviews"
            value={filters.search}
            onChange={(e) => onUpdate('search', e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>

        {active && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Clear Filters</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5">
        {showStatusFilter && (
          <select
            aria-label="Filter by interview status"
            value={filters.status}
            onChange={(e) =>
              onUpdate('status', e.target.value as 'All' | InterviewStatus)
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filter by company"
          value={filters.companyId}
          onChange={(e) => {
            onUpdate('companyId', e.target.value);
            if (e.target.value !== 'All') {
              onUpdate('jobId', 'All');
            }
          }}
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {showJobFilter && (
          <select
            aria-label="Filter by job"
            value={filters.jobId}
            onChange={(e) => onUpdate('jobId', e.target.value)}
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Jobs</option>
            {visibleJobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filter by interview round"
          value={filters.round}
          onChange={(e) =>
            onUpdate('round', e.target.value as 'All' | InterviewRound)
          }
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Rounds</option>
          {INTERVIEW_ROUND_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        {showModeFilter && (
          <select
            aria-label="Filter by interview mode"
            value={filters.mode}
            onChange={(e) =>
              onUpdate('mode', e.target.value as 'All' | InterviewMode)
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Modes</option>
            {INTERVIEW_MODE_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filter by interview date"
          value={filters.dateRange}
          onChange={(e) =>
            onUpdate('dateRange', e.target.value as InterviewDateFilter)
          }
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Dates</option>
          <option value="Today">Today ({formatIsoDateDisplay(getTodayIsoDate())})</option>
          <option value="This Week">Within 7 Days</option>
          <option value="This Month">This Month</option>
        </select>

        {showResultFilter && (
          <select
            aria-label="Filter by interview result"
            value={filters.result}
            onChange={(e) =>
              onUpdate('result', e.target.value as 'All' | InterviewResult)
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Results</option>
            {INTERVIEW_RESULT_OPTIONS.map((res) => (
              <option key={res} value={res}>
                {res}
              </option>
            ))}
          </select>
        )}

        {showFeedbackFilter && (
          <select
            aria-label="Filter by feedback status"
            value={filters.feedbackStatus ?? 'All'}
            onChange={(e) =>
              onUpdate('feedbackStatus', e.target.value as FeedbackStatusFilter)
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Feedback Status</option>
            <option value="Submitted">Feedback Submitted</option>
            <option value="Pending">Pending Feedback</option>
          </select>
        )}

        {showInterviewerFilter && (
          <select
            aria-label="Filter by interviewer or panel"
            value={filters.interviewer ?? ''}
            onChange={(e) => onUpdate('interviewer', e.target.value)}
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="">All Interviewers</option>
            {interviewers.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        )}

        {showSortFilter && (
          <select
            aria-label="Sort interviews"
            value={filters.sortBy}
            onChange={(e) =>
              onUpdate('sortBy', e.target.value as InterviewSortOption)
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="nearest">Nearest Scheduled Date</option>
            <option value="newest">Newest Interviews</option>
            <option value="oldest">Oldest Interviews</option>
          </select>
        )}
      </div>
    </section>
  );
}

/**
 * Quick Meeting Details modal for Upcoming Interviews.
 */
function MeetingDetailsModal({
  interview,
  studentName,
  companyName,
  onClose,
}: {
  interview: AdminInterviewRecord | null;
  studentName: string;
  companyName: string;
  onClose: () => void;
}) {
  if (!interview) return null;
  const safeUrl = interview.meetingUrl ? getSafeExternalUrl(interview.meetingUrl) : null;

  return (
    <Modal
      isOpen={Boolean(interview)}
      onClose={onClose}
      title="Meeting & Venue Logistics"
      subtitle={`${interview.interviewCode} · ${studentName} @ ${companyName}`}
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex justify-end">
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
      <div className="space-y-3.5 text-xs">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
          <div>
            <p className="font-mono font-bold text-slate-900">
              {formatIsoDateDisplay(interview.date)}
            </p>
            <p className="font-mono text-slate-600">
              {formatTimeRange(interview.startTime, interview.endTime)} ({interview.timeZone})
            </p>
          </div>
          <InterviewModeBadge mode={interview.mode} />
        </div>

        {isVirtualInterviewMode(interview.mode) && (
          <div className="rounded-xl border border-sky-200/80 bg-sky-50/60 p-3.5 space-y-2">
            <p className="font-semibold text-sky-900 flex items-center gap-1.5">
              <Video className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>{interview.meetingPlatform || 'Virtual Meeting Room'}</span>
            </p>
            {interview.meetingUrl && (
              <p className="font-mono text-[11px] text-sky-800 break-all">
                {interview.meetingUrl}
              </p>
            )}
            {safeUrl && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
              >
                <span>Open Meeting Link</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
            {interview.meetingInstructions && (
              <p className="text-sky-900 pt-1 border-t border-sky-200/60">
                {interview.meetingInstructions}
              </p>
            )}
          </div>
        )}

        {isPhysicalInterviewMode(interview.mode) && (
          <div className="rounded-xl border border-violet-200/80 bg-violet-50/60 p-3.5 space-y-1.5">
            <p className="font-semibold text-violet-900 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-violet-700" aria-hidden="true" />
              <span>{interview.venue || 'Campus Placement Hall'}</span>
            </p>
            {interview.address && <p className="text-violet-800">{interview.address}</p>}
            {interview.reportingInstructions && (
              <p className="text-violet-900 pt-1 border-t border-violet-200/60">
                {interview.reportingInstructions}
              </p>
            )}
          </div>
        )}

        {interview.mode === 'Phone' && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-1.5">
            <p className="font-semibold text-slate-900 flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
              <span>{interview.phoneContactDetails || 'Recruiter Direct Line'}</span>
            </p>
            {interview.callingInstructions && (
              <p className="text-slate-700 pt-1 border-t border-slate-200/70">
                {interview.callingInstructions}
              </p>
            )}
          </div>
        )}

        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 space-y-1">
          <p className="font-semibold text-slate-800">Panel: {interview.panelName}</p>
          <p className="text-slate-600">
            {interview.panelMembers.map((m) => `${m.name} (${m.designation})`).join(', ')}
          </p>
        </div>
      </div>
    </Modal>
  );
}

/**
 * Shared Interviews workspace hook powering All Interviews, Upcoming Interviews, and Completed Interviews.
 */
export function useInterviewWorkspace() {
  const navigate = useNavigate();
  const { students } = useAdminStudents();
  const { companies } = useAdminCompanies();
  const { jobs } = useAdminJobs();
  const { applications, addInternalNote, updateInterviewRound } =
    useAdminApplications();
  const {
    interviews,
    isLoading,
    error,
    refreshInterviews,
    rescheduleInterview,
    cancelInterview,
    markInterviewCompleted,
    confirmInterviewAttendance,
    submitInterviewFeedback,
    updateInterviewResult,
  } = useAdminInterviews();

  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [detailsState, setDetailsState] = useState<{
    interviewId: string;
    tab: InterviewDetailsTab;
  } | null>(null);
  const [rescheduleTargetId, setRescheduleTargetId] = useState<string | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [feedbackTargetId, setFeedbackTargetId] = useState<string | null>(null);
  const [meetingTargetId, setMeetingTargetId] = useState<string | null>(null);
  const [completeTargetId, setCompleteTargetId] = useState<string | null>(null);
  const [profileStudent, setProfileStudent] = useState<AdminStudentRecord | null>(null);
  const [viewApplication, setViewApplication] = useState<AdminManagedApplication | null>(null);
  const [viewJob, setViewJob] = useState<AdminJobRecord | null>(null);

  const lookups: InterviewLookupMaps = useMemo(
    () => ({
      studentsById: new Map(students.map((s) => [s.id, s])),
      jobsById: new Map(jobs.map((j) => [j.id, j])),
      companiesById: new Map(companies.map((c) => [c.id, c])),
      applicationsById: new Map(applications.map((a) => [a.id, a])),
    }),
    [students, jobs, companies, applications]
  );

  const interviewerOptions = useMemo(() => {
    const names = new Set<string>();
    for (const item of interviews) {
      for (const m of item.panelMembers) {
        if (m.name.trim()) names.add(m.name.trim());
      }
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [interviews]);

  const detailsInterview = useMemo(
    () =>
      detailsState ? interviews.find((i) => i.id === detailsState.interviewId) ?? null : null,
    [interviews, detailsState]
  );
  const rescheduleInterviewRec = useMemo(
    () =>
      rescheduleTargetId
        ? interviews.find((i) => i.id === rescheduleTargetId) ?? null
        : null,
    [interviews, rescheduleTargetId]
  );
  const cancelInterviewRec = useMemo(
    () => (cancelTargetId ? interviews.find((i) => i.id === cancelTargetId) ?? null : null),
    [interviews, cancelTargetId]
  );
  const feedbackInterviewRec = useMemo(
    () =>
      feedbackTargetId ? interviews.find((i) => i.id === feedbackTargetId) ?? null : null,
    [interviews, feedbackTargetId]
  );
  const meetingInterviewRec = useMemo(
    () => (meetingTargetId ? interviews.find((i) => i.id === meetingTargetId) ?? null : null),
    [interviews, meetingTargetId]
  );
  const completeInterviewRec = useMemo(
    () =>
      completeTargetId ? interviews.find((i) => i.id === completeTargetId) ?? null : null,
    [interviews, completeTargetId]
  );

  const openDetails = (
    interview: AdminInterviewRecord,
    tab: InterviewDetailsTab = 'overview'
  ) => {
    setDetailsState({ interviewId: interview.id, tab });
  };

  const openEditSchedule = (interview: AdminInterviewRecord) => {
    navigate(`/admin/interviews/schedule?edit=${interview.id}`);
  };

  const openScheduleNextRound = (interview: AdminInterviewRecord) => {
    navigate(`/admin/interviews/schedule?applicationId=${interview.applicationId}`);
  };

  const openStudentProfileForInterview = (interview: AdminInterviewRecord) => {
    const stu = lookups.studentsById.get(interview.studentRecordId);
    if (stu) setProfileStudent(stu);
  };

  const openApplicationForInterview = (interview: AdminInterviewRecord) => {
    const app = lookups.applicationsById.get(interview.applicationId);
    if (app) setViewApplication(app);
  };

  const handleConfirmSlot = (interview: AdminInterviewRecord) => {
    void confirmInterviewAttendance(interview.id).then((res) => {
      const stuName = lookups.studentsById.get(interview.studentRecordId)?.fullName ?? 'Student';
      if (res.ok) {
        setToast({
          type: 'success',
          message: `Slot confirmed for ${stuName} (${interview.interviewCode}).`,
        });
      } else {
        setToast({
          type: 'error',
          message: res.error ?? 'Unable to confirm slot.',
        });
      }
    });
  };

  const handleQuickResultUpdate = (
    interview: AdminInterviewRecord,
    nextResult: InterviewResult
  ) => {
    void updateInterviewResult(interview.id, nextResult).then((res) => {
      const stuName = lookups.studentsById.get(interview.studentRecordId)?.fullName ?? 'Student';
      if (res.ok) {
        setToast({
          type: 'success',
          message: `Interview result for ${stuName} (${interview.round}) updated to ${nextResult}. Application status remains managed separately.`,
        });
      } else {
        setToast({
          type: 'error',
          message: res.error ?? 'Unable to update result.',
        });
      }
    });
  };

  const modals = (
    <>
      <InterviewDetailsModal
        interview={detailsInterview}
        student={
          detailsInterview
            ? lookups.studentsById.get(detailsInterview.studentRecordId)
            : undefined
        }
        job={detailsInterview ? lookups.jobsById.get(detailsInterview.jobId) : undefined}
        company={
          detailsInterview
            ? lookups.companiesById.get(detailsInterview.companyId)
            : undefined
        }
        application={
          detailsInterview
            ? lookups.applicationsById.get(detailsInterview.applicationId)
            : undefined
        }
        isOpen={Boolean(detailsInterview)}
        initialTab={detailsState?.tab ?? 'overview'}
        onClose={() => setDetailsState(null)}
        onViewStudentProfile={(stu) => setProfileStudent(stu)}
        onViewApplication={(app) => setViewApplication(app)}
        onViewCompany={() => navigate('/admin/companies')}
        onEditSchedule={openEditSchedule}
        onReschedule={(item) => setRescheduleTargetId(item.id)}
        onCancel={(item) => setCancelTargetId(item.id)}
        onMarkCompleted={(item) => setCompleteTargetId(item.id)}
        onOpenFeedback={(item) => setFeedbackTargetId(item.id)}
        onScheduleNextRound={openScheduleNextRound}
      />

      <RescheduleInterviewModal
        interview={rescheduleInterviewRec}
        studentName={
          rescheduleInterviewRec
            ? lookups.studentsById.get(rescheduleInterviewRec.studentRecordId)?.fullName ??
              'Student'
            : ''
        }
        allInterviews={interviews}
        onClose={() => setRescheduleTargetId(null)}
        onConfirmReschedule={(data) => {
          if (!rescheduleInterviewRec) return;
          const company = lookups.companiesById.get(rescheduleInterviewRec.companyId);
          const job = lookups.jobsById.get(rescheduleInterviewRec.jobId);
          const student = lookups.studentsById.get(rescheduleInterviewRec.studentRecordId);
          void rescheduleInterview(rescheduleInterviewRec.id, {
            ...data,
            companyName: company?.name,
            jobTitle: job?.title,
          }).then((res) => {
            if (res.ok) {
              setToast({
                type: 'success',
                message: `Rescheduled ${rescheduleInterviewRec.interviewCode} (${student?.fullName ?? 'Candidate'}) to ${formatIsoDateDisplay(data.date)} · ${formatTimeRange(data.startTime, data.endTime)}. History updated & student notified.`,
              });
              setRescheduleTargetId(null);
            } else {
              setToast({
                type: 'error',
                message: res.error ?? 'Unable to reschedule interview.',
              });
            }
          });
        }}
      />

      <CancelInterviewModal
        interview={cancelInterviewRec}
        studentName={
          cancelInterviewRec
            ? lookups.studentsById.get(cancelInterviewRec.studentRecordId)?.fullName ??
              'Student'
            : ''
        }
        onClose={() => setCancelTargetId(null)}
        onConfirmCancel={(reason) => {
          if (!cancelInterviewRec) return;
          const company = lookups.companiesById.get(cancelInterviewRec.companyId);
          const job = lookups.jobsById.get(cancelInterviewRec.jobId);
          const student = lookups.studentsById.get(cancelInterviewRec.studentRecordId);
          void cancelInterview(cancelInterviewRec.id, reason, {
            companyName: company?.name,
            jobTitle: job?.title,
          }).then((res) => {
            if (res.ok) {
              setToast({
                type: 'info',
                message: `Cancelled ${cancelInterviewRec.interviewCode} (${student?.fullName ?? 'Candidate'}). Record preserved in interview audit history.`,
              });
              setCancelTargetId(null);
            } else {
              setToast({
                type: 'error',
                message: res.error ?? 'Unable to cancel interview.',
              });
            }
          });
        }}
      />

      <InterviewFeedbackModal
        interview={feedbackInterviewRec}
        studentName={
          feedbackInterviewRec
            ? lookups.studentsById.get(feedbackInterviewRec.studentRecordId)?.fullName ??
              'Student'
            : ''
        }
        onClose={() => setFeedbackTargetId(null)}
        onSaveFeedback={(payload) => {
          if (!feedbackInterviewRec) return;
          const student = lookups.studentsById.get(feedbackInterviewRec.studentRecordId);
          void submitInterviewFeedback(feedbackInterviewRec.id, payload).then((res) => {
            if (res.ok) {
              setToast({
                type: 'success',
                message: `Evaluation saved for ${student?.fullName ?? 'Candidate'} (${feedbackInterviewRec.round}) with result "${payload.result}".`,
              });
              setFeedbackTargetId(null);
            } else {
              setToast({
                type: 'error',
                message: res.error ?? 'Unable to save interview evaluation.',
              });
            }
          });
        }}
      />

      <MeetingDetailsModal
        interview={meetingInterviewRec}
        studentName={
          meetingInterviewRec
            ? lookups.studentsById.get(meetingInterviewRec.studentRecordId)?.fullName ??
              'Student'
            : ''
        }
        companyName={
          meetingInterviewRec
            ? lookups.companiesById.get(meetingInterviewRec.companyId)?.name ?? 'Company'
            : ''
        }
        onClose={() => setMeetingTargetId(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(completeInterviewRec)}
        onClose={() => setCompleteTargetId(null)}
        onConfirm={() => {
          if (!completeInterviewRec) return;
          const student = lookups.studentsById.get(completeInterviewRec.studentRecordId);
          void markInterviewCompleted(completeInterviewRec.id).then((res) => {
            if (res.ok) {
              setToast({
                type: 'success',
                message: `${completeInterviewRec.interviewCode} (${student?.fullName ?? 'Candidate'}) marked as Completed. You can now add structured feedback.`,
              });
            } else {
              setToast({
                type: 'error',
                message: res.error ?? 'Unable to mark interview completed.',
              });
            }
            setCompleteTargetId(null);
          });
        }}
        title="Mark Interview as Completed?"
        description={
          completeInterviewRec
            ? `Mark ${completeInterviewRec.interviewCode} (${lookups.studentsById.get(completeInterviewRec.studentRecordId)?.fullName ?? 'Student'} — ${completeInterviewRec.round}) as Completed? Once completed, the schedule is locked from rescheduling and moves to Completed Interviews.`
            : ''
        }
        confirmLabel="Mark as Completed"
        tone="primary"
      />

      <StudentQuickProfileModal
        student={profileStudent}
        onClose={() => setProfileStudent(null)}
        onOpenFullProfiles={() => navigate('/admin/students/profiles')}
      />

      <ApplicationDetailsModal
        application={viewApplication}
        student={
          viewApplication
            ? lookups.studentsById.get(viewApplication.studentRecordId)
            : undefined
        }
        job={viewApplication ? lookups.jobsById.get(viewApplication.jobId) : undefined}
        company={
          viewApplication
            ? lookups.companiesById.get(viewApplication.companyId)
            : undefined
        }
        isOpen={Boolean(viewApplication)}
        initialTab="overview"
        onClose={() => setViewApplication(null)}
        onViewStudentProfile={(stu) => setProfileStudent(stu)}
        onViewJob={(job) => setViewJob(job)}
        onPreviewResume={() => navigate('/admin/applications')}
        onAddInternalNote={(id, text) => {
          void addInternalNote(id, text)
            .then(() =>
              setToast({ type: 'success', message: 'Internal application remark saved.' })
            )
            .catch((err) =>
              setToast({
                type: 'error',
                message: err instanceof Error ? err.message : 'Unable to save remark.',
              })
            );
        }}
        onScheduleInterview={(app) => navigate(`/admin/interviews/schedule?applicationId=${app.id}`)}
        onUpdateInterviewRound={async (applicationId, roundId, payload) => {
          const res = await updateInterviewRound(applicationId, roundId, payload);
          if (res.ok) {
            await refreshInterviews();
            setToast({ type: 'success', message: 'Interview round updated.' });
          } else {
            setToast({ type: 'error', message: res.error ?? 'Unable to update round.' });
          }
          return res;
        }}
      />

      <AdminJobDetailsModal
        job={viewJob}
        company={viewJob ? lookups.companiesById.get(viewJob.companyId) : undefined}
        isOpen={Boolean(viewJob)}
        onClose={() => setViewJob(null)}
        onEdit={(job) => navigate(`/admin/jobs/create?edit=${job.id}`)}
        onPreviewStudentView={() => navigate('/admin/jobs')}
      />
    </>
  );

  return {
    interviews,
    isLoading,
    error,
    refreshInterviews,
    students,
    companies,
    jobs,
    applications,
    lookups,
    interviewerOptions,
    toast,
    setToast,
    openDetails,
    openEditSchedule,
    openScheduleNextRound,
    openReschedule: (item: AdminInterviewRecord) => setRescheduleTargetId(item.id),
    openCancel: (item: AdminInterviewRecord) => setCancelTargetId(item.id),
    openFeedback: (item: AdminInterviewRecord) => setFeedbackTargetId(item.id),
    openMeetingDetails: (item: AdminInterviewRecord) => setMeetingTargetId(item.id),
    requestMarkCompleted: (item: AdminInterviewRecord) => setCompleteTargetId(item.id),
    openStudentProfileForInterview,
    openApplicationForInterview,
    handleConfirmSlot,
    handleQuickResultUpdate,
    modals,
  };
}
