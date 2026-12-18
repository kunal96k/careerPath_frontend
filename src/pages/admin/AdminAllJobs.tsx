import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  FileEdit,
  PauseCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Trash2,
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
import { TableActionMenu } from '../../components/common/TableActionMenu';
import {
  ConfirmDialog,
  StudentsPageHeader,
  StudentStatsStrip,
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  downloadTextFile,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminCompanies } from '../../context/AdminCompaniesContext';
import { useAdminJobs } from '../../context/AdminJobsContext';
import { adminJobsApi } from '../../utils/jobApi';
import { useServerPagedList } from '../../hooks/useServerPagedList';
import {
  JOB_EMPLOYMENT_TYPES,
  JOB_EXPERIENCE_LEVELS,
  JOB_STATUS_OPTIONS,
  JOB_WORK_MODES,
  type AdminJobRecord,
  type AdminJobStatus,
  type JobEmploymentType,
  type JobExperienceLevel,
  type JobWorkMode,
} from '../../data/adminJobsMockData';
import {
  computeAllJobsStats,
  exportJobsToCsv,
  filterAndSortAllJobs,
  formatJobSalaryDisplay,
  getTodayJobIsoDate,
  resolveEffectiveJobStatus,
  type AllJobsSortOption,
  type JobDeadlineFilter,
} from '../../utils/adminJobsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

const INITIAL_FILTERS = {
  search: '',
  companyId: 'All' as 'All' | string,
  employmentType: 'All' as 'All' | JobEmploymentType,
  workMode: 'All' as 'All' | JobWorkMode,
  status: 'All' as 'All' | AdminJobStatus,
  experienceLevel: 'All' as 'All' | JobExperienceLevel,
  deadlineFilter: 'All' as JobDeadlineFilter,
  sortBy: 'newest' as AllJobsSortOption,
};

export function AdminAllJobs() {
  const navigate = useNavigate();
  const { companies } = useAdminCompanies();
  const {
    jobs,
    isLoading: contextLoading,
    error: contextError,
    refreshJobs,
    publishJob,
    pauseJob,
    closeJob,
    duplicateJob,
    deleteJob,
  } = useAdminJobs();
  const todayIso = getTodayJobIsoDate();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const serverPaged = useServerPagedList<AdminJobRecord>({
    mode: 'admin',
    page: currentPage,
    pageSize,
    deps: [
      filters.search,
      filters.status,
      filters.companyId,
      filters.employmentType,
      filters.workMode,
      jobs.length,
    ],
    fetcher: async (token, zeroBasedPage, size) => {
      const res = await adminJobsApi.listJobs(token, {
        search: filters.search,
        status: filters.status,
        companyId: filters.companyId,
        employmentType: filters.employmentType,
        workMode: filters.workMode,
        page: zeroBasedPage,
        size,
      });
      return {
        items: res.items,
        totalElements: res.totalElements,
        totalPages: res.totalPages,
      };
    },
  });

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );
  const isLoading = (contextLoading || isRefreshing || serverPaged.isLoading) && serverPaged.items.length === 0;
  const hasError = Boolean(contextError || serverPaged.error);

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [previewJobId, setPreviewJobId] = useState<string | null>(null);
  const [applicationsJobId, setApplicationsJobId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    type: 'delete' | 'close' | 'pause';
    job: AdminJobRecord;
  } | null>(null);

  const companyById = useMemo(
    () => new Map(companies.map((c) => [c.id, c])),
    [companies]
  );

  const stats = useMemo(() => computeAllJobsStats(jobs, todayIso), [jobs, todayIso]);
  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-jobs',
        label: 'Total Jobs',
        value: stats.totalJobs,
        caption: 'All managed job postings',
        icon: Briefcase,
        tone: 'blue',
      },
      {
        id: 'active-jobs',
        label: 'Active Jobs',
        value: stats.activeJobs,
        caption: 'Published & accepting applicants',
        icon: CheckCircle2,
        tone: 'emerald',
      },
      {
        id: 'draft-jobs',
        label: 'Draft Jobs',
        value: stats.draftJobs,
        caption: 'Pending review before launch',
        icon: FileEdit,
        tone: 'slate',
      },
      {
        id: 'expired-jobs',
        label: 'Expired Jobs',
        value: stats.expiredJobs,
        caption: 'Past application deadline',
        icon: AlertTriangle,
        tone: 'rose',
      },
    ],
    [stats]
  );

  const hasExtraClientFilters =
    filters.experienceLevel !== 'All' || filters.deadlineFilter !== 'All';

  const filteredJobs = useMemo(
    () =>
      hasExtraClientFilters
        ? filterAndSortAllJobs(serverPaged.items, companies, filters, todayIso)
        : filterAndSortAllJobs(serverPaged.items, companies, { ...filters, experienceLevel: 'All', deadlineFilter: 'All' }, todayIso),
    [serverPaged.items, companies, filters, todayIso, hasExtraClientFilters]
  );

  const pagination = useMemo(
    () =>
      hasExtraClientFilters
        ? paginateItems(filteredJobs, 1, pageSize)
        : {
            pageItems: filteredJobs,
            currentPage: Math.min(Math.max(1, currentPage), serverPaged.totalPages),
            totalPages: serverPaged.totalPages,
            totalItems: serverPaged.totalItems,
            startIndex: serverPaged.startIndex,
            endIndex: serverPaged.endIndex,
          },
    [hasExtraClientFilters, filteredJobs, pageSize, currentPage, serverPaged]
  );

  const selectedJob = useMemo(
    () => serverPaged.items.find((j) => j.id === selectedJobId) ?? jobs.find((j) => j.id === selectedJobId) ?? null,
    [serverPaged.items, jobs, selectedJobId]
  );
  const previewJob = useMemo(
    () => serverPaged.items.find((j) => j.id === previewJobId) ?? jobs.find((j) => j.id === previewJobId) ?? null,
    [serverPaged.items, jobs, previewJobId]
  );
  const applicationsJob = useMemo(
    () => serverPaged.items.find((j) => j.id === applicationsJobId) ?? jobs.find((j) => j.id === applicationsJobId) ?? null,
    [serverPaged.items, jobs, applicationsJobId]
  );

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.companyId !== 'All' ||
    filters.employmentType !== 'All' ||
    filters.workMode !== 'All' ||
    filters.status !== 'All' ||
    filters.experienceLevel !== 'All' ||
    filters.deadlineFilter !== 'All' ||
    filters.sortBy !== 'newest';

  const updateFilter = <K extends keyof typeof INITIAL_FILTERS>(
    key: K,
    value: (typeof INITIAL_FILTERS)[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      serverPaged.reload();
      await refreshJobs();
      setToast({ type: 'info', message: 'Job directory refreshed with latest records.' });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to refresh job directory.',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredJobs.length === 0) {
      setToast({ type: 'error', message: 'No jobs match the current filters to export.' });
      return;
    }
    const csv = exportJobsToCsv(filteredJobs, companies, todayIso);
    downloadTextFile('careerpath-jobs-directory.csv', csv, 'text/csv;charset=utf-8;');
    setToast({
      type: 'success',
      message: `Exported ${filteredJobs.length} job posting${filteredJobs.length === 1 ? '' : 's'} to CSV.`,
    });
  };

  const handlePublish = async (job: AdminJobRecord) => {
    setOpenMenuId(null);
    try {
      await publishJob(job.id);
      setToast({
        type: 'success',
        message: `"${job.title}" is now Published and visible to eligible students.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : `Unable to publish "${job.title}".`,
      });
    }
  };

  const handleDuplicate = async (job: AdminJobRecord) => {
    setOpenMenuId(null);
    try {
      const copy = await duplicateJob(job.id);
      if (copy) {
        setToast({
          type: 'success',
          message: `Duplicated "${job.title}" as a Draft (${copy.jobCode}).`,
        });
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : `Unable to duplicate "${job.title}".`,
      });
    }
  };

  const handleConfirmPendingAction = async () => {
    if (!pendingAction) return;
    const { type, job } = pendingAction;
    try {
      if (type === 'delete') {
        await deleteJob(job.id);
        if (selectedJobId === job.id) setSelectedJobId(null);
        setToast({ type: 'info', message: `"${job.title}" was permanently removed.` });
      } else if (type === 'pause') {
        await pauseJob(job.id);
        setToast({
          type: 'info',
          message: `"${job.title}" has been paused. New student applications are temporarily halted.`,
        });
      } else if (type === 'close') {
        await closeJob(job.id);
        setToast({
          type: 'info',
          message: `"${job.title}" has been marked Closed. Existing ${job.applicationsCount} applications are preserved.`,
        });
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : `Action failed for "${job.title}".`,
      });
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <AdminLayout pageTitle="All Jobs">
      <div className="space-y-5">
        <StudentsPageHeader
          title="All Jobs"
          description="Monitor every placement drive and job posting across partner companies, deadlines, and publishing statuses."
          actions={
            <>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Export Jobs</span>
              </button>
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
            </>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <StudentStatsStrip items={statItems} ariaLabel="Job management summary statistics" />

        {/* Search & Multi-Facet Filter Bar */}
        <section
          aria-label="Search and filter jobs"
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
                aria-label="Search jobs by title, company, or location"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search by job title, company name, code, or location..."
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                aria-label="Refresh job directory"
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-slate-500 ${isLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
            <select
              aria-label="Filter by company"
              value={filters.companyId}
              onChange={(e) => updateFilter('companyId', e.target.value)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 cursor-pointer"
            >
              <option value="All">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by job type"
              value={filters.employmentType}
              onChange={(e) =>
                updateFilter('employmentType', e.target.value as 'All' | JobEmploymentType)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 cursor-pointer"
            >
              <option value="All">All Job Types</option>
              {JOB_EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by work mode"
              value={filters.workMode}
              onChange={(e) => updateFilter('workMode', e.target.value as 'All' | JobWorkMode)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 cursor-pointer"
            >
              <option value="All">All Work Modes</option>
              {JOB_WORK_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by job status"
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value as 'All' | AdminJobStatus)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 cursor-pointer"
            >
              <option value="All">All Statuses</option>
              {JOB_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by experience level"
              value={filters.experienceLevel}
              onChange={(e) =>
                updateFilter('experienceLevel', e.target.value as 'All' | JobExperienceLevel)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 cursor-pointer"
            >
              <option value="All">All Experience</option>
              {JOB_EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by application deadline"
              value={filters.deadlineFilter}
              onChange={(e) =>
                updateFilter('deadlineFilter', e.target.value as JobDeadlineFilter)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 cursor-pointer"
            >
              <option value="All">All Deadlines</option>
              <option value="Approaching (7d)">Closing in 7 Days</option>
              <option value="This Month">This Month</option>
              <option value="Passed">Deadline Passed</option>
            </select>

            <select
              aria-label="Sort jobs"
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value as AllJobsSortOption)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 cursor-pointer"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="deadline-asc">Deadline: Soonest</option>
              <option value="deadline-desc">Deadline: Latest</option>
            </select>
          </div>
        </section>

        {/* Directory Table / Mobile Cards */}
        <section
          aria-label="All jobs directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Job Postings{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({pagination.totalItems} {pagination.totalItems === 1 ? 'result' : 'results'})
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Published jobs automatically transition to Expired after their deadline passes.
            </p>
          </div>

          {isLoading ? (
            <TableLoadingSkeleton rows={6} />
          ) : hasError ? (
            <TableErrorState
              title="Unable to load job directory"
              description="A temporary issue interrupted loading job postings. Retry to restore the latest records."
              onRetry={handleRefresh}
            />
          ) : filteredJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <Briefcase className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No matching job postings found
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm leading-relaxed">
                {hasActiveFilters
                  ? 'Try broadening your search terms or resetting one or more active filters.'
                  : 'Create your first company job posting to start accepting student applications.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear All Filters</span>
                  </button>
                )}
                <PrimaryButton
                  type="button"
                  variant="brand"
                  fullWidth={false}
                  leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => navigate('/admin/jobs/create')}
                  className="min-h-[36px] px-4 text-xs"
                >
                  Create Job
                </PrimaryButton>
              </div>
            </div>
          ) : (
            <div>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                      <th scope="col" className="py-3 pl-4 pr-2">
                        Job Title
                      </th>
                      <th scope="col" className="px-2 py-3">
                        Company
                      </th>
                      <th scope="col" className="px-2 py-3">
                        Location
                      </th>
                      <th scope="col" className="px-2 py-3 whitespace-nowrap">
                        Type
                      </th>
                      <th scope="col" className="px-2 py-3 whitespace-nowrap">
                        Mode
                      </th>
                      <th scope="col" className="px-2 py-3 whitespace-nowrap">
                        Salary / CTC
                      </th>
                      <th scope="col" className="px-2 py-3 text-center whitespace-nowrap">
                        Openings
                      </th>
                      <th scope="col" className="px-2 py-3 text-center whitespace-nowrap">
                        Apps
                      </th>
                      <th scope="col" className="px-2 py-3 whitespace-nowrap">
                        Deadline
                      </th>
                      <th scope="col" className="px-2 py-3 whitespace-nowrap">
                        Status
                      </th>
                      <th scope="col" className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {pagination.pageItems.map((job) => {
                      const company = companyById.get(job.companyId);
                      const effectiveStatus = resolveEffectiveJobStatus(job, todayIso);
                      const menuOpen = openMenuId === job.id;

                      return (
                        <tr
                          key={job.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="py-3 pl-4 pr-2 max-w-[175px]">
                            <button
                              type="button"
                              onClick={() => setSelectedJobId(job.id)}
                              className="text-left group cursor-pointer max-w-full block"
                            >
                              <p className="font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                                {job.title}
                              </p>
                              <p className="mt-0.5 font-mono text-[10.5px] text-slate-400 truncate">
                                {job.jobCode}
                              </p>
                            </button>
                          </td>
                          <td className="px-2 py-3 max-w-[125px]">
                            <div className="flex items-center gap-2 min-w-0">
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
                          <td className="px-2 py-3 text-slate-600 max-w-[90px] truncate">
                            {job.location || '—'}
                          </td>
                          <td className="px-2 py-3 text-slate-700 whitespace-nowrap">
                            {job.employmentType}
                          </td>
                          <td className="px-2 py-3 text-slate-600 whitespace-nowrap">
                            {job.workMode}
                          </td>
                          <td className="px-2 py-3 font-mono text-[11px] font-medium text-slate-800 tabular-nums whitespace-nowrap">
                            {formatJobSalaryDisplay(job)}
                          </td>
                          <td className="px-2 py-3 text-center font-mono font-semibold text-slate-800 tabular-nums">
                            {job.openPositions}
                          </td>
                          <td className="px-2 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => setApplicationsJobId(job.id)}
                              aria-label={`View ${job.applicationsCount} applications for ${job.title}`}
                              className="font-mono font-semibold text-[#2563EB] hover:underline tabular-nums cursor-pointer"
                            >
                              {job.applicationsCount}
                            </button>
                          </td>
                          <td className="px-2 py-3 whitespace-nowrap">
                            <JobDeadlineIndicator
                              deadline={job.applicationDeadline}
                              effectiveStatus={effectiveStatus}
                            />
                          </td>
                          <td className="px-2 py-3 whitespace-nowrap">
                            <JobStatusBadge status={effectiveStatus} />
                          </td>
                          <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                            <div className="relative inline-block text-left">
                              <TableActionMenu
                                isOpen={menuOpen}
                                onToggle={() => setOpenMenuId(menuOpen ? null : job.id)}
                                onClose={() => setOpenMenuId(null)}
                                triggerAriaLabel={`Actions for ${job.title}`}
                                triggerSize="md"
                                menuClassName="w-52 text-left"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setSelectedJobId(job.id);
                                  }}
                                  className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Job</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate(`/admin/jobs/create?edit=${job.id}`);
                                  }}
                                  className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Edit3 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Edit Job</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setPreviewJobId(job.id);
                                  }}
                                  className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                                  <span>Preview Student View</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setApplicationsJobId(job.id);
                                  }}
                                  className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Applications ({job.applicationsCount})</span>
                                </button>

                                <div className="my-1 border-t border-slate-100" />

                                {(effectiveStatus === 'Draft' || effectiveStatus === 'Paused') && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => handlePublish(job)}
                                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                  >
                                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Publish Job</span>
                                  </button>
                                )}

                                {effectiveStatus === 'Published' && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setPendingAction({ type: 'pause', job });
                                    }}
                                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-amber-800 hover:bg-amber-50 cursor-pointer"
                                  >
                                    <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Pause Job</span>
                                  </button>
                                )}

                                {(effectiveStatus === 'Published' ||
                                  effectiveStatus === 'Paused') && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setPendingAction({ type: 'close', job });
                                    }}
                                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <XCircle className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>Close Job</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => handleDuplicate(job)}
                                  className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Duplicate Job</span>
                                </button>

                                <div className="my-1 border-t border-slate-100" />

                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setPendingAction({ type: 'delete', job });
                                  }}
                                  className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Delete Job</span>
                                </button>
                              </TableActionMenu>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile & Tablet Card List */}
              <div className="lg:hidden divide-y divide-slate-100">
                {pagination.pageItems.map((job) => {
                  const company = companyById.get(job.companyId);
                  const effectiveStatus = resolveEffectiveJobStatus(job, todayIso);

                  return (
                    <article key={job.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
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
                              className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#2563EB] leading-snug cursor-pointer"
                            >
                              {job.title}
                            </button>
                            <p className="text-xs text-slate-500 truncate">
                              {company?.name ?? 'Unknown'} · {job.location} ({job.workMode})
                            </p>
                          </div>
                        </div>
                        <JobStatusBadge status={effectiveStatus} />
                      </div>

                      <dl className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50/80 border border-slate-100 p-3 text-xs">
                        <div>
                          <dt className="text-[11px] text-slate-500">Employment &amp; CTC</dt>
                          <dd className="mt-0.5 font-semibold text-slate-800">
                            {job.employmentType} ·{' '}
                            <span className="font-mono">{formatJobSalaryDisplay(job)}</span>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">Openings &amp; Apps</dt>
                          <dd className="mt-0.5 font-mono font-semibold text-slate-800 tabular-nums">
                            {job.openPositions} open · {job.applicationsCount} apps
                          </dd>
                        </div>
                        <div className="col-span-2 flex items-center justify-between pt-1 border-t border-slate-200/60">
                          <span className="text-[11px] text-slate-500">Application Deadline</span>
                          <JobDeadlineIndicator
                            deadline={job.applicationDeadline}
                            effectiveStatus={effectiveStatus}
                          />
                        </div>
                      </dl>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedJobId(job.id)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewJobId(job.id)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/jobs/create?edit=${job.id}`)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        {(effectiveStatus === 'Draft' || effectiveStatus === 'Paused') && (
                          <button
                            type="button"
                            onClick={() => handlePublish(job)}
                            className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          >
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Publish</span>
                          </button>
                        )}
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
            </div>
          )}
        </section>
      </div>

      {/* Job Details Modal */}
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
        onPublish={handlePublish}
        onPause={(job) => {
          setSelectedJobId(null);
          setPendingAction({ type: 'pause', job });
        }}
        onCloseJob={(job) => {
          setSelectedJobId(null);
          setPendingAction({ type: 'close', job });
        }}
      />

      {/* Student-Facing Preview Modal */}
      <StudentJobPreviewModal
        job={previewJob}
        company={previewJob ? companyById.get(previewJob.companyId) : undefined}
        isOpen={Boolean(previewJob)}
        onClose={() => setPreviewJobId(null)}
      />

      {/* Applications Snapshot Modal */}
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
          <div className="space-y-4 text-xs">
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
                  {applicationsJob.applicationDeadline
                    ? formatIsoDateDisplay(applicationsJob.applicationDeadline)
                    : 'Not set'}
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 space-y-1.5">
              <p className="font-semibold text-slate-900">Eligible Audience</p>
              <p className="text-slate-600">
                Courses: {applicationsJob.eligibleCourses.join(', ') || 'All Courses'}
              </p>
              <p className="text-slate-600">
                Batches: {applicationsJob.eligibleBatches.join(', ') || 'All Batches'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirmation Dialog for Delete / Pause / Close */}
      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmPendingAction}
        title={
          pendingAction?.type === 'delete'
            ? 'Delete Job Posting?'
            : pendingAction?.type === 'pause'
              ? 'Pause Job Posting?'
              : 'Close Job Posting?'
        }
        description={
          pendingAction?.type === 'delete'
            ? `Are you sure you want to permanently delete "${pendingAction.job.title}" (${pendingAction.job.jobCode})? This action cannot be undone.`
            : pendingAction?.type === 'pause'
              ? `Pausing "${pendingAction?.job.title}" temporarily hides the Apply action for students until you republish it.`
              : `Closing "${pendingAction?.job.title}" permanently stops new student applications while retaining all ${pendingAction?.job.applicationsCount ?? 0} received applications.`
        }
        confirmLabel={
          pendingAction?.type === 'delete'
            ? 'Delete Job'
            : pendingAction?.type === 'pause'
              ? 'Pause Job'
              : 'Close Job'
        }
        tone={
          pendingAction?.type === 'delete'
            ? 'danger'
            : pendingAction?.type === 'pause'
              ? 'warning'
              : 'primary'
        }
      />
    </AdminLayout>
  );
}
