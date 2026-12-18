import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Building2,
  CalendarX,
  Eye,
  FileText,
  History,
  User,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ApplicationStatusBadge } from '../../components/admin/applications/ApplicationSharedComponents';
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
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import type { AdminManagedApplication } from '../../data/adminApplicationsMockData';
import {
  computeRejectedStats,
  filterAndSortApplications,
  getTodayIsoDate,
  type ApplicationsFilterCriteria,
} from '../../utils/adminApplicationsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminRejectedApplications() {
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
    modals,
  } = useApplicationWorkspace();

  const [filters, setFilters] = useState<ApplicationsFilterCriteria>(
    createDefaultApplicationFilters
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [reasonModalApp, setReasonModalApp] = useState<AdminManagedApplication | null>(null);

  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const stats = useMemo(
    () => computeRejectedStats(applications, todayIso),
    [applications, todayIso]
  );

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-rejected',
        label: 'Total Rejected',
        value: stats.totalRejected,
        caption: 'Preserved for audit & counseling',
        icon: XCircle,
        tone: 'rose',
      },
      {
        id: 'rejected-month',
        label: 'Rejected This Month',
        value: stats.rejectedThisMonth,
        caption: `Recorded in ${todayIso.slice(0, 7)}`,
        icon: CalendarX,
        tone: 'amber',
      },
      {
        id: 'rejected-companies',
        label: 'Companies',
        value: stats.companiesCount,
        caption: 'Partners with closed applications',
        icon: Building2,
        tone: 'slate',
      },
      {
        id: 'rejected-jobs',
        label: 'Jobs',
        value: stats.jobsCount,
        caption: 'Roles with recorded rejections',
        icon: Briefcase,
        tone: 'blue',
      },
    ],
    [stats]
  );

  const rejectedOnly = useMemo(
    () => applications.filter((a) => a.status === 'Rejected'),
    [applications]
  );

  const filteredApplications = useMemo(
    () =>
      filterAndSortApplications(
        rejectedOnly,
        lookups,
        { ...filters, status: 'Rejected' },
        todayIso
      ),
    [rejectedOnly, lookups, filters, todayIso]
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
    <AdminLayout pageTitle="Rejected Applications">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Rejected Applications"
          description="Audit archive of applications not moving forward, preserving rejection reasons, submitted resume snapshots, and status timelines."
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <ApplicationsStatGrid
          items={statItems}
          columns={4}
          ariaLabel="Rejected applications summary statistics"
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
          searchPlaceholder="Search rejected records by student name, ID, job, company, or reason..."
          ariaLabel="Filter rejected applications"
        />

        <section
          aria-label="Rejected applications archive"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Rejected Applications Archive{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredApplications.length} records)
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Historical records are preserved even when the linked job posting expires or closes.
            </p>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <XCircle className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No rejected applications match these filters
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Clear active filters to review archived rejection reasons and candidate feedback.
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
                        Applied
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Rejected
                      </th>
                      <th scope="col" className="px-1.5 py-3">
                        Rejection Reason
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
                          <td className="py-3 pl-3.5 pr-1.5 max-w-[144px]">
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
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.appliedDate)}
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-rose-700 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.rejectedDate ?? app.lastUpdated)}
                          </td>
                          <td className="px-1.5 py-3 max-w-[165px]">
                            <p className="font-semibold text-slate-800 truncate">
                              {app.rejectionCategory ?? 'Not Specified'}
                            </p>
                            <p className="text-[10.5px] text-slate-500 truncate">
                              {app.rejectionReason ?? 'No additional explanation recorded'}
                            </p>
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <ApplicationStatusBadge status={app.status} />
                          </td>
                          <td className="py-3 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`View rejection reason for ${student?.fullName ?? app.applicationCode}`}
                                title="View Rejection Reason"
                                onClick={() => setReasonModalApp(app)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 cursor-pointer"
                              >
                                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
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
                                aria-label={`View student profile for ${student?.fullName ?? app.applicationCode}`}
                                title="View Student Profile"
                                onClick={() => openProfileForApp(app)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <User className="h-3.5 w-3.5" aria-hidden="true" />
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
                                aria-label={`View history for ${student?.fullName ?? app.applicationCode}`}
                                title="View Application History"
                                onClick={() => openDetails(app, 'timeline')}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <History className="h-3.5 w-3.5" aria-hidden="true" />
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
                        <ApplicationStatusBadge status={app.status} />
                      </div>

                      <div className="rounded-xl border border-rose-200/70 bg-rose-50/60 px-3 py-2 text-xs text-rose-900">
                        <p className="font-semibold">
                          {app.rejectionCategory ?? 'Rejection Recorded'}
                        </p>
                        <p className="mt-0.5 text-rose-800 line-clamp-2">
                          {app.rejectionReason ?? 'No additional explanation provided.'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReasonModalApp(app)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                        >
                          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reason</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openDetails(app, 'overview')}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openResume(app)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Resume</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openDetails(app, 'timeline')}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <History className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>History</span>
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

      {/* Focused Rejection Reason Modal */}
      <Modal
        isOpen={Boolean(reasonModalApp)}
        onClose={() => setReasonModalApp(null)}
        title="Rejection Reason & Feedback"
        subtitle={
          reasonModalApp
            ? `${lookups.studentsById.get(reasonModalApp.studentRecordId)?.fullName ?? 'Student'} · ${reasonModalApp.applicationCode}`
            : undefined
        }
        maxWidthClass="max-w-md"
        footer={
          <div className="w-full flex items-center justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => setReasonModalApp(null)}
              className="min-h-[38px]"
            >
              Close
            </PrimaryButton>
            {reasonModalApp && (
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                onClick={() => {
                  const target = reasonModalApp;
                  setReasonModalApp(null);
                  openDetails(target, 'timeline');
                }}
                className="min-h-[38px]"
              >
                Open Full Timeline
              </PrimaryButton>
            )}
          </div>
        }
      >
        {reasonModalApp && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-rose-900">
              <p className="font-semibold">
                Category: {reasonModalApp.rejectionCategory ?? 'Not specified'}
              </p>
              <p className="mt-1 text-rose-800 leading-relaxed">
                {reasonModalApp.rejectionReason ?? 'No additional explanation recorded.'}
              </p>
            </div>
            <div className="flex items-center justify-between text-slate-500">
              <span>Rejected Date</span>
              <span className="font-mono font-semibold text-slate-800">
                {formatIsoDateDisplay(reasonModalApp.rejectedDate ?? reasonModalApp.lastUpdated)}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {modals}
    </AdminLayout>
  );
}
