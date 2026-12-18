import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useServerPagedList } from '../../hooks/useServerPagedList';
import { adminInterviewsApi } from '../../utils/adminInterviewsApi';
import {
  Briefcase,
  Calendar,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Edit3,
  Eye,
  RefreshCw,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { CompanyLogoAvatar } from '../../components/admin/companies/CompanySharedComponents';
import {
  InterviewModeBadge,
  InterviewResultBadge,
  InterviewStatusBadge,
  InterviewsStatGrid,
} from '../../components/admin/interviews/InterviewSharedComponents';
import {
  InterviewFilterBar,
  createDefaultInterviewFilters,
  useInterviewWorkspace,
} from '../../components/admin/interviews/InterviewWorkspaceKit';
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
import {
  computeAllInterviewsStats,
  exportInterviewsToCsv,
  filterAndSortInterviews,
  type InterviewsFilterCriteria,
} from '../../utils/adminInterviewsHelpers';
import { getTodayIstIso } from '../../utils/interviewRoundHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminAllInterviews() {
  const navigate = useNavigate();
  const {
    interviews,
    isLoading,
    error,
    refreshInterviews,
    companies,
    jobs,
    lookups,
    toast,
    setToast,
    openDetails,
    openEditSchedule,
    openReschedule,
    openCancel,
    openFeedback,
    requestMarkCompleted,
    openStudentProfileForInterview,
    openApplicationForInterview,
    modals,
  } = useInterviewWorkspace();

  const todayIso = useMemo(() => getTodayIstIso(), []);
  const [filters, setFilters] = useState<InterviewsFilterCriteria>(() =>
    createDefaultInterviewFilters('newest')
  );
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
      filters.mode,
      interviews.length,
    ],
    fetcher: (token, zeroBasedPage, size) =>
      adminInterviewsApi.listInterviewsPaged(token, {
        search: filters.search,
        status: filters.status,
        mode: filters.mode,
        page: zeroBasedPage,
        size,
      }),
  });

  const stats = useMemo(() => computeAllInterviewsStats(interviews, todayIso), [interviews, todayIso]);

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-interviews',
        label: 'Total Interviews',
        value: stats.totalInterviews,
        caption: 'Across all rounds & drives',
        icon: Calendar,
        tone: 'blue',
      },
      {
        id: 'upcoming-interviews',
        label: 'Upcoming Interviews',
        value: stats.upcomingInterviews,
        caption: 'Scheduled & rescheduled',
        icon: CalendarClock,
        tone: 'indigo',
      },
      {
        id: 'completed-interviews',
        label: 'Completed Interviews',
        value: stats.completedInterviews,
        caption: 'Finished evaluation rounds',
        icon: CalendarCheck,
        tone: 'emerald',
      },
      {
        id: 'interviews-today',
        label: 'Interviews Today',
        value: stats.interviewsToday,
        caption: `Active slots on ${formatIsoDateDisplay(todayIso)}`,
        icon: Clock,
        tone: 'amber',
      },
      {
        id: 'students-interviewed',
        label: 'Students Interviewed',
        value: stats.studentsInterviewed,
        caption: 'Unique candidates evaluated',
        icon: Users,
        tone: 'slate',
      },
      {
        id: 'pending-feedback',
        label: 'Pending Feedback',
        value: stats.pendingFeedback,
        caption: 'Completed, rubric awaited',
        icon: ClipboardCheck,
        tone: 'rose',
      },
    ],
    [stats, todayIso]
  );

  const hasExtraClientFilters =
    filters.companyId !== 'All' ||
    filters.jobId !== 'All' ||
    filters.round !== 'All' ||
    filters.dateRange !== 'All' ||
    filters.result !== 'All' ||
    Boolean(filters.feedbackStatus && filters.feedbackStatus !== 'All') ||
    Boolean(filters.interviewer?.trim());

  const filteredInterviews = useMemo(
    () =>
      hasExtraClientFilters
        ? filterAndSortInterviews(interviews, lookups, filters, todayIso)
        : filterAndSortInterviews(serverPaged.items, lookups, {
            ...filters,
            search: '',
            status: 'All',
            mode: 'All',
          }, todayIso),
    [hasExtraClientFilters, interviews, serverPaged.items, lookups, filters, todayIso]
  );

  const pagination = useMemo(
    () =>
      hasExtraClientFilters
        ? paginateItems(filteredInterviews, currentPage, pageSize)
        : {
            pageItems: filteredInterviews,
            currentPage: Math.min(Math.max(1, currentPage), serverPaged.totalPages),
            totalPages: serverPaged.totalPages,
            totalItems: serverPaged.totalItems,
            startIndex: serverPaged.startIndex,
            endIndex: serverPaged.endIndex,
          },
    [hasExtraClientFilters, filteredInterviews, currentPage, pageSize, serverPaged]
  );

  const updateFilter = <K extends keyof InterviewsFilterCriteria>(
    key: K,
    value: InterviewsFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const csv = exportInterviewsToCsv(filteredInterviews, lookups);
    downloadTextFile(
      `careerpath-interviews-${todayIso}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    setToast({
      type: 'success',
      message: `Exported ${filteredInterviews.length} interview records to CSV.`,
    });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshInterviews();
      setToast({
        type: 'info',
        message: 'Interview schedule synchronized across panels and hiring partners.',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <AdminLayout pageTitle="All Interviews">
      <div className="space-y-5">
        <StudentsPageHeader
          title="All Interviews"
          description="Centralized registry of every scheduled, rescheduled, completed, and cancelled interview round across all placement drives."
          actions={
            <>
              <button
                type="button"
                onClick={() => void handleRefresh()}
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Export Interviews</span>
              </button>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                leftIcon={<CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => navigate('/admin/interviews/schedule')}
                className="min-h-[40px] px-4 text-xs"
              >
                Schedule Interview
              </PrimaryButton>
            </>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <InterviewsStatGrid
          items={statItems}
          columns={6}
          ariaLabel="All interviews summary statistics"
        />

        <InterviewFilterBar
          filters={filters}
          defaultSort="newest"
          onUpdate={updateFilter}
          onClear={() => {
            setFilters(createDefaultInterviewFilters('newest'));
            setCurrentPage(1);
          }}
          companies={companies}
          jobs={jobs}
          showStatusFilter
          showJobFilter
          showModeFilter
          showResultFilter
          ariaLabel="Filter all interviews"
        />

        <section
          aria-label="All interviews directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Interview Records{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredInterviews.length} results)
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Interview Status and Evaluation Result are tracked independently for complete auditability.
            </p>
          </div>

          {error ? (
            <TableErrorState
              title="Unable to load interviews"
              description={error}
              onRetry={() => void handleRefresh()}
            />
          ) : isRefreshing || (isLoading && interviews.length === 0) ? (
            <TableLoadingSkeleton rows={6} />
          ) : filteredInterviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <Calendar className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No matching interviews found
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Adjust your search criteria or schedule a new interview for shortlisted candidates.
              </p>
              <div className="mt-4">
                <PrimaryButton
                  type="button"
                  variant="brand"
                  fullWidth={false}
                  leftIcon={<CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => navigate('/admin/interviews/schedule')}
                  className="min-h-[38px] px-4 text-xs"
                >
                  Schedule Interview
                </PrimaryButton>
              </div>
            </div>
          ) : (
            <>
              {/* Compact Desktop Table fitted cleanly within 1118px viewport budget */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      <th scope="col" className="py-2.5 pl-3 pr-1">
                        Student
                      </th>
                      <th scope="col" className="px-1 py-2.5 whitespace-nowrap">
                        Student ID
                      </th>
                      <th scope="col" className="px-1 py-2.5">
                        Company
                      </th>
                      <th scope="col" className="px-1 py-2.5">
                        Job Title
                      </th>
                      <th scope="col" className="px-1 py-2.5">
                        Round
                      </th>
                      <th scope="col" className="px-1 py-2.5 whitespace-nowrap">
                        Date
                      </th>
                      <th scope="col" className="px-1 py-2.5 whitespace-nowrap">
                        Time
                      </th>
                      <th scope="col" className="px-1 py-2.5 whitespace-nowrap">
                        Mode
                      </th>
                      <th scope="col" className="px-1 py-2.5 whitespace-nowrap">
                        Status
                      </th>
                      <th scope="col" className="px-1 py-2.5 whitespace-nowrap">
                        Result
                      </th>
                      <th scope="col" className="py-2.5 pl-1 pr-3 text-right whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11.5px]">
                    {pagination.pageItems.map((item) => {
                      const student = lookups.studentsById.get(item.studentRecordId);
                      const job = lookups.jobsById.get(item.jobId);
                      const company = lookups.companiesById.get(item.companyId);
                      const isUpcoming =
                        item.status === 'Scheduled' || item.status === 'Rescheduled';
                      const isCompleted = item.status === 'Completed';
                      const menuOpen = openMenuId === item.id;

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 pl-3 pr-1 max-w-[120px]">
                            <button
                              type="button"
                              onClick={() => openDetails(item, 'overview')}
                              className="flex items-center gap-1.5 text-left group cursor-pointer max-w-full"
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
                          <td className="px-1 py-2.5 font-mono text-[10.5px] font-medium text-slate-600 whitespace-nowrap">
                            {student?.studentId ?? '—'}
                          </td>
                          <td className="px-1 py-2.5 max-w-[100px]">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <CompanyLogoAvatar
                                name={company?.name ?? 'Co'}
                                initials={company?.initials ?? 'CO'}
                                logoTint={company?.logoTint ?? 'bg-blue-50 text-[#2563EB]'}
                                logoUrl={company?.logoUrl}
                                size="sm"
                              />
                              <span className="text-slate-800 font-medium truncate">
                                {company?.name ?? 'Unknown'}
                              </span>
                            </div>
                          </td>
                          <td className="px-1 py-2.5 max-w-[114px]">
                            <p className="font-medium text-slate-900 truncate">
                              {job?.title ?? 'Job Role'}
                            </p>
                            <p className="font-mono text-[10px] text-slate-400">
                              {item.interviewCode}
                            </p>
                          </td>
                          <td className="px-1 py-2.5 max-w-[94px] text-slate-700 truncate">
                            {item.round}
                          </td>
                          <td className="px-1 py-2.5 font-mono text-[10.5px] text-slate-700 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(item.date)}
                          </td>
                          <td className="px-1 py-2.5 font-mono text-[10.5px] text-slate-600 whitespace-nowrap tabular-nums">
                            {item.startTime}–{item.endTime}
                          </td>
                          <td className="px-1 py-2.5 whitespace-nowrap">
                            <InterviewModeBadge mode={item.mode} />
                          </td>
                          <td className="px-1 py-2.5 whitespace-nowrap">
                            <InterviewStatusBadge status={item.status} />
                          </td>
                          <td className="px-1 py-2.5 whitespace-nowrap">
                            <InterviewResultBadge result={item.result} />
                          </td>
                          <td className="py-2.5 pl-1 pr-3 text-right whitespace-nowrap">
                            <div className="relative inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`View interview ${item.interviewCode}`}
                                title="View Interview Details"
                                onClick={() => openDetails(item, 'overview')}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <TableActionMenu
                                isOpen={menuOpen}
                                onToggle={() => setOpenMenuId(menuOpen ? null : item.id)}
                                onClose={() => setOpenMenuId(null)}
                                triggerAriaLabel={`More actions for ${item.interviewCode}`}
                                menuClassName="w-52 text-left"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openDetails(item, 'overview');
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                                  <span>View Interview</span>
                                </button>

                                {isUpcoming && (
                                  <>
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        openEditSchedule(item);
                                      }}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                      <Edit3 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                                      <span>Edit Schedule</span>
                                    </button>
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        openReschedule(item);
                                      }}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 cursor-pointer"
                                    >
                                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Reschedule</span>
                                    </button>
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        requestMarkCompleted(item);
                                      }}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                    >
                                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Mark as Completed</span>
                                    </button>
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        openCancel(item);
                                      }}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                                    >
                                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Cancel Interview</span>
                                    </button>
                                  </>
                                )}

                                {isCompleted && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      openFeedback(item);
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                                  >
                                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>
                                      {item.feedback ? 'Edit Feedback' : 'Add Feedback'}
                                    </span>
                                  </button>
                                )}

                                <div className="my-1 border-t border-slate-100" />

                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openStudentProfileForInterview(item);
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
                                    openApplicationForInterview(item);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Briefcase className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                                  <span>View Application</span>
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
                {pagination.pageItems.map((item) => {
                  const student = lookups.studentsById.get(item.studentRecordId);
                  const job = lookups.jobsById.get(item.jobId);
                  const company = lookups.companiesById.get(item.companyId);
                  const isUpcoming =
                    item.status === 'Scheduled' || item.status === 'Rescheduled';

                  return (
                    <article key={item.id} className="p-4 space-y-3">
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
                              onClick={() => openDetails(item, 'overview')}
                              className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#2563EB] cursor-pointer"
                            >
                              {student?.fullName ?? 'Unknown Student'}
                            </button>
                            <p className="text-xs text-slate-500 truncate">
                              {student?.studentId} · {company?.name}
                            </p>
                          </div>
                        </div>
                        <InterviewStatusBadge status={item.status} />
                      </div>

                      <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2 text-xs space-y-1">
                        <p className="font-semibold text-slate-900 truncate">
                          {job?.title ?? 'Job Role'} — {item.round}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
                          <span className="font-mono">
                            {formatIsoDateDisplay(item.date)} · {item.startTime}–{item.endTime}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <InterviewModeBadge mode={item.mode} />
                            <InterviewResultBadge result={item.result} />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDetails(item, 'overview')}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View Interview</span>
                        </button>
                        {isUpcoming ? (
                          <button
                            type="button"
                            onClick={() => openReschedule(item)}
                            className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reschedule</span>
                          </button>
                        ) : (
                          item.status === 'Completed' && (
                            <button
                              type="button"
                              onClick={() => openFeedback(item)}
                              className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer"
                            >
                              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{item.feedback ? 'Edit Feedback' : 'Add Feedback'}</span>
                            </button>
                          )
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
            </>
          )}
        </section>
      </div>

      {modals}
    </AdminLayout>
  );
}
