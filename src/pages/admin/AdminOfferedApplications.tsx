import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  FileUp,
  Gift,
  History,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  ApplicationStatusBadge,
  OfferResponseBadge,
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
  computeOfferedStats,
  filterAndSortApplications,
  getTodayIsoDate,
  type ApplicationsFilterCriteria,
} from '../../utils/adminApplicationsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminOfferedApplications() {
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
    openProfileForApp,
    handleUpdateOfferResponse,
    modals,
  } = useApplicationWorkspace();

  const [filters, setFilters] = useState<ApplicationsFilterCriteria>(
    createDefaultApplicationFilters
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const stats = useMemo(() => computeOfferedStats(applications), [applications]);

  const statItems: StatStripItem[] = useMemo(
    () => [
      {
        id: 'total-offers',
        label: 'Total Offers',
        value: stats.totalOffers,
        caption: 'Formal offers extended to students',
        icon: Gift,
        tone: 'blue',
      },
      {
        id: 'offers-accepted',
        label: 'Offers Accepted',
        value: stats.accepted,
        caption: 'Student accepted offer terms',
        icon: CheckCircle2,
        tone: 'emerald',
      },
      {
        id: 'offers-pending',
        label: 'Offers Pending Response',
        value: stats.pendingResponse,
        caption: 'Awaiting student decision',
        icon: Clock,
        tone: 'amber',
      },
      {
        id: 'offers-declined',
        label: 'Offers Declined',
        value: stats.declined,
        caption: 'Student declined offer',
        icon: XCircle,
        tone: 'rose',
      },
    ],
    [stats]
  );

  const offeredOnly = useMemo(
    () => applications.filter((a) => a.status === 'Offered'),
    [applications]
  );

  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const filteredApplications = useMemo(
    () =>
      filterAndSortApplications(
        offeredOnly,
        lookups,
        { ...filters, status: 'Offered' },
        todayIso
      ),
    [offeredOnly, lookups, filters, todayIso]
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
    <AdminLayout pageTitle="Offered Applications">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Offered Applications"
          description="Monitor issued employment offers, upload offer letters, and track student acceptance or decline responses."
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <ApplicationsStatGrid
          items={statItems}
          columns={4}
          ariaLabel="Offered applications summary statistics"
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
          <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Clear Status Separation:</strong>{' '}
            <span className="font-semibold">Application Status</span> (<em>Offered</em>),{' '}
            <span className="font-semibold">Offer Response Status</span> (
            <em>Pending / Accepted / Declined</em>), and{' '}
            <span className="font-semibold">Student Placement Status</span> (
            <em>Not Placed / Placed</em>) are tracked independently. Marking an offer as{' '}
            <strong>Accepted</strong> never automatically marks the student as Placed.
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
          showOfferResponseFilter
          searchPlaceholder="Search offered students by name, ID, job title, or company..."
          ariaLabel="Filter offered applications"
        />

        <section
          aria-label="Offered applications list"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-5 py-3.5">
            <p className="text-xs font-semibold text-slate-700">
              Offer Tracking Ledger{' '}
              <span className="font-mono text-slate-500 tabular-nums">
                ({filteredApplications.length} offers)
              </span>
            </p>
            <p className="text-[11px] text-slate-500">
              Open Offer Details to attach or download PDF offer letters and update response status.
            </p>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-3">
                <Gift className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">
                No offered applications match these filters
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Issue offers to Selected candidates to track CTC packages and student responses
                here.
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
                        Offer Date
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Offered CTC
                      </th>
                      <th scope="col" className="px-1.5 py-3 whitespace-nowrap">
                        Offer Response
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
                      const responseStatus = app.offer?.offerResponseStatus ?? 'Pending';

                      return (
                        <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 pl-3.5 pr-1.5 max-w-[144px]">
                            <button
                              type="button"
                              onClick={() => openDetails(app, 'offer')}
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
                              {app.offer?.offeredDesignation ?? job?.title ?? 'Role'}
                            </p>
                            <p className="text-[10.5px] text-slate-400 truncate">
                              Placement: {app.placementStatus}
                            </p>
                          </td>
                          <td className="px-1.5 py-3 text-slate-700 max-w-[110px] truncate">
                            {company?.name ?? 'Company'}
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(app.offer?.offerIssueDate ?? app.lastUpdated)}
                          </td>
                          <td className="px-1.5 py-3 font-mono text-[11px] font-bold text-slate-900 whitespace-nowrap tabular-nums">
                            {app.offer?.offeredCtc ?? '—'}
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <OfferResponseBadge status={responseStatus} />
                          </td>
                          <td className="px-1.5 py-3 whitespace-nowrap">
                            <ApplicationStatusBadge status={app.status} />
                          </td>
                          <td className="py-3 pl-1.5 pr-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              {responseStatus !== 'Accepted' && (
                                <button
                                  type="button"
                                  aria-label={`Mark offer accepted for ${student?.fullName ?? app.applicationCode}`}
                                  title="Mark Offer Accepted"
                                  onClick={() => handleUpdateOfferResponse(app.id, 'Accepted')}
                                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                                >
                                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  <span>Accept</span>
                                </button>
                              )}
                              {responseStatus !== 'Declined' && (
                                <button
                                  type="button"
                                  aria-label={`Mark offer declined for ${student?.fullName ?? app.applicationCode}`}
                                  title="Mark Offer Declined"
                                  onClick={() => handleUpdateOfferResponse(app.id, 'Declined')}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 cursor-pointer"
                                >
                                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                              <button
                                type="button"
                                aria-label={`View offer details and upload letter for ${student?.fullName ?? app.applicationCode}`}
                                title="View Offer Details / Upload Letter"
                                onClick={() => openDetails(app, 'offer')}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                              >
                                <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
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
                  const responseStatus = app.offer?.offerResponseStatus ?? 'Pending';

                  return (
                    <article key={app.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openDetails(app, 'offer')}
                            className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#2563EB] cursor-pointer"
                          >
                            {student?.fullName ?? 'Student'}
                          </button>
                          <p className="text-xs text-slate-500 truncate">
                            {app.offer?.offeredDesignation ?? job?.title} · {company?.name}
                          </p>
                        </div>
                        <OfferResponseBadge status={responseStatus} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2 text-xs">
                        <span className="font-mono font-bold text-slate-900">
                          {app.offer?.offeredCtc ?? '—'}
                        </span>
                        <span className="text-slate-500">
                          Placement: <strong className="text-slate-700">{app.placementStatus}</strong>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDetails(app, 'offer')}
                          className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Offer Details</span>
                        </button>
                        {responseStatus !== 'Accepted' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateOfferResponse(app.id, 'Accepted')}
                            className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Mark Accepted</span>
                          </button>
                        )}
                        {responseStatus !== 'Declined' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateOfferResponse(app.id, 'Declined')}
                            className="inline-flex items-center gap-1 min-h-[34px] rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Mark Declined</span>
                          </button>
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
