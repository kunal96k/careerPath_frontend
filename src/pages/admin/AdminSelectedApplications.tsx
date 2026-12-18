import React, { useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  Eye,
  FileText,
  Gift,
  History,
  Info,
  MessageSquarePlus,
  User,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ApplicationStatusBadge } from '../../components/admin/applications/ApplicationSharedComponents';
import { InterviewRoundsTableBadge } from '../../components/admin/applications/ApplicationInterviewRoundsSection';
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
  computeStageCohortStats,
  filterAndSortApplications,
  getTodayIsoDate,
  type ApplicationsFilterCriteria,
} from '../../utils/adminApplicationsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminSelectedApplications() {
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
    openOffer,
    openReject,
    openRemark,
    openInterviewShortcut,
    modals,
  } = useApplicationWorkspace();

  const [filters, setFilters] = useState<ApplicationsFilterCriteria>(
    createDefaultApplicationFilters
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const stats = useMemo(
    () => computeStageCohortStats(applications, 'Selected'),
    [applications]
  );

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-selected',
        label: 'Total Selected',
        value: stats.total,
        caption: 'Cleared final interviews, pending offer',
        icon: Award,
        tone: 'indigo',
      },
      {
        id: 'selected-companies',
        label: 'Companies',
        value: stats.companiesCount,
        caption: 'Partners finalizing compensation',
        icon: Building2,
        tone: 'blue',
      },
      {
        id: 'selected-jobs',
        label: 'Jobs with Selected Students',
        value: stats.jobsCount,
        caption: 'Roles ready for offer issuance',
        icon: Briefcase,
        tone: 'emerald',
      },
    ],
    [stats]
  );

  const selectedOnly = useMemo(
    () => applications.filter((a) => a.status === 'Selected'),
    [applications]
  );

  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const filteredApplications = useMemo(
    () =>
      filterAndSortApplications(
        selectedOnly,
        lookups,
        { ...filters, status: 'Selected' },
        todayIso
      ),
    [selectedOnly, lookups, filters, todayIso]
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
    <AdminLayout pageTitle="Selected Applications">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Selected Applications"
          description="Manage students who have been selected after final interviews and issue formal employment offers once CTC terms are confirmed."
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <ApplicationsStatGrid
          items={statItems}
          columns={3}
          ariaLabel="Selected applications summary statistics"
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-violet-200/80 bg-violet-50/70 px-4 py-3 text-xs text-violet-900">
          <Info className="h-4 w-4 text-violet-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Selected ≠ Offered:</strong> Candidates in this queue have cleared final company
            selection rounds but have not yet been issued a formal offer letter. Use{' '}
            <strong>Mark Offered</strong> once designation, CTC, and response deadline are ready.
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
          searchPlaceholder="Search selected candidates by student name, ID, job, or company..."
          ariaLabel="Filter selected applications"
        />

        <section
          aria-label="Selected candidates list"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Selected Candidates{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredApplications.length} awaiting offer issuance)
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Issuing an offer records compensation metadata and moves the application to Offered.
            </p>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 mb-3">
                <Award className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No selected applications awaiting offers
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Advance interview-cleared candidates from the Shortlisted queue to appear here.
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
                        Selection Date
                      </th>
                      <th scope="col" className="px-1.5 py-3">
                        Course / Batch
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
                              <span className="font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                                {student?.fullName ?? 'Unknown'}
                              </span>
                            </button>
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {student?.studentId ?? '—'}
                          </td>
                          <td className="px-1.5 py-3 max-w-[146px]">
                            <p className="font-medium text-slate-900 truncate">
                              {job?.title ?? 'Role'}
                            </p>
                            <p className="text-[10.5px] font-mono text-slate-400">
                              {app.applicationCode}
                            </p>
                          </td>
                          <td className="px-1.5 py-3 text-slate-700 max-w-[110px] truncate">
                            {company?.name ?? 'Company'}
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] font-medium text-violet-700 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.selectedDate ?? app.lastUpdated)}
                          </td>
                          <td className="px-1.5 py-3 max-w-[108px]">
                            <p className="text-slate-800 truncate">{student?.course ?? '—'}</p>
                            <p className="text-[10.5px] text-slate-500 truncate">
                              {student?.batch ?? '—'}
                            </p>
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <div className="flex flex-col items-start">
                              <ApplicationStatusBadge status={app.status} />
                              <InterviewRoundsTableBadge rounds={app.interviewRounds} />
                            </div>
                          </td>
                          <td className="py-3 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Mark ${student?.fullName ?? app.applicationCode} as Offered`}
                                title="Mark as Offered"
                                onClick={() => openOffer(app)}
                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                              >
                                <Gift className="h-3 w-3" aria-hidden="true" />
                                <span>Offer</span>
                              </button>
                              <button
                                type="button"
                                aria-label={`Schedule additional interview round for ${student?.fullName ?? app.applicationCode}`}
                                title="Schedule Interview Shortcut (Multi-Round)"
                                onClick={() => openInterviewShortcut(app)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-blue-200 bg-blue-50/70 text-[#2563EB] hover:bg-blue-100 cursor-pointer"
                              >
                                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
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
                                aria-label={`View resume for ${student?.fullName ?? app.applicationCode}`}
                                title="View Resume"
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
                            {student?.studentId} · {job?.title} ({company?.name})
                          </p>
                        </div>
                        <ApplicationStatusBadge status={app.status} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <span>
                          {student?.course} ({student?.batch})
                        </span>
                        <span className="font-mono text-[11px] text-violet-700">
                          Selected {formatIsoDateDisplay(app.selectedDate ?? app.lastUpdated)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openOffer(app)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 cursor-pointer"
                        >
                          <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mark as Offered</span>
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
                          onClick={() => openRemark(app)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remark</span>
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
