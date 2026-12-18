import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Info,
  MessageSquarePlus,
  Sparkles,
  User,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  ApplicationStatusBadge,
  EligibilityBadge,
} from '../../components/admin/applications/ApplicationSharedComponents';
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
  computeAppliedStats,
  filterAndSortApplications,
  getTodayIsoDate,
  type ApplicationsFilterCriteria,
} from '../../utils/adminApplicationsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminAppliedApplications() {
  const {
    applications,
    companies,
    jobs,
    lookups,
    courseOptions,
    batchOptions,
    toast,
    setToast,
    openDetails,
    openResume,
    openProfileForApp,
    openReject,
    openRemark,
    requestStatusChange,
    modals,
  } = useApplicationWorkspace();

  const [filters, setFilters] = useState<ApplicationsFilterCriteria>(
    createDefaultApplicationFilters
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const stats = useMemo(
    () => computeAppliedStats(applications, todayIso),
    [applications, todayIso]
  );

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-applied',
        label: 'Total Applied Applications',
        value: stats.totalApplied,
        caption: 'Fresh submissions awaiting screening',
        icon: Clock,
        tone: 'blue',
      },
      {
        id: 'received-today',
        label: 'Applications Received Today',
        value: stats.receivedToday,
        caption: `Submitted on ${formatIsoDateDisplay(todayIso)}`,
        icon: Sparkles,
        tone: 'emerald',
      },
      {
        id: 'received-week',
        label: 'Applications Received This Week',
        value: stats.receivedThisWeek,
        caption: 'Submitted in last 7 days',
        icon: CalendarClock,
        tone: 'indigo',
      },
    ],
    [stats]
  );

  const appliedOnly = useMemo(
    () => applications.filter((a) => a.status === 'Applied'),
    [applications]
  );

  const filteredApplications = useMemo(
    () =>
      filterAndSortApplications(
        appliedOnly,
        lookups,
        { ...filters, status: 'Applied' },
        todayIso
      ),
    [appliedOnly, lookups, filters, todayIso]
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
    <AdminLayout pageTitle="Applied Applications">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Applied Applications"
          description="Review newly submitted student applications, check eligibility indicators, and move candidates into active screening."
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <ApplicationsStatGrid
          items={statItems}
          columns={3}
          ariaLabel="Applied applications summary statistics"
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
          <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Fair Screening Rule:</strong> Students with missing optional profile details are
            flagged as <strong>Needs Verification</strong> rather than auto-rejected. Always review
            the submitted resume snapshot before rejecting or moving to Under Review.
          </p>
        </div>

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
          searchPlaceholder="Search newly applied candidates by name, ID, job, or company..."
          ariaLabel="Filter applied applications"
        />

        <section
          aria-label="Applied applications queue"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Incoming Applications{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredApplications.length} pending intake)
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Move eligible candidates to Under Review to begin coordinator screening.
            </p>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-3">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No new applications waiting in Applied
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                All matching newly submitted applications have already been moved to screening or
                later stages.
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
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Student ID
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
                      <th scope="col" className="px-1.5 py-3">
                        Course / Batch
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Eligibility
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
                    {pagination.pageItems.map((app) => {
                      const student = lookups.studentsById.get(app.studentRecordId);
                      const job = lookups.jobsById.get(app.jobId);
                      const company = lookups.companiesById.get(app.companyId);

                      return (
                        <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 pl-3.5 pr-1.5 max-w-[140px]">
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
                              <span className="font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                                {student?.fullName ?? 'Unknown'}
                              </span>
                            </button>
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {student?.studentId ?? '—'}
                          </td>
                          <td className="px-1.5 py-3 max-w-[136px]">
                            <p className="font-medium text-slate-900 truncate">
                              {job?.title ?? 'Role'}
                            </p>
                            <p className="text-[10.5px] font-mono text-slate-400">
                              {app.applicationCode}
                            </p>
                          </td>
                          <td className="px-1.5 py-3 text-slate-700 max-w-[106px] truncate">
                            {company?.name ?? 'Company'}
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.appliedDate)}
                          </td>
                          <td className="px-1.5 py-3 max-w-[106px]">
                            <p className="text-slate-800 truncate">{student?.course ?? '—'}</p>
                            <p className="text-[10.5px] text-slate-500 truncate">
                              {student?.batch ?? '—'}
                            </p>
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <EligibilityBadge status={app.eligibilityStatus} />
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <ApplicationStatusBadge status={app.status} />
                          </td>
                          <td className="py-3 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Mark ${student?.fullName ?? app.applicationCode} as Under Review`}
                                title="Mark as Under Review"
                                onClick={() => requestStatusChange(app, 'Under Review')}
                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                              >
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                <span>Review</span>
                              </button>
                              <button
                                type="button"
                                aria-label={`View application for ${student?.fullName ?? app.applicationCode}`}
                                title="View Application"
                                onClick={() => openDetails(app, 'overview')}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`View submitted resume for ${student?.fullName ?? app.applicationCode}`}
                                title="View Submitted Resume"
                                onClick={() => openResume(app)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Add internal remark for ${student?.fullName ?? app.applicationCode}`}
                                title="Add Internal Remark"
                                onClick={() => openRemark(app)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Reject ${student?.fullName ?? app.applicationCode}`}
                                title="Reject Application"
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
                            {student?.studentId} · {job?.title} ({company?.name})
                          </p>
                        </div>
                        <EligibilityBadge status={app.eligibilityStatus} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <span>
                          {student?.course} · {student?.batch}
                        </span>
                        <span className="font-mono text-[11px]">
                          Applied {formatIsoDateDisplay(app.appliedDate)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => requestStatusChange(app, 'Under Review')}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                        >
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mark Under Review</span>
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
                          onClick={() => openResume(app)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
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
