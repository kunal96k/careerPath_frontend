import React, { useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  Eye,
  FileText,
  History,
  ListChecks,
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

export function AdminShortlistedApplications() {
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
    openInterviewShortcut,
    requestStatusChange,
    modals,
  } = useApplicationWorkspace();

  const [filters, setFilters] = useState<ApplicationsFilterCriteria>(
    createDefaultApplicationFilters
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const stats = useMemo(
    () => computeStageCohortStats(applications, 'Shortlisted'),
    [applications]
  );

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-shortlisted',
        label: 'Total Shortlisted',
        value: stats.total,
        caption: 'Candidates cleared screening',
        icon: ListChecks,
        tone: 'indigo',
      },
      {
        id: 'shortlisted-companies',
        label: 'Companies',
        value: stats.companiesCount,
        caption: 'Hiring partners interviewing',
        icon: Building2,
        tone: 'blue',
      },
      {
        id: 'shortlisted-jobs',
        label: 'Jobs with Shortlisted Students',
        value: stats.jobsCount,
        caption: 'Active roles in interview stage',
        icon: Briefcase,
        tone: 'emerald',
      },
    ],
    [stats]
  );

  const shortlistedOnly = useMemo(
    () => applications.filter((a) => a.status === 'Shortlisted'),
    [applications]
  );

  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const filteredApplications = useMemo(
    () =>
      filterAndSortApplications(
        shortlistedOnly,
        lookups,
        { ...filters, status: 'Shortlisted' },
        todayIso
      ),
    [shortlistedOnly, lookups, filters, todayIso]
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
    <AdminLayout pageTitle="Shortlisted Applications">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Shortlisted Applications"
          description="Track candidates who cleared initial screening, coordinate interview slots, and advance finalized candidates to Selected."
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <ApplicationsStatGrid
          items={statItems}
          columns={3}
          ariaLabel="Shortlisted applications summary statistics"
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
          searchPlaceholder="Search shortlisted candidates by student name, ID, job, or company..."
          ariaLabel="Filter shortlisted applications"
        />

        <section
          aria-label="Shortlisted candidates list"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Shortlisted Cohort{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredApplications.length} candidates)
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Use the Calendar shortcut to log proposed interview slots before advancing to Selected.
            </p>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-3">
                <ListChecks className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No shortlisted applications found
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Shortlist qualified candidates from the Under Review queue to manage interview
                progression here.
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
                        Shortlisted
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
                          <td className="px-1.5 py-3 max-w-[140px]">
                            <p className="font-medium text-slate-900 truncate">
                              {job?.title ?? 'Role'}
                            </p>
                            <p className="text-[10.5px] font-mono text-slate-400">
                              {app.applicationCode}
                            </p>
                          </td>
                          <td className="px-1.5 py-3 text-slate-700 max-w-[108px] truncate">
                            {company?.name ?? 'Company'}
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.appliedDate)}
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] font-medium text-indigo-700 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.shortlistedDate ?? app.lastUpdated)}
                          </td>
                          <td className="px-1.5 py-3 max-w-[106px]">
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
                                aria-label={`Move ${student?.fullName ?? app.applicationCode} to Selected`}
                                title="Move to Selected"
                                onClick={() => requestStatusChange(app, 'Selected')}
                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2 text-[11px] font-semibold text-violet-700 hover:bg-violet-100 cursor-pointer"
                              >
                                <Award className="h-3 w-3" aria-hidden="true" />
                                <span>Select</span>
                              </button>
                              <button
                                type="button"
                                aria-label={`Schedule interview for ${student?.fullName ?? app.applicationCode}`}
                                title="Schedule Interview Shortcut"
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
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`View submitted resume for ${student?.fullName ?? app.applicationCode}`}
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
                                title="Move to Rejected"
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
                        <ApplicationStatusBadge status={app.status} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <span>
                          {student?.course} ({student?.batch})
                        </span>
                        <span className="font-mono text-[11px] text-indigo-700">
                          Shortlisted {formatIsoDateDisplay(app.shortlistedDate ?? app.lastUpdated)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => requestStatusChange(app, 'Selected')}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 cursor-pointer"
                        >
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Move to Selected</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openInterviewShortcut(app)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer"
                        >
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Interview</span>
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
