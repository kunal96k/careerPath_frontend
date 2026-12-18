import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileText,
  ListChecks,
  MessageSquarePlus,
  Search,
  User,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  ApplicationFilterBar,
  ApplicationsStatGrid,
  createDefaultApplicationFilters,
  useApplicationWorkspace,
} from '../../components/admin/applications/ApplicationWorkspaceKit';
import {
  StudentAvatar,
  StudentsPageHeader,
  TablePagination,
  ToastBanner,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import {
  computeUnderReviewStats,
  filterAndSortApplications,
  getTodayIsoDate,
  type ApplicationsFilterCriteria,
} from '../../utils/adminApplicationsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminUnderReviewApplications() {
  const {
    applications,
    companies,
    jobs,
    courseOptions,
    batchOptions,
    lookups,
    toast,
    setToast,
    openDetails,
    openResume,
    openProfileForApp,
    openReject,
    openRemark,
    requestStatusChange,
    handleDownloadSubmittedResume,
    markReviewSubStatus,
    modals,
  } = useApplicationWorkspace();

  const [filters, setFilters] = useState<ApplicationsFilterCriteria>(
    createDefaultApplicationFilters
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const stats = useMemo(
    () => computeUnderReviewStats(applications, todayIso),
    [applications, todayIso]
  );

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-under-review',
        label: 'Total Under Review',
        value: stats.totalUnderReview,
        caption: 'Active coordinator evaluations',
        icon: Search,
        tone: 'amber',
      },
      {
        id: 'pending-review',
        label: 'Pending Review',
        value: stats.pendingReview,
        caption: 'Resume & eligibility check due',
        icon: Clock,
        tone: 'blue',
      },
      {
        id: 'recently-updated',
        label: 'Recently Updated',
        value: stats.recentlyUpdated,
        caption: 'Reviewed within last 3 days',
        icon: ClipboardCheck,
        tone: 'indigo',
      },
    ],
    [stats]
  );

  const underReviewOnly = useMemo(
    () => applications.filter((a) => a.status === 'Under Review'),
    [applications]
  );

  const filteredApplications = useMemo(
    () =>
      filterAndSortApplications(
        underReviewOnly,
        lookups,
        { ...filters, status: 'Under Review' },
        todayIso
      ),
    [underReviewOnly, lookups, filters, todayIso]
  );

  const pagination = useMemo(
    () => paginateItems(filteredApplications, currentPage, pageSize),
    [filteredApplications, currentPage, pageSize]
  );

  const updateFilter = <K extends keyof ApplicationsFilterCriteria>(
    key: K,
    value: ApplicationsFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  return (
    <AdminLayout pageTitle="Under Review">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Under Review"
          description="Evaluate candidate profiles and locked resume snapshots, record screening remarks, and shortlist qualified students."
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <ApplicationsStatGrid
          items={statItems}
          columns={3}
          ariaLabel="Under review summary statistics"
        />

        <ApplicationFilterBar
          filters={filters}
          onUpdate={updateFilter}
          onClear={() => {
            setFilters(createDefaultApplicationFilters());
            setCurrentPage(1);
          }}
          companies={companies}
          jobs={jobs}
          courseOptions={courseOptions}
          batchOptions={batchOptions}
          showEligibilityFilter
          searchPlaceholder="Search applications under review by student, ID, job, or company..."
          ariaLabel="Filter applications under review"
        />

        <section
          aria-label="Under review screening queue"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Screening Queue{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredApplications.length} under review)
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Click Review Status to toggle Pending Review / Reviewed during screening.
            </p>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-3">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No applications currently under review
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Move newly received submissions from the Applied queue to start screening.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                      <th scope="col" className="py-3 pl-3.5 pr-1.5">
                        Student
                      </th>
                      <th scope="col" className="px-1.5 py-3">
                        Job Title
                      </th>
                      <th scope="col" className="px-1.5 py-3">
                        Company
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Applied Date
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Submitted Resume
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Review Status
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Last Updated
                      </th>
                      <th scope="col" className="py-3 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {pagination.pageItems.map((app) => {
                      const student = lookups.studentsById.get(app.studentRecordId);
                      const job = lookups.jobsById.get(app.jobId);
                      const company = lookups.companiesById.get(app.companyId);
                      const isReviewed = app.reviewSubStatus === 'Reviewed';

                      return (
                        <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 pl-3.5 pr-1.5 max-w-[148px]">
                            <button
                              type="button"
                              onClick={() => openDetails(app, 'overview')}
                              className="flex items-center gap-2 text-left group cursor-pointer max-w-full"
                            >
                              <StudentAvatar
                                fullName={student?.fullName ?? 'Student'}
                                initials={student?.initials ?? 'ST'}
                                avatarTint={student?.avatarTint ?? 'bg-blue-50 text-[#2563EB]'}
                                avatarUrl={student?.avatarUrl}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                                  {student?.fullName ?? 'Unknown'}
                                </p>
                                <p className="text-[10.5px] font-mono text-slate-400">
                                  {student?.studentId}
                                </p>
                              </div>
                            </button>
                          </td>
                          <td className="px-1.5 py-3 max-w-[146px]">
                            <p className="font-medium text-slate-900 truncate">
                              {job?.title ?? 'Role'}
                            </p>
                            <p className="text-[10.5px] font-mono text-slate-400">
                              {app.applicationCode}
                            </p>
                          </td>
                          <td className="px-1.5 py-3 text-slate-700 max-w-[115px] truncate">
                            {company?.name ?? 'Company'}
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.appliedDate)}
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openResume(app)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                            >
                              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>v{app.submittedResume.version} PDF</span>
                            </button>
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                const next = isReviewed ? 'Pending Review' : 'Reviewed';
                                markReviewSubStatus(app.id, next);
                                setToast({
                                  type: 'info',
                                  message: `Marked ${student?.fullName ?? app.applicationCode} as "${next}".`,
                                });
                              }}
                              title="Toggle screening status"
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border cursor-pointer ${
                                isReviewed
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                                  : 'bg-amber-50 text-amber-800 border-amber-200/80'
                              }`}
                            >
                              {isReviewed ? (
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <Clock className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>{app.reviewSubStatus}</span>
                            </button>
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.lastUpdated)}
                          </td>
                          <td className="py-3 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Shortlist ${student?.fullName ?? app.applicationCode}`}
                                title="Mark as Shortlisted"
                                onClick={() => requestStatusChange(app, 'Shortlisted')}
                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                              >
                                <ListChecks className="h-3 w-3" aria-hidden="true" />
                                <span>Shortlist</span>
                              </button>
                              <button
                                type="button"
                                aria-label={`View application details for ${student?.fullName ?? app.applicationCode}`}
                                title="View Application"
                                onClick={() => openDetails(app, 'overview')}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Download resume for ${student?.fullName ?? app.applicationCode}`}
                                title="Download Submitted Resume"
                                onClick={() => handleDownloadSubmittedResume(app)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Add remark for ${student?.fullName ?? app.applicationCode}`}
                                title="Add Internal Remark"
                                onClick={() => openRemark(app)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Reject ${student?.fullName ?? app.applicationCode}`}
                                title="Mark as Rejected"
                                onClick={() => openReject(app)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 cursor-pointer"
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
                {pagination.pageItems.map((app) => {
                  const student = lookups.studentsById.get(app.studentRecordId);
                  const job = lookups.jobsById.get(app.jobId);
                  const company = lookups.companiesById.get(app.companyId);

                  return (
                    <article key={app.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openDetails(app, 'overview')}
                            className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#2563EB] cursor-pointer"
                          >
                            {student?.fullName ?? 'Student'}
                          </button>
                          <p className="text-xs text-slate-500 truncate">
                            {job?.title} · {company?.name}
                          </p>
                        </div>
                        <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 whitespace-nowrap">
                          {app.reviewSubStatus}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => requestStatusChange(app, 'Shortlisted')}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 cursor-pointer"
                        >
                          <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Shortlist</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openProfileForApp(app)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <User className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadSubmittedResume(app)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Resume</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openReject(app)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reject</span>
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

      {modals}
    </AdminLayout>
  );
}
