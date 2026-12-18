import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Building2,
  CalendarCheck2,
  Download,
  Edit3,
  Eye,
  FileText,
  IndianRupee,
  Plus,
  User,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  JoiningStatusBadge,
  PlacementsStatGrid,
  type PlacementStatItem,
} from '../../components/admin/placements/PlacementSharedComponents';
import {
  PlacementFilterBar,
  createDefaultPlacementFilters,
  hasActivePlacementFilters,
  usePlacementWorkspace,
} from '../../components/admin/placements/PlacementWorkspaceKit';
import {
  StudentAvatar,
  StudentsPageHeader,
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  downloadTextFile,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { TableActionMenu } from '../../components/common/TableActionMenu';
import {
  computePlacedStudentsStats,
  exportPlacementsToCsv,
  filterAndSortPlacements,
  formatCompensationDisplay,
  isVerifiedActivePlacement,
  type PlacementsFilterCriteria,
} from '../../utils/adminPlacementsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminPlacedStudents() {
  const navigate = useNavigate();
  const workspace = usePlacementWorkspace();

  const [filters, setFilters] = useState<PlacementsFilterCriteria>(() =>
    createDefaultPlacementFilters('date-newest')
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Strict policy: Placed Students directory displays ONLY verified active placements
  // (never pending offers, cancelled placements, not-joined records, drafts, or archived records).
  const activePlacedRecords = useMemo(
    () => workspace.placements.filter(isVerifiedActivePlacement),
    [workspace.placements]
  );

  const summaryStats = useMemo(
    () => computePlacedStudentsStats(workspace.placements),
    [workspace.placements]
  );

  const filteredRecords = useMemo(
    () => filterAndSortPlacements(activePlacedRecords, workspace.lookups, filters),
    [activePlacedRecords, workspace.lookups, filters]
  );

  const paginated = useMemo(
    () => paginateItems(filteredRecords, page, pageSize),
    [filteredRecords, page, pageSize]
  );

  useEffect(() => {
    setPage(1);
  }, [filters, pageSize]);

  const updateFilter = <K extends keyof PlacementsFilterCriteria>(
    key: K,
    value: PlacementsFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => setFilters(createDefaultPlacementFilters('date-newest'));

  const handleExport = () => {
    const csv = exportPlacementsToCsv(filteredRecords, workspace.lookups);
    downloadTextFile(
      'careerpath-placed-students.csv',
      csv,
      'text/csv;charset=utf-8'
    );
    workspace.setToast({
      type: 'success',
      message: `Exported ${filteredRecords.length} verified placed student record${
        filteredRecords.length === 1 ? '' : 's'
      } to CSV.`,
    });
  };

  const handleRetry = () => {
    setLoadError(false);
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 260);
  };

  const statItems: PlacementStatItem[] = [
    {
      id: 'total-placed',
      label: 'Total Placed Students',
      value: summaryStats.totalPlaced,
      caption: 'Active verified placements',
      icon: UserCheck,
      tone: 'emerald',
    },
    {
      id: 'placed-this-month',
      label: 'Placed This Month',
      value: summaryStats.placedThisMonth,
      caption: 'Confirmed in December 2026',
      icon: CalendarCheck2,
      tone: 'blue',
    },
    {
      id: 'companies-count',
      label: 'Companies',
      value: summaryStats.companiesCount,
      caption: 'Hiring partners represented',
      icon: Building2,
      tone: 'indigo',
    },
    {
      id: 'average-ctc',
      label: 'Average CTC',
      value:
        summaryStats.averageCtcLpa > 0
          ? `₹${summaryStats.averageCtcLpa.toFixed(1)} LPA`
          : '—',
      caption: 'Annual CTC (excl. stipends)',
      icon: IndianRupee,
      tone: 'amber',
    },
  ];

  const filtersActive = hasActivePlacementFilters(filters, 'date-newest');

  return (
    <AdminLayout pageTitle="Placed Students" breadcrumbLabel="Placements">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Placed Students"
          description="Verified active student placements for the current cycle. Track joining readiness, offers, and CTC packages."
          actions={
            <>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Export Placed Students</span>
              </button>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => navigate('/admin/placements/add')}
                className="min-h-[38px] text-xs"
              >
                Add Placement
              </PrimaryButton>
            </>
          }
        />

        <ToastBanner toast={workspace.toast} onDismiss={() => workspace.setToast(null)} />

        <PlacementsStatGrid
          items={statItems}
          columns={4}
          ariaLabel="Placed students summary metrics"
        />

        <PlacementFilterBar
          filters={filters}
          defaultSort="date-newest"
          onUpdate={updateFilter}
          onClear={clearFilters}
          courses={workspace.filterOptions.courses}
          batches={workspace.filterOptions.batches}
          companies={workspace.filterOptions.companies}
          showEmploymentTypeFilter
          showCtcSort
          ariaLabel="Filter placed students"
        />

        {/* Table / Cards Container */}
        <section
          aria-label="Placed students directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-4 sm:px-5 py-3.5 bg-slate-50/40">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {filteredRecords.length}
              </span>
              <span>
                verified placed student{filteredRecords.length === 1 ? '' : 's'}
                {filtersActive ? ' matching filters' : ''}
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              Cancelled, Not Joined &amp; prior-year records are stored in Placement Records
            </span>
          </div>

          {isLoading ? (
            <TableLoadingSkeleton rows={5} />
          ) : loadError ? (
            <TableErrorState
              title="Unable to load placed students"
              description="A temporary issue interrupted loading verified placement records. Retry to restore the list."
              onRetry={handleRetry}
            />
          ) : filteredRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <Award className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="font-display text-sm font-semibold text-slate-900">
                No placed students match your criteria
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-sm leading-relaxed">
                {filtersActive
                  ? 'Try clearing or adjusting your active filters to view verified placed students.'
                  : 'Add a verified placement record once a student accepts and confirms a job offer.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {filtersActive && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                )}
                <PrimaryButton
                  type="button"
                  variant="brand"
                  fullWidth={false}
                  leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => navigate('/admin/placements/add')}
                  className="min-h-[36px] text-xs"
                >
                  Add Placement
                </PrimaryButton>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Scrollable Table */}
              <div
                data-testid="placed-students-table-scroll"
                className="hidden lg:block w-full overflow-x-auto table-scroll-x"
              >
                <table className="w-full min-w-[1060px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap">
                      <th className="px-3 py-3">Student</th>
                      <th className="px-3 py-3">Student ID</th>
                      <th className="px-3 py-3">Course / Batch</th>
                      <th className="px-3 py-3">Company</th>
                      <th className="px-3 py-3">Designation</th>
                      <th className="px-3 py-3">Annual CTC</th>
                      <th className="px-3 py-3">Placed Date</th>
                      <th className="px-3 py-3">Joining</th>
                      <th className="px-3 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paginated.pageItems.map((item) => {
                      const stu = workspace.lookups.studentsById.get(item.studentRecordId);
                      const comp = workspace.lookups.companiesById.get(item.companyId);
                      const hasOfferDoc = item.documents.some(
                        (d) => d.category === 'Offer Letter'
                      );
                      const isMenuOpen = openMenuId === item.id;

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2 min-w-0">
                              {stu && (
                                <StudentAvatar
                                  fullName={stu.fullName}
                                  initials={stu.initials}
                                  avatarTint={stu.avatarTint}
                                  avatarUrl={stu.avatarUrl}
                                  size="sm"
                                />
                              )}
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => workspace.openDetails(item, 'overview')}
                                  className="font-semibold text-slate-900 hover:text-[#2563EB] truncate block max-w-[155px] text-left cursor-pointer"
                                >
                                  {stu?.fullName ?? 'Student'}
                                </button>
                                <p className="text-[11px] text-slate-500 truncate max-w-[155px]">
                                  {stu?.email ?? '—'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 font-mono text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                            {stu?.studentId ?? '—'}
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-medium text-slate-800 truncate max-w-[150px]">
                              {stu?.course ?? '—'}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate max-w-[150px]">
                              {stu?.batch ?? '—'}
                            </p>
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-semibold text-slate-900 truncate max-w-[140px]">
                              {comp?.name ?? 'Partner'}
                            </p>
                            <p className="text-[11px] text-slate-500 whitespace-nowrap">
                              {item.employmentType}
                            </p>
                          </td>
                          <td className="px-3 py-3 text-slate-700 max-w-[165px] truncate">
                            {item.designation}
                          </td>
                          <td className="px-3 py-3 font-mono font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                            {formatCompensationDisplay(item)}
                          </td>
                          <td className="px-3 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(item.placementDate)}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <JoiningStatusBadge status={item.joiningStatus} />
                          </td>
                          <td className="px-3 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => workspace.openDetails(item, 'overview')}
                                aria-label={`View placement details for ${stu?.fullName ?? item.placementCode}`}
                                title="View Placement Details"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#2563EB] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <TableActionMenu
                                isOpen={isMenuOpen}
                                onToggle={() =>
                                  setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                                }
                                onClose={() => setOpenMenuId(null)}
                                triggerAriaLabel={`More actions for ${stu?.fullName ?? item.placementCode}`}
                                triggerSize="md"
                                iconVariant="vertical"
                                menuClassName="w-52 text-left text-xs"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    workspace.openDetails(item, 'overview');
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Placement Details</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    workspace.openStudentProfile(item);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Student Profile</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate('/admin/companies');
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Company</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    workspace.openEditPlacement(item);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Edit3 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Edit Placement</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    workspace.openUpdateJoining(item);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <UserCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                  <span>Update Joining Status</span>
                                </button>
                                {hasOfferDoc && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      workspace.openOfferLetter(item);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <FileText className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                                    <span>View Offer Letter</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    workspace.handleDownloadRecord(item);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Download className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Download Placement Details</span>
                                </button>
                                <div className="my-1 border-t border-slate-100" />
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    workspace.openCancelPlacement(item);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-rose-700 hover:bg-rose-50 cursor-pointer"
                                >
                                  <XCircle className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                                  <span>Cancel Placement</span>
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

              {/* Mobile / Tablet Responsive Cards */}
              <div className="lg:hidden divide-y divide-slate-100">
                {paginated.pageItems.map((item) => {
                  const stu = workspace.lookups.studentsById.get(item.studentRecordId);
                  const comp = workspace.lookups.companiesById.get(item.companyId);
                  return (
                    <article key={item.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {stu && (
                            <StudentAvatar
                              fullName={stu.fullName}
                              initials={stu.initials}
                              avatarTint={stu.avatarTint}
                              avatarUrl={stu.avatarUrl}
                              size="sm"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {stu?.fullName ?? 'Student'}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500">
                              {stu?.studentId ?? '—'} · {stu?.course ?? '—'}
                            </p>
                          </div>
                        </div>
                        <JoiningStatusBadge status={item.joiningStatus} />
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs">
                        <div>
                          <p className="text-[11px] text-slate-500">Company</p>
                          <p className="font-semibold text-slate-900 truncate">
                            {comp?.name ?? 'Partner'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-500">Compensation</p>
                          <p className="font-mono font-semibold text-slate-900">
                            {formatCompensationDisplay(item)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-500">Designation</p>
                          <p className="font-medium text-slate-800 truncate">
                            {item.designation}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-500">Placed Date</p>
                          <p className="font-mono text-slate-700">
                            {formatIsoDateDisplay(item.placementDate)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => workspace.openDetails(item, 'overview')}
                          className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => workspace.openUpdateJoining(item)}
                          className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                        >
                          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Joining</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => workspace.openEditPlacement(item)}
                          aria-label={`Edit placement for ${stu?.fullName ?? item.placementCode}`}
                          className="min-h-[36px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <TablePagination
                currentPage={paginated.currentPage}
                totalPages={paginated.totalPages}
                totalItems={paginated.totalItems}
                startIndex={paginated.startIndex}
                endIndex={paginated.endIndex}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            </>
          )}
        </section>
      </div>

      {workspace.modals}
    </AdminLayout>
  );
}
