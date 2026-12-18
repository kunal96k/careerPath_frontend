import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Building2,
  Download,
  Eye,
  IndianRupee,
  Info,
  Percent,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StudentQuickProfileModal } from '../../components/admin/applications/ApplicationSharedComponents';
import {
  JoiningStatusBadge,
  PlacementStatusBadge,
} from '../../components/admin/placements/PlacementSharedComponents';
import { usePlacementWorkspace } from '../../components/admin/placements/PlacementWorkspaceKit';
import {
  ReportChartCard,
  ReportDonutChart,
  ReportErrorBanner,
  ReportFilterCard,
  ReportKpiGrid,
  ReportLoadingState,
  ReportMonthlyBarChart,
  ReportPeriodBanner,
  ReportsPageHeader,
  type ReportKpiItem,
} from '../../components/admin/reports/ReportsSharedComponents';
import {
  TablePagination,
  ToastBanner,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAuth } from '../../context/AuthContext';
import {
  ACADEMIC_YEAR_OPTIONS,
  JOINING_STATUS_OPTIONS,
  PLACEMENT_STATUS_OPTIONS,
  type AcademicYear,
  type JoiningStatus,
  type PlacementStatus,
} from '../../data/adminPlacementsMockData';
import type { AdminStudentRecord } from '../../data/adminStudentsMockData';
import {
  adminReportsApi,
  type PlacementReportResponseDto,
  type PlacementReportRowDto,
  type ReportFilterOptionsDto,
} from '../../utils/adminReportsApi';
import {
  describeReportingPeriod,
  type CtcRangeFilter,
  type PlacementReportFilters,
  type ReportDateRange,
} from '../../utils/adminReportsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';
import {
  triggerReportDownload,
  type ReportExportFormat,
  type ReportExportPayload,
} from '../../utils/reportExportHelpers';
import { adminStudentsApi, runWithAdminToken } from '../../utils/studentApi';

const DEFAULT_FILTERS: PlacementReportFilters = {
  academicYear: 'All',
  dateRange: 'All',
  course: 'All',
  batch: 'All',
  companyId: 'All',
  designation: '',
  placementStatus: 'All',
  joiningStatus: 'All',
  ctcRange: 'All',
};

const DATE_RANGE_OPTIONS: ReportDateRange[] = [
  'All',
  'Last 30 Days',
  'Last 90 Days',
  'Last 6 Months',
  'This Year',
];

const CTC_RANGE_OPTIONS: CtcRangeFilter[] = [
  'All',
  'Under 6 LPA',
  '6-8 LPA',
  '8-10 LPA',
  '10+ LPA',
  'Monthly / Stipend',
];

export function AdminPlacementReports() {
  const navigate = useNavigate();
  const {
    placements,
    companies,
    lookups,
    toast,
    setToast,
    openDetails,
    openStudentProfile,
    modals,
  } = usePlacementWorkspace();
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;

  const [draftFilters, setDraftFilters] = useState<PlacementReportFilters>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<PlacementReportFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [fallbackStudent, setFallbackStudent] = useState<AdminStudentRecord | null>(null);
  const [filterOptions, setFilterOptions] = useState<ReportFilterOptionsDto | null>(null);
  const [reportData, setReportData] = useState<PlacementReportResponseDto | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(true);
  const [reportError, setReportError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const placementsById = useMemo(
    () => new Map(placements.map((p) => [p.id, p])),
    [placements]
  );

  const withAdminToken = useCallback(
    async <T,>(action: (token: string) => Promise<T>): Promise<T> => {
      return runWithAdminToken(
        {
          authenticatedUser,
          currentToken: adminTokenRef.current,
          setAdminToken,
        },
        action
      );
    },
    [authenticatedUser, setAdminToken]
  );

  useEffect(() => {
    if (isRestoringSession) return;
    let cancelled = false;
    withAdminToken((token) => adminReportsApi.getFilterOptions(token))
      .then((opts) => {
        if (!cancelled) setFilterOptions(opts);
      })
      .catch(() => {
        // Fallback options stay active until retry
      });
    return () => {
      cancelled = true;
    };
  }, [isRestoringSession, withAdminToken, refreshTick]);

  useEffect(() => {
    if (isRestoringSession) return;
    let cancelled = false;
    setIsLoadingReport(true);
    setReportError(null);
    withAdminToken((token) => adminReportsApi.getPlacementReport(token, appliedFilters))
      .then((res) => {
        if (!cancelled) setReportData(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setReportError(
            err instanceof Error ? err.message : 'Unable to load placement analytics report.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingReport(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isRestoringSession, withAdminToken, appliedFilters, refreshTick]);

  const hasPendingChanges = useMemo(
    () => JSON.stringify(draftFilters) !== JSON.stringify(appliedFilters),
    [draftFilters, appliedFilters]
  );

  const hasActiveFilters = useMemo(
    () => JSON.stringify(appliedFilters) !== JSON.stringify(DEFAULT_FILTERS),
    [appliedFilters]
  );

  const reportRows = reportData?.rows ?? [];
  const bundle = useMemo(
    () =>
      reportData ?? {
        stats: {
          totalEligibleStudents: 0,
          placedStudents: 0,
          placementPercentage: 0,
          companiesHiring: 0,
          averageAnnualCtcLpa: 0,
          highestAnnualCtcLpa: 0,
        },
        monthlyTrends: [],
        coursePerformance: [],
        batchPerformance: [],
        companyHiring: [],
        salaryAnalysis: {
          annualCtcCount: 0,
          nonAnnualCount: 0,
          averageCtcLpa: 0,
          highestCtcLpa: 0,
          lowestCtcLpa: 0,
          bands: [],
        },
        statusBreakdown: [],
      },
    [reportData]
  );

  const paged = useMemo(
    () => paginateItems(reportRows, page, pageSize),
    [reportRows, page, pageSize]
  );

  const reportingPeriod =
    reportData?.reportingPeriod ??
    describeReportingPeriod(appliedFilters.academicYear, appliedFilters.dateRange);

  const companyOptions = useMemo(() => {
    if (filterOptions?.companies) return filterOptions.companies;
    return companies.map((c) => ({ id: c.id, name: c.name }));
  }, [filterOptions, companies]);

  const appliedFiltersText = useMemo(() => {
    const parts: string[] = [];
    if (appliedFilters.course !== 'All') parts.push(`Course: ${appliedFilters.course}`);
    if (appliedFilters.batch !== 'All') parts.push(`Batch: ${appliedFilters.batch}`);
    if (appliedFilters.companyId !== 'All') {
      const compName =
        companyOptions.find((c) => c.id === appliedFilters.companyId)?.name ??
        lookups.companiesById.get(appliedFilters.companyId)?.name ??
        'Selected';
      parts.push(`Company: ${compName}`);
    }
    if (appliedFilters.designation.trim()) {
      parts.push(`Designation: "${appliedFilters.designation.trim()}"`);
    }
    if (appliedFilters.placementStatus !== 'All') {
      parts.push(`Status: ${appliedFilters.placementStatus}`);
    }
    if (appliedFilters.joiningStatus !== 'All') {
      parts.push(`Joining: ${appliedFilters.joiningStatus}`);
    }
    if (appliedFilters.ctcRange !== 'All') {
      parts.push(`Package: ${appliedFilters.ctcRange}`);
    }
    return parts.length > 0 ? parts.join(', ') : 'All Placements';
  }, [appliedFilters, companyOptions, lookups.companiesById]);

  const handleOpenPlacementDetails = (row: PlacementReportRowDto) => {
    const existing = placementsById.get(row.id);
    if (existing) {
      openDetails(existing);
      return;
    }
    setToast({
      type: 'info',
      message: `Placement record ${row.placementCode} is outside the active cache. Refresh Placements if recently added.`,
    });
  };

  const handleOpenPlacementStudent = async (row: PlacementReportRowDto) => {
    const existingPlacement = placementsById.get(row.id);
    if (existingPlacement && lookups.studentsById.get(row.studentRecordId)) {
      openStudentProfile(existingPlacement);
      return;
    }
    const cachedStudent = lookups.studentsById.get(row.studentRecordId);
    if (cachedStudent) {
      setFallbackStudent(cachedStudent);
      return;
    }
    try {
      const full = await withAdminToken((token) =>
        adminStudentsApi.getStudent(token, row.studentRecordId)
      );
      setFallbackStudent(full);
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load student profile details.',
      });
    }
  };

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleResetFilters = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const trendPoints = useMemo(
    () =>
      bundle.monthlyTrends.map((pt) => ({
        monthKey: pt.monthKey,
        monthLabel: pt.monthLabel,
        count: pt.currentYearCount,
        previousCount: pt.previousYearCount,
      })),
    [bundle.monthlyTrends]
  );

  const buildExportPayload = (): ReportExportPayload => ({
    fileBaseName: 'careerpath-placement-report',
    reportTitle: 'Placement Reports & Salary Analytics',
    reportingPeriod,
    appliedFilters: appliedFiltersText,
    generatedDate: reportData?.generatedAtDisplay ?? 'Live sync',
    summaryMetrics: [
      { label: 'Total Eligible Students', value: String(bundle.stats.totalEligibleStudents) },
      { label: 'Placed Students', value: String(bundle.stats.placedStudents) },
      { label: 'Placement Percentage', value: `${bundle.stats.placementPercentage}%` },
      { label: 'Companies Hiring', value: String(bundle.stats.companiesHiring) },
      {
        label: 'Average Annual CTC',
        value:
          bundle.stats.averageAnnualCtcLpa > 0
            ? `₹${bundle.stats.averageAnnualCtcLpa.toFixed(1)} LPA`
            : '—',
      },
      {
        label: 'Highest Annual CTC',
        value:
          bundle.stats.highestAnnualCtcLpa > 0
            ? `₹${bundle.stats.highestAnnualCtcLpa.toFixed(1)} LPA`
            : '—',
      },
    ],
    columns: [
      'Student Name',
      'Student ID',
      'Course',
      'Batch',
      'Company',
      'Designation',
      'Package',
      'Placement Date',
      'Placement Status',
      'Joining Status',
    ],
    rows: reportRows.map((p) => [
      p.studentName,
      p.studentCode,
      p.course,
      p.batch,
      p.companyName,
      p.designation,
      p.packageDisplay,
      formatIsoDateDisplay(p.placementDate),
      p.placementStatus,
      p.joiningStatus,
    ]),
  });

  const handleExport = (format: ReportExportFormat) => {
    const fileName = triggerReportDownload(buildExportPayload(), format);
    setToast({
      type: 'success',
      message: `Exported Placement Report as "${fileName}" (${reportRows.length} records).`,
    });
  };

  const kpiItems: ReportKpiItem[] = [
    {
      id: 'pl-eligible',
      label: 'Eligible Students',
      value: bundle.stats.totalEligibleStudents.toLocaleString(),
      caption: 'Scoped cohort size',
      icon: Users,
      tone: 'slate',
    },
    {
      id: 'pl-placed',
      label: 'Placed Students',
      value: bundle.stats.placedStudents.toLocaleString(),
      caption: 'Verified outcomes',
      icon: Award,
      tone: 'emerald',
    },
    {
      id: 'pl-pct',
      label: 'Placement Rate',
      value: `${bundle.stats.placementPercentage}%`,
      caption: 'Verified / eligible',
      icon: Percent,
      tone: 'blue',
    },
    {
      id: 'pl-companies',
      label: 'Companies Hiring',
      value: bundle.stats.companiesHiring.toLocaleString(),
      caption: 'Distinct recruiters',
      icon: Building2,
      tone: 'indigo',
    },
    {
      id: 'pl-avg',
      label: 'Average Annual CTC',
      value:
        bundle.stats.averageAnnualCtcLpa > 0
          ? `₹${bundle.stats.averageAnnualCtcLpa.toFixed(1)} LPA`
          : '—',
      caption: 'Annual CTC offers only',
      icon: IndianRupee,
      tone: 'amber',
    },
    {
      id: 'pl-high',
      label: 'Highest Annual CTC',
      value:
        bundle.stats.highestAnnualCtcLpa > 0
          ? `₹${bundle.stats.highestAnnualCtcLpa.toFixed(1)} LPA`
          : '—',
      caption: 'Top annual package',
      icon: TrendingUp,
      tone: 'emerald',
    },
  ];

  return (
    <AdminLayout pageTitle="Placement Reports" breadcrumbLabel="Reports & Analytics">
      <div className="space-y-5">
        <ReportsPageHeader
          title="Placement Reports"
          description="Evaluate institute placement rates, course and batch outcomes, company hiring volume, and Annual CTC salary bands."
          onExport={handleExport}
          exportDisabled={reportRows.length === 0}
          lastUpdated={reportData?.generatedAtDisplay}
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        {reportError && (
          <ReportErrorBanner
            message={reportError}
            onRetry={() => setRefreshTick((v) => v + 1)}
          />
        )}

        <ReportFilterCard
          ariaLabel="Filter placement report"
          hasPendingChanges={hasPendingChanges}
          hasActiveFilters={hasActiveFilters}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
        >
          <select
            aria-label="Filter by academic year"
            value={draftFilters.academicYear}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                academicYear: e.target.value as 'All' | AcademicYear,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Academic Years</option>
            {(filterOptions?.academicYears ?? ACADEMIC_YEAR_OPTIONS).map((ay) => (
              <option key={ay} value={ay}>
                AY {ay}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by date range"
            value={draftFilters.dateRange}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                dateRange: e.target.value as ReportDateRange,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            {DATE_RANGE_OPTIONS.map((dr) => (
              <option key={dr} value={dr}>
                {dr === 'All' ? 'All Dates' : dr}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by course"
            value={draftFilters.course}
            onChange={(e) => setDraftFilters((p) => ({ ...p, course: e.target.value }))}
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Courses</option>
            {(filterOptions?.courses ?? []).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by batch"
            value={draftFilters.batch}
            onChange={(e) => setDraftFilters((p) => ({ ...p, batch: e.target.value }))}
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Batches</option>
            {(filterOptions?.batches ?? []).map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by company"
            value={draftFilters.companyId}
            onChange={(e) => setDraftFilters((p) => ({ ...p, companyId: e.target.value }))}
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Companies</option>
            {companyOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            aria-label="Filter by designation"
            value={draftFilters.designation}
            onChange={(e) => setDraftFilters((p) => ({ ...p, designation: e.target.value }))}
            placeholder="Filter by designation..."
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />

          <select
            aria-label="Filter by placement status"
            value={draftFilters.placementStatus}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                placementStatus: e.target.value as 'All' | PlacementStatus,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Placement Statuses</option>
            {PLACEMENT_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by joining status"
            value={draftFilters.joiningStatus}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                joiningStatus: e.target.value as 'All' | JoiningStatus,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Joining Statuses</option>
            {JOINING_STATUS_OPTIONS.map((js) => (
              <option key={js} value={js}>
                Joining: {js}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by CTC range"
            value={draftFilters.ctcRange}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                ctcRange: e.target.value as CtcRangeFilter,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            {CTC_RANGE_OPTIONS.map((range) => (
              <option key={range} value={range}>
                {range === 'All' ? 'All CTC / Compensation Ranges' : range}
              </option>
            ))}
          </select>
        </ReportFilterCard>

        <ReportPeriodBanner
          reportingPeriod={reportingPeriod}
          appliedFiltersText={appliedFiltersText}
          recordCountLabel={`${reportRows.length} placement record${reportRows.length === 1 ? '' : 's'} matched`}
        />

        <ReportKpiGrid items={kpiItems} ariaLabel="Placement report summary metrics" />

        {isLoadingReport && !reportData ? (
          <ReportLoadingState label="Loading live placement analytics..." />
        ) : reportRows.length === 0 ? (
          <section className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center space-y-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              No placement records match the selected filters
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Adjust your academic year, course, company, status, or CTC range filters and click Apply Filters.
            </p>
            <PrimaryButton type="button" variant="brand" fullWidth={false} onClick={handleResetFilters}>
              Reset Filters
            </PrimaryButton>
          </section>
        ) : (
          <>
            {/* Analytics A & F */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ReportChartCard
                title="A. Placement Trends"
                subtitle={reportData?.trendSubtitle ?? 'Monthly verified placements'}
              >
                <ReportMonthlyBarChart
                  points={trendPoints}
                  currentLabel={reportData?.currentYearLabel ?? 'Current AY'}
                  previousLabel={reportData?.previousYearLabel ?? 'Previous AY'}
                  barColor="#10B981"
                />
              </ReportChartCard>

              <ReportChartCard
                title="F. Placement Status Distribution"
                subtitle="Exact breakdown across all 6 placement lifecycle statuses"
              >
                <ReportDonutChart
                  rows={bundle.statusBreakdown}
                  centerLabel="Records"
                  centerValue={String(reportRows.length)}
                />
              </ReportChartCard>
            </div>

            {/* Analytics B & C */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ReportChartCard
                title="B. Course-wise Placement Performance"
                subtitle="Eligible vs placed students and placement percentage by course"
              >
                <div className="space-y-3">
                  {bundle.coursePerformance.map((row) => (
                    <div key={row.course} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-800 truncate">{row.course}</span>
                        <span className="font-mono text-[11px] font-semibold text-slate-700 shrink-0 tabular-nums">
                          {row.placedStudents}/{row.eligibleStudents} ({row.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${Math.max(4, row.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </ReportChartCard>

              <ReportChartCard
                title="C. Batch-wise Placement Performance"
                subtitle="Cohort placement velocity across active batches"
              >
                <div className="space-y-3">
                  {bundle.batchPerformance.map((row) => (
                    <div key={row.batch} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-800">{row.batch}</span>
                        <span className="font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                          {row.placedStudents}/{row.eligibleStudents} placed ({row.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#2563EB]"
                          style={{ width: `${Math.max(4, row.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </ReportChartCard>
            </div>

            {/* Analytics D & E */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ReportChartCard
                title="D. Company-wise Hiring"
                subtitle="Students hired, roles offered, and hiring share by partner"
              >
                <div className="space-y-2.5">
                  {bundle.companyHiring.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      No verified hiring records in this filtered slice.
                    </p>
                  ) : (
                    bundle.companyHiring.map((comp) => (
                      <div
                        key={comp.companyId}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {comp.companyName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {comp.roles.join(', ')}
                          </p>
                        </div>
                        <div className="text-right font-mono text-[11px] shrink-0 tabular-nums">
                          <p className="font-bold text-slate-900">
                            {comp.hiredCount} hired
                          </p>
                          <p className="text-emerald-700">
                            {comp.contributionPercent}% share
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ReportChartCard>

              <ReportChartCard
                title="E. Salary Package Analysis"
                subtitle="Annual CTC distribution strictly separated from monthly / internship stipends"
              >
                <div className="space-y-3.5">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-2.5 text-center">
                      <p className="text-[10px] font-semibold uppercase text-emerald-700">
                        Highest CTC
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                        {bundle.salaryAnalysis.highestCtcLpa > 0
                          ? `₹${bundle.salaryAnalysis.highestCtcLpa.toFixed(1)} LPA`
                          : '—'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-2.5 text-center">
                      <p className="text-[10px] font-semibold uppercase text-[#2563EB]">
                        Average CTC
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                        {bundle.salaryAnalysis.averageCtcLpa > 0
                          ? `₹${bundle.salaryAnalysis.averageCtcLpa.toFixed(1)} LPA`
                          : '—'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                      <p className="text-[10px] font-semibold uppercase text-slate-600">
                        Lowest CTC
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                        {bundle.salaryAnalysis.lowestCtcLpa > 0
                          ? `₹${bundle.salaryAnalysis.lowestCtcLpa.toFixed(1)} LPA`
                          : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {bundle.salaryAnalysis.bands.map((band) => (
                      <div key={band.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">{band.label}</span>
                          <span className="font-mono text-[11px] font-semibold text-slate-900 tabular-nums">
                            {band.count} ({band.percentage}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{ width: `${Math.max(3, band.percentage)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-start gap-2 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-[11px] text-slate-600">
                    <Info className="h-3.5 w-3.5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Calculated from{' '}
                      <strong>{bundle.salaryAnalysis.annualCtcCount}</strong> verified Annual CTC
                      offers.{' '}
                      {bundle.salaryAnalysis.nonAnnualCount > 0 ? (
                        <>
                          <strong>{bundle.salaryAnalysis.nonAnnualCount}</strong> monthly
                          salary / internship stipend record(s) are tracked separately and never
                          averaged into Annual LPA.
                        </>
                      ) : (
                        'Monthly salary and internship stipends are always excluded from Annual LPA averages.'
                      )}
                    </span>
                  </div>
                </div>
              </ReportChartCard>
            </div>

            {/* Placement Report Data Table */}
            <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-3.5">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    Placement Report Details
                  </h3>
                  <p className="text-xs text-slate-500">
                    Verified and tracked placement records matching active report filters.
                  </p>
                </div>
                <PrimaryButton
                  type="button"
                  variant="secondary"
                  fullWidth={false}
                  leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => handleExport('csv')}
                  className="min-h-[34px] text-xs"
                >
                  Export Filtered Data
                </PrimaryButton>
              </div>

              <div className="hidden lg:block w-full overflow-x-auto table-scroll-x">
                <table className="w-full min-w-[960px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                      <th className="py-2.5 px-3">Student</th>
                      <th className="py-2.5 px-2.5">Course / Batch</th>
                      <th className="py-2.5 px-2.5">Company &amp; Role</th>
                      <th className="py-2.5 px-2.5">Package</th>
                      <th className="py-2.5 px-2.5">Placed On</th>
                      <th className="py-2.5 px-2.5">Status</th>
                      <th className="py-2.5 px-2.5">Joining</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paged.pageItems.map((item: PlacementReportRowDto) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-900 truncate max-w-[135px]">
                            {item.studentName}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500">
                            {item.studentCode}
                          </p>
                        </td>
                        <td className="py-2.5 px-2.5">
                          <p className="text-slate-700 truncate max-w-[140px]">
                            {item.course}
                          </p>
                          <p className="text-[10px] text-slate-500">{item.batch}</p>
                        </td>
                        <td className="py-2.5 px-2.5">
                          <p className="font-semibold text-slate-900 truncate max-w-[155px]">
                            {item.companyName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate max-w-[155px]">
                            {item.designation}
                          </p>
                        </td>
                        <td className="py-2.5 px-2.5 font-mono text-[11px] font-semibold text-slate-900 whitespace-nowrap">
                          {item.packageDisplay}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                          {formatIsoDateDisplay(item.placementDate)}
                        </td>
                        <td className="py-2.5 px-2.5">
                          <PlacementStatusBadge status={item.placementStatus} />
                        </td>
                        <td className="py-2.5 px-2.5">
                          <JoiningStatusBadge status={item.joiningStatus} />
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenPlacementDetails(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <Eye className="h-3 w-3" aria-hidden="true" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenPlacementStudent(item)}
                              title="View Student Profile"
                              aria-label={`View student profile for ${item.studentName}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              <User className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="lg:hidden divide-y divide-slate-100">
                {paged.pageItems.map((item: PlacementReportRowDto) => (
                  <div key={item.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {item.studentName}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {item.companyName} · {item.designation}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-700 shrink-0">
                        {item.packageDisplay}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PlacementStatusBadge status={item.placementStatus} />
                      <JoiningStatusBadge status={item.joiningStatus} />
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                      <span className="font-mono text-[11px] text-slate-500">
                        {formatIsoDateDisplay(item.placementDate)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenPlacementDetails(item)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                          View Placement
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenPlacementStudent(item)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                          Student
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <TablePagination
                currentPage={paged.currentPage}
                totalPages={paged.totalPages}
                totalItems={paged.totalItems}
                startIndex={paged.startIndex}
                endIndex={paged.endIndex}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            </section>
          </>
        )}
      </div>

      {modals}

      <StudentQuickProfileModal
        student={fallbackStudent}
        onClose={() => setFallbackStudent(null)}
        onOpenFullProfiles={() => navigate('/admin/students/profiles')}
      />
    </AdminLayout>
  );
}
