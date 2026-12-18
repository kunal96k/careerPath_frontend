import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  LayoutList,
  RefreshCw,
  User,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { CompanyLogoAvatar } from '../../components/admin/companies/CompanySharedComponents';
import { InterviewCalendarView } from '../../components/admin/interviews/InterviewCalendarView';
import {
  InterviewModeBadge,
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
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { TableActionMenu } from '../../components/common/TableActionMenu';
import {
  computeUpcomingInterviewsStats,
  filterAndSortInterviews,
  isUpcomingInterview,
  type InterviewsFilterCriteria,
} from '../../utils/adminInterviewsHelpers';
import { getTodayIstIso } from '../../utils/interviewRoundHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminUpcomingInterviews() {
  const navigate = useNavigate();
  const {
    interviews,
    isLoading,
    error,
    refreshInterviews,
    companies,
    jobs,
    lookups,
    interviewerOptions,
    toast,
    setToast,
    openDetails,
    openEditSchedule,
    openReschedule,
    openCancel,
    openMeetingDetails,
    requestMarkCompleted,
    openStudentProfileForInterview,
    openApplicationForInterview,
    handleConfirmSlot,
    modals,
  } = useInterviewWorkspace();

  const todayIso = useMemo(() => getTodayIstIso(), []);
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
  const [filters, setFilters] = useState<InterviewsFilterCriteria>(() =>
    createDefaultInterviewFilters('nearest')
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const upcomingBase = useMemo(
    () => interviews.filter((item) => isUpcomingInterview(item, todayIso)),
    [interviews, todayIso]
  );

  const stats = useMemo(
    () => computeUpcomingInterviewsStats(interviews, todayIso),
    [interviews, todayIso]
  );

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-upcoming',
        label: 'Total Upcoming',
        value: stats.totalUpcoming,
        caption: 'Active upcoming schedule',
        icon: CalendarClock,
        tone: 'blue',
      },
      {
        id: 'scheduled-today',
        label: 'Scheduled Today',
        value: stats.scheduledToday,
        caption: `Active rounds on ${formatIsoDateDisplay(todayIso)}`,
        icon: Clock,
        tone: 'amber',
      },
      {
        id: 'scheduled-week',
        label: 'Scheduled This Week',
        value: stats.scheduledThisWeek,
        caption: 'Next 7 days pipeline',
        icon: CalendarDays,
        tone: 'indigo',
      },
      {
        id: 'students-participating',
        label: 'Students Participating',
        value: stats.studentsParticipating,
        caption: 'Unique candidates booked',
        icon: Users,
        tone: 'emerald',
      },
      {
        id: 'requiring-confirmation',
        label: 'Requiring Confirmation',
        value: stats.requiringConfirmation,
        caption: 'Awaiting slot acknowledgement',
        icon: AlertCircle,
        tone: 'rose',
      },
    ],
    [stats, todayIso]
  );

  const filteredUpcoming = useMemo(
    () =>
      filterAndSortInterviews(upcomingBase, lookups, filters, todayIso),
    [upcomingBase, lookups, filters, todayIso]
  );

  const pagination = useMemo(
    () => paginateItems(filteredUpcoming, currentPage, pageSize),
    [filteredUpcoming, currentPage, pageSize]
  );

  const updateFilter = <K extends keyof InterviewsFilterCriteria>(
    key: K,
    value: InterviewsFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  return (
    <AdminLayout pageTitle="Upcoming Interviews">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Upcoming Interviews"
          description="Monitor active scheduled and rescheduled rounds across table and calendar views, verify confirmations, and coordinate panels."
          actions={
            <>
              <div
                role="group"
                aria-label="Upcoming interviews display mode"
                className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'table'}
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === 'table'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Table View</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'calendar'}
                  onClick={() => setViewMode('calendar')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === 'calendar'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Calendar View</span>
                </button>
              </div>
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
          columns={5}
          ariaLabel="Upcoming interviews summary statistics"
        />

        <InterviewFilterBar
          filters={filters}
          defaultSort="nearest"
          onUpdate={updateFilter}
          onClear={() => {
            setFilters(createDefaultInterviewFilters('nearest'));
            setCurrentPage(1);
          }}
          companies={companies}
          jobs={jobs}
          interviewers={interviewerOptions}
          searchPlaceholder="Search upcoming interviews by student, company, or job..."
          showStatusFilter
          statusOptions={['Scheduled', 'Rescheduled']}
          showModeFilter
          showInterviewerFilter
          ariaLabel="Filter upcoming interviews"
        />

        <section
          aria-label={viewMode === 'table' ? 'Upcoming interviews table' : 'Upcoming interviews calendar'}
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          {error ? (
            <TableErrorState
              title="Unable to load upcoming interviews"
              description={error}
              onRetry={() => void refreshInterviews()}
            />
          ) : isLoading && interviews.length === 0 ? (
            <TableLoadingSkeleton rows={5} />
          ) : viewMode === 'calendar' ? (
            <div className="p-4 sm:p-5">
              <InterviewCalendarView
                interviews={filteredUpcoming}
                lookups={lookups}
                onSelectInterview={(item) => openDetails(item, 'overview')}
                referenceDate={todayIso}
              />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
                <p className="text-xs font-semibold text-slate-700">
                  Upcoming Schedule{' '}
                  <span className="font-mono text-slate-500 tabular-nums">
                    ({filteredUpcoming.length} active slots)
                  </span>
                </p>
                <p className="text-[11px] text-slate-500">
                  Sorted by nearest scheduled slot; click Meeting icon to verify links or venues.
                </p>
              </div>

              {filteredUpcoming.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-12 px-5">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                    <CalendarClock className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    No upcoming interviews match your filters
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 max-w-sm">
                    Clear active filters or schedule a new interview slot for shortlisted students.
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          <th scope="col" className="py-2.5 pl-3.5 pr-1.5">
                            Student
                          </th>
                          <th scope="col" className="px-1.5 py-2.5">
                            Company
                          </th>
                          <th scope="col" className="px-1.5 py-2.5">
                            Job Title
                          </th>
                          <th scope="col" className="px-1.5 py-2.5">
                            Round
                          </th>
                          <th scope="col" className="px-1.5 py-2.5 whitespace-nowrap">
                            Date
                          </th>
                          <th scope="col" className="px-1.5 py-2.5 whitespace-nowrap">
                            Time
                          </th>
                          <th scope="col" className="px-1.5 py-2.5 whitespace-nowrap">
                            Mode
                          </th>
                          <th scope="col" className="px-1.5 py-2.5">
                            Panel Members
                          </th>
                          <th scope="col" className="px-1.5 py-2.5 whitespace-nowrap">
                            Status
                          </th>
                          <th scope="col" className="py-2.5 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-[11.5px]">
                        {pagination.pageItems.map((item) => {
                          const student = lookups.studentsById.get(item.studentRecordId);
                          const job = lookups.jobsById.get(item.jobId);
                          const company = lookups.companiesById.get(item.companyId);
                          const primaryMember =
                            item.panelMembers.find((m) => m.isPrimary) ?? item.panelMembers[0];
                          const menuOpen = openMenuId === item.id;

                          return (
                            <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-2.5 pl-3.5 pr-1.5 max-w-[132px]">
                                <button
                                  type="button"
                                  onClick={() => openDetails(item, 'overview')}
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
                                    <p className="font-mono text-[10px] text-slate-400">
                                      {student?.studentId}
                                    </p>
                                  </div>
                                </button>
                              </td>
                              <td className="px-1.5 py-2.5 max-w-[108px]">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <CompanyLogoAvatar
                                    name={company?.name ?? 'Co'}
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
                              <td className="px-1.5 py-2.5 max-w-[122px]">
                                <p className="font-medium text-slate-900 truncate">
                                  {job?.title ?? 'Job Role'}
                                </p>
                                <p className="font-mono text-[10px] text-slate-400">
                                  {item.interviewCode}
                                </p>
                              </td>
                              <td className="px-1.5 py-2.5 max-w-[96px] text-slate-700 truncate">
                                {item.round}
                              </td>
                              <td className="px-1.5 py-2.5 font-mono text-[10.5px] text-slate-700 whitespace-nowrap tabular-nums">
                                {formatIsoDateDisplay(item.date)}
                              </td>
                              <td className="px-1.5 py-2.5 font-mono text-[10.5px] text-slate-600 whitespace-nowrap tabular-nums">
                                {item.startTime}–{item.endTime}
                              </td>
                              <td className="px-1.5 py-2.5 whitespace-nowrap">
                                <InterviewModeBadge mode={item.mode} />
                              </td>
                              <td className="px-1.5 py-2.5 max-w-[122px]">
                                <p className="font-medium text-slate-800 truncate">
                                  {primaryMember?.name ?? item.panelName}
                                </p>
                                <p className="text-[10px] text-slate-500 truncate">
                                  {item.panelMembers.length > 1
                                    ? `+${item.panelMembers.length - 1} panelist${item.panelMembers.length > 2 ? 's' : ''}`
                                    : primaryMember?.designation ?? 'Primary'}
                                </p>
                              </td>
                              <td className="px-1.5 py-2.5 whitespace-nowrap">
                                <div className="flex flex-col items-start gap-0.5">
                                  <InterviewStatusBadge status={item.status} />
                                  {item.confirmationStatus === 'Pending Confirmation' && (
                                    <span className="text-[10px] font-semibold text-amber-700">
                                      Pending Confirm
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-2.5 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                                <div className="relative inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    aria-label={`View meeting details for ${item.interviewCode}`}
                                    title="View Meeting Details"
                                    onClick={() => openMeetingDetails(item)}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-sky-700 hover:bg-sky-50 cursor-pointer"
                                  >
                                    <Video className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Reschedule ${item.interviewCode}`}
                                    title="Reschedule Interview"
                                    onClick={() => openReschedule(item)}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 cursor-pointer"
                                  >
                                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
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
                                      <span>View Details</span>
                                    </button>
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        openMeetingDetails(item);
                                      }}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                      <Video className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                                      <span>View Meeting Details</span>
                                    </button>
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
                                    {item.confirmationStatus === 'Pending Confirmation' && (
                                      <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          handleConfirmSlot(item);
                                        }}
                                        className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                      >
                                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Confirm Slot</span>
                                      </button>
                                    )}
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

                      return (
                        <article key={item.id} className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => openDetails(item, 'overview')}
                                className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#2563EB] cursor-pointer"
                              >
                                {student?.fullName ?? 'Student'}
                              </button>
                              <p className="text-xs text-slate-500 truncate">
                                {job?.title} · {company?.name}
                              </p>
                            </div>
                            <InterviewStatusBadge status={item.status} />
                          </div>

                          <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2 text-xs space-y-1">
                            <p className="font-semibold text-slate-800">{item.round}</p>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
                              <span className="font-mono">
                                {formatIsoDateDisplay(item.date)} · {item.startTime}–{item.endTime}
                              </span>
                              <InterviewModeBadge mode={item.mode} />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openMeetingDetails(item)}
                              className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 cursor-pointer"
                            >
                              <Video className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Meeting</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openReschedule(item)}
                              className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                            >
                              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Reschedule</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openCancel(item)}
                              className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Cancel</span>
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
            </>
          )}
        </section>
      </div>

      {modals}
    </AdminLayout>
  );
}
