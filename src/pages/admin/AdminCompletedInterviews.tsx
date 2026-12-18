import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  Info,
  PauseCircle,
  User,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { CompanyLogoAvatar } from '../../components/admin/companies/CompanySharedComponents';
import {
  FeedbackStatusBadge,
  InterviewResultBadge,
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
import { TableActionMenu } from '../../components/common/TableActionMenu';
import {
  INTERVIEW_RESULT_OPTIONS,
  type InterviewResult,
} from '../../data/adminInterviewsMockData';
import {
  calculateAverageFeedbackScore,
  computeCompletedInterviewsStats,
  filterAndSortInterviews,
  type InterviewsFilterCriteria,
} from '../../utils/adminInterviewsHelpers';
import { getTodayIstIso } from '../../utils/interviewRoundHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminCompletedInterviews() {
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
    openFeedback,
    openScheduleNextRound,
    openStudentProfileForInterview,
    openApplicationForInterview,
    handleQuickResultUpdate,
    modals,
  } = useInterviewWorkspace();

  const todayIso = useMemo(() => getTodayIstIso(), []);

  const [filters, setFilters] = useState<InterviewsFilterCriteria>(() =>
    createDefaultInterviewFilters('newest')
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const completedBase = useMemo(
    () => interviews.filter((item) => item.status === 'Completed'),
    [interviews]
  );

  const stats = useMemo(() => computeCompletedInterviewsStats(interviews), [interviews]);

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-completed',
        label: 'Total Completed',
        value: stats.totalCompleted,
        caption: 'Finished evaluation rounds',
        icon: CalendarCheck,
        tone: 'blue',
      },
      {
        id: 'selected-rounds',
        label: 'Selected',
        value: stats.selected,
        caption: 'Cleared round criteria',
        icon: CheckCircle2,
        tone: 'emerald',
      },
      {
        id: 'rejected-rounds',
        label: 'Rejected',
        value: stats.rejected,
        caption: 'Did not advance round',
        icon: XCircle,
        tone: 'rose',
      },
      {
        id: 'on-hold-rounds',
        label: 'On Hold',
        value: stats.onHold,
        caption: 'Pending panel alignment',
        icon: PauseCircle,
        tone: 'amber',
      },
      {
        id: 'pending-feedback',
        label: 'Pending Feedback',
        value: stats.pendingFeedback,
        caption: 'Awaiting structured rubric',
        icon: Clock,
        tone: 'indigo',
      },
    ],
    [stats]
  );

  const filteredCompleted = useMemo(
    () =>
      filterAndSortInterviews(completedBase, lookups, filters, todayIso),
    [completedBase, lookups, filters, todayIso]
  );

  const pagination = useMemo(
    () => paginateItems(filteredCompleted, currentPage, pageSize),
    [filteredCompleted, currentPage, pageSize]
  );

  const updateFilter = <K extends keyof InterviewsFilterCriteria>(
    key: K,
    value: InterviewsFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  return (
    <AdminLayout pageTitle="Completed Interviews">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Completed Interviews"
          description="Review completed interview rounds, capture structured interviewer rubrics, record round outcomes, and schedule follow-up rounds."
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <InterviewsStatGrid
          items={statItems}
          columns={5}
          ariaLabel="Completed interviews summary statistics"
        />

        <div className="flex items-start gap-2.5 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs text-blue-950">
          <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Evaluation Policy:</strong> Completed interviews are locked from rescheduling
            to protect audit integrity. Updating a round result here records interview outcomes only
            and does <strong>not</strong> automatically mark the linked Application as Selected.
          </p>
        </div>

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
          searchPlaceholder="Search completed interviews by student, company, or job..."
          showResultFilter
          showFeedbackFilter
          ariaLabel="Filter completed interviews"
        />

        <section
          aria-label="Completed interviews directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Completed Rounds{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredCompleted.length} records)
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Use Schedule Next Round to link multi-stage interviews to the same student application.
            </p>
          </div>

          {error ? (
            <TableErrorState
              title="Unable to load completed interviews"
              description={error}
              onRetry={() => void refreshInterviews()}
            />
          ) : isLoading && interviews.length === 0 ? (
            <TableLoadingSkeleton rows={5} />
          ) : filteredCompleted.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <CalendarCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No completed interviews match your filters
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Adjust active filters to review completed evaluations and pending rubrics.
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
                        Interview Date
                      </th>
                      <th scope="col" className="px-1.5 py-2.5">
                        Interviewer / Panel
                      </th>
                      <th scope="col" className="px-1.5 py-2.5 whitespace-nowrap">
                        Result
                      </th>
                      <th scope="col" className="px-1.5 py-2.5 whitespace-nowrap">
                        Feedback Status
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
                      const avgScore = calculateAverageFeedbackScore(item.feedback);
                      const menuOpen = openMenuId === item.id;

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 pl-3.5 pr-1.5 max-w-[136px]">
                            <button
                              type="button"
                              onClick={() => openDetails(item, 'feedback')}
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
                          <td className="px-1.5 py-2.5 max-w-[112px]">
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
                          <td className="px-1.5 py-2.5 max-w-[126px]">
                            <p className="font-medium text-slate-900 truncate">
                              {job?.title ?? 'Job Role'}
                            </p>
                            <p className="font-mono text-[10px] text-slate-400">
                              {item.interviewCode}
                            </p>
                          </td>
                          <td className="px-1.5 py-2.5 max-w-[100px] text-slate-700 truncate">
                            {item.round}
                          </td>
                          <td className="px-1.5 py-2.5 font-mono text-[10.5px] text-slate-700 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(item.date)}
                          </td>
                          <td className="px-1.5 py-2.5 max-w-[128px]">
                            <p className="font-medium text-slate-800 truncate">
                              {primaryMember?.name ?? item.panelName}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate">
                              {item.panelName}
                            </p>
                          </td>
                          <td className="px-1.5 py-2.5 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <select
                                aria-label={`Update result for ${item.interviewCode}`}
                                value={item.result}
                                onChange={(e) =>
                                  handleQuickResultUpdate(
                                    item,
                                    e.target.value as InterviewResult
                                  )
                                }
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 focus:border-[#2563EB] focus:outline-none cursor-pointer"
                              >
                                {INTERVIEW_RESULT_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </td>
                          <td className="px-1.5 py-2.5 whitespace-nowrap">
                            <div className="flex flex-col items-start gap-0.5">
                              <FeedbackStatusBadge submitted={Boolean(item.feedback)} />
                              {item.feedback && (
                                <span className="font-mono text-[10px] text-slate-500">
                                  Avg {avgScore}/5
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                            <div className="relative inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openFeedback(item)}
                                className={`inline-flex items-center gap-1 h-7 rounded-lg border px-2 text-[11px] font-semibold cursor-pointer ${
                                  item.feedback
                                    ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                    : 'border-blue-200 bg-blue-50 text-[#2563EB] hover:bg-blue-100'
                                }`}
                              >
                                <ClipboardCheck className="h-3 w-3" aria-hidden="true" />
                                <span>{item.feedback ? 'Feedback' : 'Add Feedback'}</span>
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
                                  <span>View Interview Details</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openDetails(item, 'feedback');
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <ClipboardCheck className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                                  <span>View Feedback</span>
                                </button>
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
                                    {item.feedback ? 'Edit Feedback & Result' : 'Add Feedback'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openScheduleNextRound(item);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                                >
                                  <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Schedule Next Round</span>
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
                            onClick={() => openDetails(item, 'feedback')}
                            className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#2563EB] cursor-pointer"
                          >
                            {student?.fullName ?? 'Student'}
                          </button>
                          <p className="text-xs text-slate-500 truncate">
                            {job?.title} · {company?.name}
                          </p>
                        </div>
                        <InterviewResultBadge result={item.result} />
                      </div>

                      <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-800">{item.round}</p>
                          <p className="font-mono text-[11px] text-slate-500">
                            {formatIsoDateDisplay(item.date)}
                          </p>
                        </div>
                        <FeedbackStatusBadge submitted={Boolean(item.feedback)} />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openFeedback(item)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.feedback ? 'Edit Feedback' : 'Add Feedback'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openScheduleNextRound(item)}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 cursor-pointer"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Next Round</span>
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
