import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  PauseCircle,
  Plus,
  RotateCcw,
  Search,
  Users,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { CompanyLogoAvatar } from '../../components/admin/companies/CompanySharedComponents';
import { AdminJobDetailsModal } from '../../components/admin/jobs/AdminJobDetailsModal';
import {
  JobDeadlineIndicator,
  JobStatusBadge,
} from '../../components/admin/jobs/JobSharedComponents';
import { StudentJobPreviewModal } from '../../components/admin/jobs/StudentJobPreviewModal';
import {
  ConfirmDialog,
  StudentsPageHeader,
  StudentStatsStrip,
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminCompanies } from '../../context/AdminCompaniesContext';
import { useAdminJobs } from '../../context/AdminJobsContext';
import {
  JOB_BATCH_OPTIONS,
  JOB_COURSE_OPTIONS,
  JOB_EMPLOYMENT_TYPES,
  JOB_WORK_MODES,
  type AdminJobRecord,
  type JobEmploymentType,
  type JobWorkMode,
} from '../../data/adminJobsMockData';
import {
  computeActiveJobsStats,
  filterAndSortActiveJobs,
  formatJobSalaryDisplay,
  getTodayJobIsoDate,
  isDeadlineApproaching,
  type ActiveJobsFilterCriteria,
} from '../../utils/adminJobsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

const INITIAL_FILTERS: ActiveJobsFilterCriteria = {
  search: '',
  companyId: 'All',
  course: 'All',
  batch: 'All',
  employmentType: 'All',
  workMode: 'All',
  deadlineFilter: 'All',
  sortBy: 'deadline-asc',
};

export function AdminActiveJobs() {
  const navigate = useNavigate();
  const { companies } = useAdminCompanies();
  const { jobs, isLoading, error, refreshJobs, pauseJob, closeJob } = useAdminJobs();
  const todayIso = getTodayJobIsoDate();

  const [filters, setFilters] = useState<ActiveJobsFilterCriteria>(INITIAL_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [previewJobId, setPreviewJobId] = useState<string | null>(null);
  const [applicationsJobId, setApplicationsJobId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    type: 'pause' | 'close';
    job: AdminJobRecord;
  } | null>(null);

  const companyById = useMemo(
    () => new Map(companies.map((c) => [c.id, c])),
    [companies]
  );

  const stats = useMemo(() => computeActiveJobsStats(jobs, todayIso), [jobs, todayIso]);
  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-active',
        label: 'Total Active Jobs',
        value: stats.totalActiveJobs,
        caption: 'Live & accepting applications',
        icon: CheckCircle2,
        tone: 'emerald',
      },
      {
        id: 'open-positions',
        label: 'Total Open Positions',
        value: stats.totalOpenPositions,
        caption: 'Vacancies across live drives',
        icon: Briefcase,
        tone: 'blue',
      },
      {
        id: 'apps-received',
        label: 'Total Applications Received',
        value: stats.totalApplicationsReceived,
        caption: 'Submitted by eligible students',
        icon: Users,
        tone: 'indigo',
      },
      {
        id: 'deadlines-approaching',
        label: 'Deadlines Approaching',
        value: stats.deadlinesApproaching,
        caption: 'Closing within next 5 days',
        icon: Clock,
        tone: 'amber',
      },
    ],
    [stats]
  );

  const filteredJobs = useMemo(
    () => filterAndSortActiveJobs(jobs, companies, filters, todayIso),
    [jobs, companies, filters, todayIso]
  );

  const pagination = useMemo(
    () => paginateItems(filteredJobs, currentPage, pageSize),
    [filteredJobs, currentPage, pageSize]
  );

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId]
  );
  const previewJob = useMemo(
    () => jobs.find((j) => j.id === previewJobId) ?? null,
    [jobs, previewJobId]
  );
  const applicationsJob = useMemo(
    () => jobs.find((j) => j.id === applicationsJobId) ?? null,
    [jobs, applicationsJobId]
  );

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.companyId !== 'All' ||
    filters.course !== 'All' ||
    filters.batch !== 'All' ||
    filters.employmentType !== 'All' ||
    filters.workMode !== 'All' ||
    filters.deadlineFilter !== 'All' ||
    filters.sortBy !== 'deadline-asc';

  const updateFilter = <K extends keyof ActiveJobsFilterCriteria>(
    key: K,
    value: ActiveJobsFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleConfirmPendingAction = async () => {
    if (!pendingAction) return;
    const { type, job } = pendingAction;
    try {
      if (type === 'pause') {
        await pauseJob(job.id);
        setToast({
          type: 'info',
          message: `"${job.title}" was paused and removed from Active Jobs.`,
        });
      } else {
        await closeJob(job.id);
        setToast({
          type: 'info',
          message: `"${job.title}" was closed. Existing applications remain preserved.`,
        });
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : `Unable to update "${job.title}".`,
      });
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <AdminLayout pageTitle="Active Jobs">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Active Jobs"
          description="Track currently open placement drives, approaching application deadlines, and student applicant volume."
          actions={
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => navigate('/admin/jobs/create')}
              className="min-h-[40px] px-4 text-xs"
            >
              Create Job
            </PrimaryButton>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <StudentStatsStrip items={statItems} ariaLabel="Active jobs summary statistics" />

        {/* Search & Filter Controls */}
        <section
          aria-label="Filter active jobs"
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
                aria-label="Search active jobs by title or company"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search live jobs by title, company, or location..."
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setFilters(INITIAL_FILTERS);
                  setCurrentPage(1);
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
            <select
              aria-label="Filter active jobs by company"
              value={filters.companyId}
              onChange={(e) => updateFilter('companyId', e.target.value)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter active jobs by eligible course"
              value={filters.course}
              onChange={(e) => updateFilter('course', e.target.value)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Courses</option>
              {JOB_COURSE_OPTIONS.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter active jobs by eligible batch"
              value={filters.batch}
              onChange={(e) => updateFilter('batch', e.target.value)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Batches</option>
              {JOB_BATCH_OPTIONS.map((batch) => (
                <option key={batch} value={batch}>
                  {batch}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter active jobs by employment type"
              value={filters.employmentType}
              onChange={(e) =>
                updateFilter('employmentType', e.target.value as 'All' | JobEmploymentType)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Job Types</option>
              {JOB_EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter active jobs by work mode"
              value={filters.workMode}
              onChange={(e) => updateFilter('workMode', e.target.value as 'All' | JobWorkMode)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Work Modes</option>
              {JOB_WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter active jobs by deadline"
              value={filters.deadlineFilter}
              onChange={(e) =>
                updateFilter(
                  'deadlineFilter',
                  e.target.value as ActiveJobsFilterCriteria['deadlineFilter']
                )
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Deadlines</option>
              <option value="Approaching (5d)">Approaching (≤ 5d)</option>
              <option value="Within 14 Days">Within 14 Days</option>
              <option value="Later">More than 14 Days</option>
            </select>

            <select
              aria-label="Sort active jobs"
              value={filters.sortBy}
              onChange={(e) =>
                updateFilter('sortBy', e.target.value as ActiveJobsFilterCriteria['sortBy'])
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="deadline-asc">Nearest Deadline</option>
              <option value="newest">Newest Published</option>
              <option value="oldest">Oldest Published</option>
            </select>
          </div>
        </section>

        {/* Active Jobs Table / Mobile Cards */}
        <section
          aria-label="Active jobs list"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Live Student Opportunities{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredJobs.length} active)
              </span>
            </p>
            <p className="text-[11px] text-amber-700 font-medium">
              Jobs closing within 5 days are highlighted in amber.
            </p>
          </div>

          {isLoading ? (
            <TableLoadingSkeleton rows={6} />
          ) : error ? (
            <TableErrorState
              title="Unable to load active jobs"
              description={error}
              onRetry={() => void refreshJobs()}
            />
          ) : filteredJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No active jobs match these filters
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Reset filters or publish a new job posting to open applications for students.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                      <th scope="col" className="py-3 pl-3.5 pr-1.5">
                        Job Title
                      </th>
                      <th scope="col" className="px-1.5 py-3">
                        Company
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Location / Mode
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Type
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Salary / CTC
                      </th>
                      <th scope="col" className="px-1.5 py-3 text-center whitespace-nowrap">
                        Open
                      </th>
                      <th scope="col" className="px-1.5 py-3 text-center whitespace-nowrap">
                        Apps
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Deadline
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Status
                      </th>
                      <th scope="col" className="py-3 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {pagination.pageItems.map((job) => {
                      const company = companyById.get(job.companyId);
                      const approaching = isDeadlineApproaching(job, todayIso, 5);

                      return (
                        <tr
                          key={job.id}
                          className={`transition-colors ${
                            approaching
                              ? 'bg-amber-50/35 hover:bg-amber-50/65'
                              : 'hover:bg-slate-50/70'
                          }`}
                        >
                          <td className="py-3 pl-3.5 pr-1.5 max-w-[155px]">
                            <button
                              type="button"
                              onClick={() => setSelectedJobId(job.id)}
                              className="text-left group cursor-pointer max-w-full block"
                            >
                              <p className="font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                                {job.title}
                              </p>
                              <p className="mt-0.5 text-[10.5px] text-slate-500 truncate">
                                {job.eligibleCourses.slice(0, 1).join(', ')}
                                {job.eligibleCourses.length > 1
                                  ? ` +${job.eligibleCourses.length - 1}`
                                  : ''}
                              </p>
                            </button>
                          </td>
                          <td className="px-1.5 py-3 max-w-[115px]">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <CompanyLogoAvatar
                                name={company?.name ?? 'Company'}
                                initials={company?.initials ?? 'CO'}
                                logoTint={company?.logoTint ?? 'bg-blue-50 text-[#2563EB]'}
                                logoUrl={company?.logoUrl}
                                size="sm"
                              />
                              <span className="font-medium text-slate-800 truncate">
                                {company?.name ?? 'Unknown'}
                              </span>
                            </div>
                          </td>
                          <td className="px-1.5 py-3 text-slate-600 max-w-[96px] truncate">
                            {job.location} · {job.workMode}
                          </td>
                          <td className="px-1.5 py-3 text-slate-700 whitespace-nowrap">
                            {job.employmentType}
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] font-medium text-slate-800 tabular-nums whitespace-nowrap">
                            {formatJobSalaryDisplay(job)}
                          </td>
                          <td className="px-1.5 py-3 text-center font-mono font-semibold text-slate-800 tabular-nums">
                            {job.openPositions}
                          </td>
                          <td className="px-1.5 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => setApplicationsJobId(job.id)}
                              aria-label={`View ${job.applicationsCount} applications for ${job.title}`}
                              className="font-mono font-semibold text-[#2563EB] hover:underline tabular-nums cursor-pointer"
                            >
                              {job.applicationsCount}
                            </button>
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <JobDeadlineIndicator
                              deadline={job.applicationDeadline}
                              effectiveStatus="Published"
                            />
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <JobStatusBadge status="Published" />
                          </td>
                          <td className="py-3 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Preview student view for ${job.title}`}
                                title="Preview Student View"
                                onClick={() => setPreviewJobId(job.id)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Edit ${job.title}`}
                                title="Edit Job"
                                onClick={() => navigate(`/admin/jobs/create?edit=${job.id}`)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Pause ${job.title}`}
                                title="Pause Job"
                                onClick={() => setPendingAction({ type: 'pause', job })}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100 cursor-pointer"
                              >
                                <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Close ${job.title}`}
                                title="Close Job"
                                onClick={() => setPendingAction({ type: 'close', job })}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 cursor-pointer"
                              >
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden divide-y divide-slate-100">
                {pagination.pageItems.map((job) => {
                  const company = companyById.get(job.companyId);
                  const approaching = isDeadlineApproaching(job, todayIso, 5);
                  return (
                    <article
                      key={job.id}
                      className={`p-4 space-y-3 ${approaching ? 'bg-amber-50/35' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <CompanyLogoAvatar
                            name={company?.name ?? 'Company'}
                            initials={company?.initials ?? 'CO'}
                            logoTint={company?.logoTint ?? 'bg-blue-50 text-[#2563EB]'}
                            logoUrl={company?.logoUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setSelectedJobId(job.id)}
                              className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#2563EB] cursor-pointer"
                            >
                              {job.title}
                            </button>
                            <p className="text-xs text-slate-500 truncate">
                              {company?.name} · {job.location} ({job.workMode})
                            </p>
                          </div>
                        </div>
                        <JobDeadlineIndicator
                          deadline={job.applicationDeadline}
                          effectiveStatus="Published"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 rounded-xl bg-white/80 border border-slate-200/70 px-3 py-2">
                        <span className="font-mono font-semibold text-slate-800">
                          {formatJobSalaryDisplay(job)}
                        </span>
                        <span className="font-mono tabular-nums">
                          {job.openPositions} openings · {job.applicationsCount} apps
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewJobId(job.id)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Student View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/jobs/create?edit=${job.id}`)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingAction({ type: 'pause', job })}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                        >
                          <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pause</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingAction({ type: 'close', job })}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Close</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <TablePagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                startIndex={pagination.startIndex}
                endIndex={pagination.endIndex}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setCurrentPage(1);
                }}
              />
            </>
          )}
        </section>
      </div>

      <AdminJobDetailsModal
        job={selectedJob}
        company={selectedJob ? companyById.get(selectedJob.companyId) : undefined}
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJobId(null)}
        onEdit={(job) => navigate(`/admin/jobs/create?edit=${job.id}`)}
        onPreviewStudentView={(job) => {
          setSelectedJobId(null);
          setPreviewJobId(job.id);
        }}
        onPause={(job) => {
          setSelectedJobId(null);
          setPendingAction({ type: 'pause', job });
        }}
        onCloseJob={(job) => {
          setSelectedJobId(null);
          setPendingAction({ type: 'close', job });
        }}
      />

      <StudentJobPreviewModal
        job={previewJob}
        company={previewJob ? companyById.get(previewJob.companyId) : undefined}
        isOpen={Boolean(previewJob)}
        onClose={() => setPreviewJobId(null)}
      />

      <Modal
        isOpen={Boolean(applicationsJob)}
        onClose={() => setApplicationsJobId(null)}
        title={applicationsJob ? `Applications — ${applicationsJob.title}` : 'Applications'}
        subtitle={
          applicationsJob
            ? `${companyById.get(applicationsJob.companyId)?.name ?? 'Company'} · ${applicationsJob.jobCode}`
            : undefined
        }
        maxWidthClass="max-w-lg"
        footer={
          <div className="w-full flex items-center justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => setApplicationsJobId(null)}
              className="min-h-[38px]"
            >
              Close
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              onClick={() => {
                setApplicationsJobId(null);
                navigate('/admin/dashboard');
              }}
              className="min-h-[38px]"
            >
              Open Applications Overview
            </PrimaryButton>
          </div>
        }
      >
        {applicationsJob && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-slate-500">Applications</p>
                <p className="mt-1 font-mono text-xl font-bold text-[#2563EB] tabular-nums">
                  {applicationsJob.applicationsCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-slate-500">Openings</p>
                <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {applicationsJob.openPositions}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-slate-500">Deadline</p>
                <p className="mt-1 font-mono text-xs font-bold text-slate-900 tabular-nums">
                  {formatIsoDateDisplay(applicationsJob.applicationDeadline)}
                </p>
              </div>
            </div>
            <p className="text-slate-600">
              Eligible courses: <strong>{applicationsJob.eligibleCourses.join(', ')}</strong>
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmPendingAction}
        title={pendingAction?.type === 'pause' ? 'Pause Active Job?' : 'Close Active Job?'}
        description={
          pendingAction?.type === 'pause'
            ? `Pausing "${pendingAction.job.title}" temporarily stops new student applications and removes it from Active Jobs.`
            : `Closing "${pendingAction?.job.title}" permanently stops intake while preserving all ${pendingAction?.job.applicationsCount ?? 0} received applications.`
        }
        confirmLabel={pendingAction?.type === 'pause' ? 'Pause Job' : 'Close Job'}
        tone={pendingAction?.type === 'pause' ? 'warning' : 'primary'}
      />
    </AdminLayout>
  );
}
