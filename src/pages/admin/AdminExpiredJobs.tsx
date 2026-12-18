import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  Building2,
  CalendarClock,
  Copy,
  Eye,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { CompanyLogoAvatar } from '../../components/admin/companies/CompanySharedComponents';
import { AdminJobDetailsModal } from '../../components/admin/jobs/AdminJobDetailsModal';
import { JobStatusBadge } from '../../components/admin/jobs/JobSharedComponents';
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
  JOB_EMPLOYMENT_TYPES,
  type AdminJobRecord,
  type JobEmploymentType,
} from '../../data/adminJobsMockData';
import {
  computeExpiredJobsStats,
  filterAndSortExpiredJobs,
  getTodayJobIsoDate,
  validateReopenDeadline,
  type ExpiredJobsFilterCriteria,
  type ExpiredJobsSortOption,
} from '../../utils/adminJobsHelpers';

function addDaysIso(isoDate: string, days: number): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

const INITIAL_FILTERS: ExpiredJobsFilterCriteria = {
  search: '',
  companyId: 'All',
  employmentType: 'All',
  expiryWindow: 'All',
  sortBy: 'expiry-desc',
};

export function AdminExpiredJobs() {
  const navigate = useNavigate();
  const { companies } = useAdminCompanies();
  const { jobs, isLoading, error, refreshJobs, reopenJob, archiveJob, duplicateJob } = useAdminJobs();
  const todayIso = getTodayJobIsoDate();

  const [filters, setFilters] = useState<ExpiredJobsFilterCriteria>(INITIAL_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [previewJobId, setPreviewJobId] = useState<string | null>(null);
  const [applicationsJobId, setApplicationsJobId] = useState<string | null>(null);
  const [reopenTarget, setReopenTarget] = useState<AdminJobRecord | null>(null);
  const [newDeadline, setNewDeadline] = useState(() => addDaysIso(getTodayJobIsoDate(), 14));
  const [reopenError, setReopenError] = useState<string | undefined>(undefined);
  const [archiveTarget, setArchiveTarget] = useState<AdminJobRecord | null>(null);

  const companyById = useMemo(
    () => new Map(companies.map((c) => [c.id, c])),
    [companies]
  );

  const stats = useMemo(() => computeExpiredJobsStats(jobs, todayIso), [jobs, todayIso]);
  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-expired',
        label: 'Total Expired Jobs',
        value: stats.totalExpiredJobs,
        caption: 'Past deadline & hidden from feed',
        icon: AlertTriangle,
        tone: 'rose',
      },
      {
        id: 'companies-hiring',
        label: 'Companies Hiring',
        value: stats.companiesHiring,
        caption: 'Partners with completed drives',
        icon: Building2,
        tone: 'blue',
      },
      {
        id: 'expired-apps',
        label: 'Total Applications Received',
        value: stats.totalApplicationsReceived,
        caption: 'Historical applications preserved',
        icon: Users,
        tone: 'indigo',
      },
      {
        id: 'recently-expired',
        label: 'Recently Expired Jobs',
        value: stats.recentlyExpiredJobs,
        caption: 'Expired within last 14 days',
        icon: CalendarClock,
        tone: 'amber',
      },
    ],
    [stats]
  );

  const filteredJobs = useMemo(
    () => filterAndSortExpiredJobs(jobs, companies, filters, todayIso),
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
    filters.employmentType !== 'All' ||
    filters.expiryWindow !== 'All' ||
    filters.sortBy !== 'expiry-desc';

  const updateFilter = <K extends keyof ExpiredJobsFilterCriteria>(
    key: K,
    value: ExpiredJobsFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const openReopenModal = (job: AdminJobRecord) => {
    setReopenTarget(job);
    setNewDeadline(addDaysIso(todayIso, 14));
    setReopenError(undefined);
  };

  const handleConfirmReopen = async () => {
    if (!reopenTarget) return;
    const validationErr = validateReopenDeadline(newDeadline, todayIso);
    if (validationErr) {
      setReopenError(validationErr);
      return;
    }
    try {
      await reopenJob(reopenTarget.id, newDeadline);
      setToast({
        type: 'success',
        message: `Reopened "${reopenTarget.title}" with new deadline ${formatIsoDateDisplay(newDeadline)}. All ${reopenTarget.applicationsCount} prior applications were preserved.`,
      });
      setReopenTarget(null);
      setReopenError(undefined);
    } catch (err) {
      setReopenError(err instanceof Error ? err.message : 'Unable to reopen job posting.');
    }
  };

  const handleDuplicate = async (job: AdminJobRecord) => {
    try {
      const copy = await duplicateJob(job.id);
      if (copy) {
        setToast({
          type: 'success',
          message: `Duplicated "${job.title}" as a fresh Draft (${copy.jobCode}).`,
        });
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : `Unable to duplicate "${job.title}".`,
      });
    }
  };

  const handleConfirmArchive = async () => {
    if (!archiveTarget) return;
    try {
      await archiveJob(archiveTarget.id);
      setToast({
        type: 'info',
        message: `Archived "${archiveTarget.title}". All ${archiveTarget.applicationsCount} historical student applications remain intact.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : `Unable to archive "${archiveTarget.title}".`,
      });
    } finally {
      setArchiveTarget(null);
    }
  };

  return (
    <AdminLayout pageTitle="Expired Jobs">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Expired Jobs"
          description="Opportunities whose application deadline has passed are automatically moved here and removed from active student listings."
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

        <StudentStatsStrip items={statItems} ariaLabel="Expired jobs summary statistics" />

        {/* Search & Filters */}
        <section
          aria-label="Filter expired jobs"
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
                aria-label="Search expired jobs by title or company"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search expired jobs by title, company, or location..."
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

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
            <select
              aria-label="Filter expired jobs by company"
              value={filters.companyId}
              onChange={(e) => updateFilter('companyId', e.target.value)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter expired jobs by employment type"
              value={filters.employmentType}
              onChange={(e) =>
                updateFilter('employmentType', e.target.value as 'All' | JobEmploymentType)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Job Types</option>
              {JOB_EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by expiry date window"
              value={filters.expiryWindow}
              onChange={(e) =>
                updateFilter(
                  'expiryWindow',
                  e.target.value as ExpiredJobsFilterCriteria['expiryWindow']
                )
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Expiry Dates</option>
              <option value="Last 7 Days">Expired Last 7 Days</option>
              <option value="Last 30 Days">Expired Last 30 Days</option>
              <option value="Older">Older than 30 Days</option>
            </select>

            <select
              aria-label="Sort expired jobs"
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value as ExpiredJobsSortOption)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="expiry-desc">Expiry: Most Recent</option>
              <option value="expiry-asc">Expiry: Oldest First</option>
              <option value="published-desc">Published: Newest</option>
              <option value="published-asc">Published: Oldest</option>
            </select>
          </div>
        </section>

        {/* Expired Jobs Table / Mobile Cards */}
        <section
          aria-label="Expired jobs list"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Expired Opportunities{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredJobs.length} {filteredJobs.length === 1 ? 'record' : 'records'})
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Reopening requires setting an updated future deadline. Historical application records are never lost.
            </p>
          </div>

          {isLoading ? (
            <TableLoadingSkeleton rows={6} />
          ) : error ? (
            <TableErrorState
              title="Unable to load expired jobs"
              description={error}
              onRetry={() => void refreshJobs()}
            />
          ) : filteredJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <CalendarClock className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No expired jobs in this view
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                {hasActiveFilters
                  ? 'Clear your search or filters to view all expired job postings.'
                  : 'All current job postings either have active future deadlines or have been archived.'}
              </p>
            </div>
          ) : (
            <>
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
                        Published
                      </th>
                      <th scope="col" className="px-2 py-3 whitespace-nowrap">
                        Expired On
                      </th>
                      <th scope="col" className="px-2 py-3 text-center whitespace-nowrap">
                        Apps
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
                      return (
                        <tr key={job.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 pl-4 pr-2 max-w-[205px]">
                            <button
                              type="button"
                              onClick={() => setSelectedJobId(job.id)}
                              className="text-left group cursor-pointer max-w-full block"
                            >
                              <p className="font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                                {job.title}
                              </p>
                              <p className="mt-0.5 text-[10.5px] text-rose-700/90 truncate">
                                {job.expiryReason || 'Application deadline passed'}
                              </p>
                            </button>
                          </td>
                          <td className="px-2 py-3 max-w-[135px]">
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
                          <td className="px-2 py-3 text-slate-600 max-w-[100px] truncate">
                            {job.location}
                          </td>
                          <td className="px-2 py-3 text-slate-700 whitespace-nowrap">
                            {job.employmentType}
                          </td>
                          <td className="px-2 py-3 font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                            {job.publishedDate ? formatIsoDateDisplay(job.publishedDate) : '—'}
                          </td>
                          <td className="px-2 py-3 font-mono text-[11px] font-semibold text-rose-700 tabular-nums whitespace-nowrap">
                            {formatIsoDateDisplay(job.applicationDeadline)}
                          </td>
                          <td className="px-2 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => setApplicationsJobId(job.id)}
                              aria-label={`View ${job.applicationsCount} historical applications for ${job.title}`}
                              className="font-mono font-semibold text-[#2563EB] hover:underline tabular-nums cursor-pointer"
                            >
                              {job.applicationsCount}
                            </button>
                          </td>
                          <td className="px-2 py-3 whitespace-nowrap">
                            <JobStatusBadge status="Expired" />
                          </td>
                          <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Reopen ${job.title}`}
                                onClick={() => openReopenModal(job)}
                                className="inline-flex items-center gap-1 min-h-[30px] rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                              >
                                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                                <span>Reopen</span>
                              </button>
                              <button
                                type="button"
                                aria-label={`Preview student view for ${job.title}`}
                                title="View Student-Facing Preview"
                                onClick={() => setPreviewJobId(job.id)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Duplicate ${job.title}`}
                                title="Duplicate Job"
                                onClick={() => handleDuplicate(job)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Archive ${job.title}`}
                                title="Archive Job"
                                onClick={() => setArchiveTarget(job)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 cursor-pointer"
                              >
                                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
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
                  return (
                    <article key={job.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedJobId(job.id)}
                            className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#2563EB] cursor-pointer"
                          >
                            {job.title}
                          </button>
                          <p className="text-xs text-slate-500">
                            {company?.name} · {job.location}
                          </p>
                          <p className="mt-1 text-[11px] text-rose-700">
                            {job.expiryReason || 'Application deadline passed'}
                          </p>
                        </div>
                        <JobStatusBadge status="Expired" />
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs">
                        <div>
                          <span className="text-[11px] text-slate-500 block">Expired Date</span>
                          <span className="font-mono font-semibold text-rose-700 tabular-nums">
                            {formatIsoDateDisplay(job.applicationDeadline)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-slate-500 block">Preserved Apps</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {job.applicationsCount} received
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openReopenModal(job)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reopen</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewJobId(job.id)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(job)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Duplicate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setArchiveTarget(job)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                        >
                          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Archive</span>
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
      />

      {/* Student-Facing Preview Modal */}
      <StudentJobPreviewModal
        job={previewJob}
        company={previewJob ? companyById.get(previewJob.companyId) : undefined}
        isOpen={Boolean(previewJob)}
        onClose={() => setPreviewJobId(null)}
      />

      {/* Reopen / Republish Modal (requires valid updated future deadline) */}
      <Modal
        isOpen={Boolean(reopenTarget)}
        onClose={() => {
          setReopenTarget(null);
          setReopenError(undefined);
        }}
        title="Reopen & Republish Job"
        subtitle={
          reopenTarget
            ? `${reopenTarget.title} · ${companyById.get(reopenTarget.companyId)?.name ?? ''}`
            : undefined
        }
        maxWidthClass="max-w-md"
        footer={
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => {
                setReopenTarget(null);
                setReopenError(undefined);
              }}
              className="min-h-[40px] w-full sm:w-auto"
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleConfirmReopen}
              className="min-h-[40px] w-full sm:w-auto"
            >
              Republish Job
            </PrimaryButton>
          </div>
        }
      >
        {reopenTarget && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">
              Provide an updated future application deadline to republish{' '}
              <strong className="text-slate-900">{reopenTarget.title}</strong> to Active Jobs. All{' '}
              <strong className="font-mono text-slate-900">{reopenTarget.applicationsCount}</strong>{' '}
              existing student applications will be preserved.
            </p>

            <div>
              <label
                htmlFor="reopen-deadline-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                New Application Deadline <span className="text-rose-600">*</span>
              </label>
              <input
                id="reopen-deadline-input"
                type="date"
                value={newDeadline}
                onChange={(e) => {
                  setNewDeadline(e.target.value);
                  setReopenError(undefined);
                }}
                aria-invalid={Boolean(reopenError)}
                className={`w-full min-h-[40px] rounded-xl border bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  reopenError
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-[#2563EB] focus:ring-[#2563EB]/20'
                }`}
              />
              {reopenError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {reopenError}
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-500">
                Previous deadline: {formatIsoDateDisplay(reopenTarget.applicationDeadline)}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Historical Applications Modal */}
      <Modal
        isOpen={Boolean(applicationsJob)}
        onClose={() => setApplicationsJobId(null)}
        title={
          applicationsJob
            ? `Historical Applications — ${applicationsJob.title}`
            : 'Historical Applications'
        }
        subtitle={
          applicationsJob
            ? `${companyById.get(applicationsJob.companyId)?.name ?? 'Company'} · Expired ${formatIsoDateDisplay(applicationsJob.applicationDeadline)}`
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
          </div>
        }
      >
        {applicationsJob && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-center justify-between">
              <div>
                <p className="text-slate-500">Preserved Student Applications</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
                  {applicationsJob.applicationsCount}
                </p>
              </div>
              <JobStatusBadge status="Expired" />
            </div>
            <p className="text-slate-600 leading-relaxed">
              {applicationsJob.expiryReason ||
                'This opportunity expired automatically after its application deadline. All student applications remain archived for placement cell reporting and audits.'}
            </p>
          </div>
        )}
      </Modal>

      {/* Archive Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleConfirmArchive}
        title="Archive Expired Job?"
        description={`Archiving "${archiveTarget?.title}" removes it from the Expired Jobs list while preserving all ${archiveTarget?.applicationsCount ?? 0} historical student applications for placement reporting.`}
        confirmLabel="Archive Job"
        tone="warning"
      />
    </AdminLayout>
  );
}
