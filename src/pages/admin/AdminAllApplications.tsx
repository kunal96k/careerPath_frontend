import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  ClipboardList,
  Clock,
  Download,
  Eye,
  FileText,
  Gift,
  History,
  ListChecks,
  MessageSquarePlus,
  RefreshCw,
  Search,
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
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  downloadTextFile,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { TableActionMenu } from '../../components/common/TableActionMenu';
import { useServerPagedList } from '../../hooks/useServerPagedList';
import { adminApplicationsApi } from '../../utils/adminApplicationsApi';
import {
  computeAllApplicationsStats,
  exportApplicationsToCsv,
  filterAndSortApplications,
  getTodayIsoDate,
  type ApplicationsFilterCriteria,
} from '../../utils/adminApplicationsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminAllApplications() {
  const {
    applications,
    isLoading,
    error,
    refreshApplications,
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
    openOffer,
    openRemark,
    openInterviewShortcut,
    requestStatusChange,
    handleDownloadSubmittedResume,
    modals,
  } = useApplicationWorkspace();

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const defaultFilters = useMemo(
    () =>
      createDefaultApplicationFilters({
        useCurrentMonthDates: true,
        referenceDate: todayIso,
      }),
    [todayIso]
  );
  const [filters, setFilters] = useState<ApplicationsFilterCriteria>(defaultFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const serverPaged = useServerPagedList({
    mode: 'admin',
    page: currentPage,
    pageSize,
    deps: [
      filters.search,
      filters.status,
      filters.course,
      filters.batch,
      filters.dateFrom,
      filters.dateTo,
      applications.length,
    ],
    fetcher: (token, zeroBasedPage, size) =>
      adminApplicationsApi.listApplicationsPaged(token, {
        search: filters.search,
        status: filters.status,
        course: filters.course,
        batch: filters.batch,
        fromDate: filters.dateFrom,
        toDate: filters.dateTo,
        page: zeroBasedPage,
        size,
      }),
  });

  const stats = useMemo(() => computeAllApplicationsStats(applications), [applications]);

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-apps',
        label: 'Total Applications',
        value: stats.total,
        caption: 'All recruitment stages',
        icon: ClipboardList,
        tone: 'blue',
      },
      {
        id: 'applied',
        label: 'Applied',
        value: stats.applied,
        caption: 'Awaiting initial review',
        icon: Clock,
        tone: 'slate',
      },
      {
        id: 'under-review',
        label: 'Under Review',
        value: stats.underReview,
        caption: 'Active screening queue',
        icon: Search,
        tone: 'amber',
      },
      {
        id: 'shortlisted',
        label: 'Shortlisted',
        value: stats.shortlisted,
        caption: 'Ready for interviews',
        icon: ListChecks,
        tone: 'indigo',
      },
      {
        id: 'selected',
        label: 'Selected',
        value: stats.selected,
        caption: 'Cleared final rounds',
        icon: Award,
        tone: 'blue',
      },
      {
        id: 'offered',
        label: 'Offered',
        value: stats.offered,
        caption: 'Offers issued to students',
        icon: Gift,
        tone: 'emerald',
      },
    ],
    [stats]
  );

  const hasExtraClientFilters =
    filters.companyId !== 'All' ||
    filters.jobId !== 'All' ||
    filters.eligibility !== 'All' ||
    Boolean(filters.offerResponse && filters.offerResponse !== 'All') ||
    filters.dateRange !== 'All';

  const filteredApplications = useMemo(
    () =>
      hasExtraClientFilters
        ? filterAndSortApplications(applications, lookups, filters, todayIso)
        : filterAndSortApplications(serverPaged.items, lookups, {
            ...filters,
            search: '',
            status: 'All',
            course: 'All',
            batch: 'All',
            dateRange: 'All',
            dateFrom: undefined,
            dateTo: undefined,
          }, todayIso),
    [hasExtraClientFilters, applications, serverPaged.items, lookups, filters, todayIso]
  );

  const pagination = useMemo(
    () =>
      hasExtraClientFilters
        ? paginateItems(filteredApplications, currentPage, pageSize)
        : {
            pageItems: filteredApplications,
            currentPage: Math.min(Math.max(1, currentPage), serverPaged.totalPages),
            totalPages: serverPaged.totalPages,
            totalItems: serverPaged.totalItems,
            startIndex: serverPaged.startIndex,
            endIndex: serverPaged.endIndex,
          },
    [hasExtraClientFilters, filteredApplications, currentPage, pageSize, serverPaged]
  );

  const updateFilter = <K extends keyof ApplicationsFilterCriteria>(
    key: K,
    value: ApplicationsFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const csv = exportApplicationsToCsv(filteredApplications, lookups);
    downloadTextFile(
      `careerpath-applications-${todayIso}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    setToast({
      type: 'success',
      message: `Exported ${filteredApplications.length} application records to CSV.`,
    });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      serverPaged.reload();
      await refreshApplications();
      setToast({
        type: 'info',
        message: 'Application pipeline synchronized with latest student submissions.',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <AdminLayout pageTitle="All Applications">
      <div className="space-y-5">
        <StudentsPageHeader
          title="All Applications"
          description="Centralized overview of every student job application across all companies, courses, and hiring stages."
          actions={
            <>
              <button
                type="button"
                onClick={() => void handleRefresh()}
                disabled={isRefreshing || isLoading}
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-slate-500 ${isRefreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh Data</span>
              </button>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={handleExportCsv}
                className="min-h-[40px] px-4 text-xs"
              >
                Export Applications
              </PrimaryButton>
            </>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <ApplicationsStatGrid
          items={statItems}
          columns={6}
          ariaLabel="All applications summary statistics"
        />

        <ApplicationFilterBar
          filters={filters}
          onUpdate={updateFilter}
          onClear={() => {
            setFilters(defaultFilters);
            setCurrentPage(1);
          }}
          companies={companies}
          jobs={jobs}
          courseOptions={courseOptions}
          batchOptions={batchOptions}
          defaultFilters={defaultFilters}
          showStatusFilter
          useCustomDateRange
          ariaLabel="Filter all applications"
        />

        <section
          aria-label="Applications directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Application Records{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({pagination.totalItems} results)
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Every status transition is audit-logged and synced to student timelines.
            </p>
          </div>

          {error ? (
            <TableErrorState
              title="Unable to load applications"
              description={error}
              onRetry={() => void handleRefresh()}
            />
          ) : isRefreshing || (isLoading && applications.length === 0) ? (
            <TableLoadingSkeleton rows={6} />
          ) : filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <ClipboardList className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No matching applications found
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Adjust your search keywords or clear active filters to inspect all student
                applications.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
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
                      <th scope="col" className="px-1.5 py-3">
                        Course / Batch
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Applied
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Status
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Updated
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
                      const menuOpen = openMenuId === app.id;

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
                                <span className="font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                                  {student?.fullName ?? 'Unknown'}
                                </span>
                              </button>
                            </td>
                            <td className="px-1.5 py-3 font-mono text-[11px] font-medium text-slate-600 whitespace-nowrap">
                              {student?.studentId ?? app.studentRecordId}
                            </td>
                            <td className="px-1.5 py-3 max-w-[148px]">
                              <button
                                type="button"
                                onClick={() => openDetails(app, 'submission')}
                                className="text-left max-w-full block cursor-pointer"
                              >
                                <p className="font-medium text-slate-900 hover:text-[#2563EB] truncate">
                                  {job?.title ?? 'Unknown Role'}
                                </p>
                                <p className="text-[10.5px] font-mono text-slate-400">
                                  {app.applicationCode}
                                </p>
                              </button>
                            </td>
                            <td className="px-1.5 py-3 text-slate-700 max-w-[116px] truncate">
                              {company?.name ?? 'Unknown'}
                            </td>
                            <td className="px-1.5 py-3 max-w-[116px]">
                              <p className="text-slate-800 truncate">{student?.course ?? '—'}</p>
                              <p className="text-[10.5px] text-slate-500 truncate">
                                {student?.batch ?? '—'}
                              </p>
                            </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.appliedDate)}
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <div className="flex flex-col items-start">
                              <ApplicationStatusBadge status={app.status} />
                              <InterviewRoundsTableBadge rounds={app.interviewRounds} />
                            </div>
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.lastUpdated)}
                          </td>
                          <td className="py-3 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                            <div className="relative inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`View application ${app.applicationCode}`}
                                title="View Application Details"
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
                              <TableActionMenu
                                isOpen={menuOpen}
                                onToggle={() => setOpenMenuId(menuOpen ? null : app.id)}
                                onClose={() => setOpenMenuId(null)}
                                triggerAriaLabel={`More actions for ${student?.fullName ?? app.applicationCode}`}
                                menuClassName="w-52 text-left"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openDetails(app, 'overview');
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                                  <span>View Application</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openProfileForApp(app);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <User className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                                  <span>View Student Profile</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openResume(app);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <FileText className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                                  <span>View Resume</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    handleDownloadSubmittedResume(app);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                                  <span>Download Submitted Resume</span>
                                </button>

                                <div className="my-1 border-t border-slate-100" />

                                {app.status === 'Applied' && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      requestStatusChange(app, 'Under Review');
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 cursor-pointer"
                                  >
                                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Move to Under Review</span>
                                  </button>
                                )}
                                {app.status === 'Under Review' && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      requestStatusChange(app, 'Shortlisted');
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                                  >
                                    <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Mark as Shortlisted</span>
                                  </button>
                                )}
                                {(app.status === 'Under Review' ||
                                  app.status === 'Shortlisted' ||
                                  app.status === 'Selected') && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      openInterviewShortcut(app);
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                                  >
                                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>
                                      {(app.interviewRounds?.length ?? 0) > 0
                                        ? 'Schedule Next Round'
                                        : 'Schedule Interview Shortcut'}
                                    </span>
                                  </button>
                                )}
                                {app.status === 'Shortlisted' && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      requestStatusChange(app, 'Selected');
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-50 cursor-pointer"
                                  >
                                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Mark as Selected</span>
                                  </button>
                                )}
                                {app.status === 'Selected' && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      openOffer(app);
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                  >
                                    <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Mark as Offered</span>
                                  </button>
                                )}
                                {(app.status === 'Applied' ||
                                  app.status === 'Under Review' ||
                                  app.status === 'Shortlisted' ||
                                  app.status === 'Selected') && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      openReject(app);
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                                  >
                                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Reject Application</span>
                                  </button>
                                )}

                                <div className="my-1 border-t border-slate-100" />

                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openRemark(app);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <MessageSquarePlus
                                    className="h-3.5 w-3.5 text-slate-500"
                                    aria-hidden="true"
                                  />
                                  <span>Add Internal Remark</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openDetails(app, 'timeline');
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <History className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                                  <span>View Application History</span>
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

              {/* Mobile Cards */}
              <div className="lg:hidden divide-y divide-slate-100">
                {pagination.pageItems.map((app) => {
                  const student = lookups.studentsById.get(app.studentRecordId);
                  const job = lookups.jobsById.get(app.jobId);
                  const company = lookups.companiesById.get(app.companyId);

                  return (
                    <article key={app.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <StudentAvatar
                            fullName={student?.fullName ?? 'Student'}
                            initials={student?.initials ?? 'ST'}
                            avatarTint={student?.avatarTint ?? 'bg-blue-50 text-[#2563EB]'}
                            avatarUrl={student?.avatarUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => openDetails(app, 'overview')}
                              className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#2563EB] cursor-pointer"
                            >
                              {student?.fullName ?? 'Unknown Student'}
                            </button>
                            <p className="text-xs text-slate-500 truncate">
                              {student?.studentId} · {student?.course} ({student?.batch})
                            </p>
                          </div>
                        </div>
                        <ApplicationStatusBadge status={app.status} />
                      </div>

                      <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2 text-xs space-y-0.5">
                        <p className="font-semibold text-slate-900 truncate">
                          {job?.title ?? 'Job Role'}
                        </p>
                        <p className="text-slate-600 truncate">
                          {company?.name ?? 'Company'} · Applied{' '}
                          <span className="font-mono">{formatIsoDateDisplay(app.appliedDate)}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDetails(app, 'overview')}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View Application</span>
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

      {modals}
    </AdminLayout>
  );
}
