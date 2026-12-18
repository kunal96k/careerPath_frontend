import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Download,
  Eye,
  Gauge,
  ShieldCheck,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StudentQuickProfileModal } from '../../components/admin/applications/ApplicationSharedComponents';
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
  AccountStatusBadge,
  StudentAvatar,
  TablePagination,
  ToastBanner,
  VerificationStatusBadge,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import { useAuth } from '../../context/AuthContext';
import {
  ACADEMIC_YEAR_OPTIONS,
  type AcademicYear,
} from '../../data/adminPlacementsMockData';
import {
  type AdminStudentRecord,
  type StudentAccountStatus,
  type StudentVerificationStatus,
} from '../../data/adminStudentsMockData';
import {
  adminReportsApi,
  type ReportFilterOptionsDto,
  type StudentReportResponseDto,
  type StudentReportRowDto,
} from '../../utils/adminReportsApi';
import {
  describeReportingPeriod,
  type ProfileCompletionFilter,
  type ReportDateRange,
  type StudentReportFilters,
} from '../../utils/adminReportsHelpers';
import {
  deriveStudentInitials,
  formatIsoDateDisplay,
  paginateItems,
} from '../../utils/adminStudentsHelpers';
import {
  triggerReportDownload,
  type ReportExportFormat,
  type ReportExportPayload,
} from '../../utils/reportExportHelpers';
import { adminStudentsApi, runWithAdminToken } from '../../utils/studentApi';

const DEFAULT_FILTERS: StudentReportFilters = {
  academicYear: 'All',
  dateRange: 'All',
  course: 'All',
  batch: 'All',
  verificationStatus: 'All',
  accountStatus: 'All',
  profileCompletion: 'All',
};

const DATE_RANGE_OPTIONS: ReportDateRange[] = [
  'All',
  'Last 30 Days',
  'Last 90 Days',
  'Last 6 Months',
  'This Year',
];

const VERIFICATION_OPTIONS: StudentVerificationStatus[] = [
  'Verified',
  'Pending',
  'Under Review',
  'Rejected',
];

function describeFilters(f: StudentReportFilters): string {
  const parts: string[] = [];
  if (f.course !== 'All') parts.push(`Course: ${f.course}`);
  if (f.batch !== 'All') parts.push(`Batch: ${f.batch}`);
  if (f.verificationStatus !== 'All') parts.push(`Verification: ${f.verificationStatus}`);
  if (f.accountStatus !== 'All') parts.push(`Account: ${f.accountStatus}`);
  if (f.profileCompletion !== 'All') parts.push(`Profile: ${f.profileCompletion}`);
  return parts.length > 0 ? parts.join(', ') : 'All Students (No narrow filters)';
}

export function AdminStudentReports() {
  const navigate = useNavigate();
  const { students } = useAdminStudents();
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;

  const [draftFilters, setDraftFilters] = useState<StudentReportFilters>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<StudentReportFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [profileStudent, setProfileStudent] = useState<AdminStudentRecord | null>(null);
  const [filterOptions, setFilterOptions] = useState<ReportFilterOptionsDto | null>(null);
  const [reportData, setReportData] = useState<StudentReportResponseDto | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(true);
  const [reportError, setReportError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const studentsById = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);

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
        // Non-fatal: filter dropdowns retain empty fallback until manual retry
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
    withAdminToken((token) => adminReportsApi.getStudentReport(token, appliedFilters))
      .then((res) => {
        if (!cancelled) {
          setReportData(res);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setReportError(
            err instanceof Error ? err.message : 'Unable to load student analytics report.'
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
  const stats = reportData?.stats ?? {
    totalStudents: 0,
    activeStudents: 0,
    verifiedStudents: 0,
    pendingVerification: 0,
    inactiveStudents: 0,
    averageProfileCompletion: 0,
  };
  const registrationTrends = reportData?.registrationTrends ?? { points: [], growthPercent: 0 };
  const courseDistribution = reportData?.courseDistribution ?? [];
  const batchDistribution = reportData?.batchDistribution ?? [];
  const verificationAnalysis = reportData?.verificationAnalysis ?? [];
  const profileCompletionAnalysis = reportData?.profileCompletionAnalysis ?? [];

  const paged = useMemo(
    () => paginateItems(reportRows, page, pageSize),
    [reportRows, page, pageSize]
  );

  const reportingPeriod =
    reportData?.reportingPeriod ??
    describeReportingPeriod(appliedFilters.academicYear, appliedFilters.dateRange);
  const appliedFiltersText = describeFilters(appliedFilters);

  const handleOpenStudentProfile = async (row: StudentReportRowDto) => {
    const cached = studentsById.get(row.id);
    if (cached) {
      setProfileStudent(cached);
      return;
    }
    try {
      const full = await withAdminToken((token) => adminStudentsApi.getStudent(token, row.id));
      setProfileStudent(full);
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

  const buildExportPayload = (): ReportExportPayload => ({
    fileBaseName: 'careerpath-student-report',
    reportTitle: 'Student Reports & Analytics',
    reportingPeriod,
    appliedFilters: appliedFiltersText,
    generatedDate: reportData?.generatedAtDisplay ?? 'Live sync',
    summaryMetrics: [
      { label: 'Total Students', value: String(stats.totalStudents) },
      { label: 'Active Students', value: String(stats.activeStudents) },
      { label: 'Verified Students', value: String(stats.verifiedStudents) },
      { label: 'Pending Verification', value: String(stats.pendingVerification) },
      { label: 'Inactive Students', value: String(stats.inactiveStudents) },
      { label: 'Average Profile Completion', value: `${stats.averageProfileCompletion}%` },
    ],
    columns: [
      'Student Name',
      'Student ID',
      'Course',
      'Batch',
      'Registration Date',
      'Verification Status',
      'Account Status',
      'Profile Completion',
    ],
    rows: reportRows.map((s) => [
      s.fullName,
      s.studentId,
      s.course,
      s.batch,
      formatIsoDateDisplay(s.registrationDate),
      s.verificationStatus,
      s.accountStatus,
      `${s.profileCompletion}%`,
    ]),
  });

  const handleExport = (format: ReportExportFormat) => {
    const fileName = triggerReportDownload(buildExportPayload(), format);
    setToast({
      type: 'success',
      message: `Exported Student Report as "${fileName}" (${reportRows.length} records).`,
    });
  };

  const kpiItems: ReportKpiItem[] = [
    {
      id: 'total-students',
      label: 'Total Students',
      value: stats.totalStudents.toLocaleString(),
      caption: 'In selected period',
      icon: Users,
      tone: 'blue',
    },
    {
      id: 'active-students',
      label: 'Active Students',
      value: stats.activeStudents.toLocaleString(),
      caption: 'Eligible for portal access',
      icon: UserCheck,
      tone: 'emerald',
    },
    {
      id: 'verified-students',
      label: 'Verified Students',
      value: stats.verifiedStudents.toLocaleString(),
      caption: 'Documents approved',
      icon: ShieldCheck,
      tone: 'indigo',
    },
    {
      id: 'pending-verification',
      label: 'Pending Verification',
      value: stats.pendingVerification.toLocaleString(),
      caption: 'Awaiting review queue',
      icon: Clock,
      tone: 'amber',
    },
    {
      id: 'inactive-students',
      label: 'Inactive Students',
      value: stats.inactiveStudents.toLocaleString(),
      caption: 'Suspended or deactivated',
      icon: UserX,
      tone: 'rose',
    },
    {
      id: 'avg-completion',
      label: 'Avg Profile Completion',
      value: `${stats.averageProfileCompletion}%`,
      caption: 'Across filtered cohort',
      icon: Gauge,
      tone: 'slate',
    },
  ];

  return (
    <AdminLayout pageTitle="Student Reports" breadcrumbLabel="Reports & Analytics">
      <div className="space-y-5">
        <ReportsPageHeader
          title="Student Reports"
          description="Analyze student registrations, course and batch enrollment, verification readiness, and profile completeness."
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
          ariaLabel="Filter student report"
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
            aria-label="Filter by verification status"
            value={draftFilters.verificationStatus}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                verificationStatus: e.target.value as 'All' | StudentVerificationStatus,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Verification Statuses</option>
            {VERIFICATION_OPTIONS.map((vs) => (
              <option key={vs} value={vs}>
                {vs}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by account status"
            value={draftFilters.accountStatus}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                accountStatus: e.target.value as 'All' | StudentAccountStatus,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Account Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            aria-label="Filter by profile completion"
            value={draftFilters.profileCompletion}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                profileCompletion: e.target.value as ProfileCompletionFilter,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Profile Completion Bands</option>
            <option value="Complete">Complete (90–100%)</option>
            <option value="Partial">Partially Completed (60–89%)</option>
            <option value="Incomplete">Incomplete (&lt;60%)</option>
          </select>
        </ReportFilterCard>

        <ReportPeriodBanner
          reportingPeriod={reportingPeriod}
          appliedFiltersText={appliedFiltersText}
          recordCountLabel={`${reportRows.length} student${reportRows.length === 1 ? '' : 's'} matched`}
        />

        <ReportKpiGrid items={kpiItems} ariaLabel="Student report summary metrics" />

        {isLoadingReport && !reportData ? (
          <ReportLoadingState label="Loading live student analytics..." />
        ) : reportRows.length === 0 ? (
          <section className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center space-y-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              No student report records match the selected filters
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Adjust your academic year, course, batch, or verification filters and click Apply Filters.
            </p>
            <PrimaryButton type="button" variant="brand" fullWidth={false} onClick={handleResetFilters}>
              Reset Filters
            </PrimaryButton>
          </section>
        ) : (
          <>
            {/* Analytics Sections A & D */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ReportChartCard
                title="A. Student Registration Trends"
                subtitle={reportData?.trendSubtitle ?? 'Monthly new student registrations'}
              >
                <ReportMonthlyBarChart
                  points={registrationTrends.points}
                  currentLabel={reportData?.currentSeriesLabel ?? 'Registrations'}
                  previousLabel={reportData?.previousSeriesLabel ?? 'Prior Year'}
                  growthPercent={registrationTrends.growthPercent}
                  barColor="#2563EB"
                />
              </ReportChartCard>

              <ReportChartCard
                title="D. Student Verification Analysis"
                subtitle="Distribution across Verified, Pending, Under Review, and Rejected states"
              >
                <ReportDonutChart
                  rows={verificationAnalysis}
                  centerLabel="Verified"
                  centerValue={`${
                    stats.totalStudents > 0
                      ? Math.round((stats.verifiedStudents / stats.totalStudents) * 100)
                      : 0
                  }%`}
                />
              </ReportChartCard>
            </div>

            {/* Analytics Sections B, C & E */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <ReportChartCard
                title="B. Course-wise Distribution"
                subtitle="Students enrolled per technical track"
              >
                <div className="space-y-3">
                  {courseDistribution.map((row) => (
                    <div key={row.label} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-700 truncate">{row.label}</span>
                        <span className="font-mono font-semibold text-slate-900 shrink-0 tabular-nums">
                          {row.count} ({row.percentage}%)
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

              <ReportChartCard
                title="C. Batch-wise Distribution"
                subtitle="Total, active, and inactive counts per cohort"
              >
                <div className="space-y-2.5">
                  {batchDistribution.map((row) => (
                    <div
                      key={row.batch}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-slate-800 truncate">{row.batch}</span>
                      <div className="flex items-center gap-2 font-mono text-[11px] shrink-0 tabular-nums">
                        <span className="font-bold text-slate-900">{row.total} total</span>
                        <span className="text-emerald-700">{row.active} act</span>
                        <span className="text-rose-600">{row.inactive} inact</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ReportChartCard>

              <ReportChartCard
                title="E. Profile Completion Analysis"
                subtitle="Placement readiness across student profiles"
              >
                <div className="space-y-3.5">
                  {profileCompletionAnalysis.map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-700 truncate">{row.label}</span>
                        <span className="font-mono font-semibold text-slate-900 shrink-0 tabular-nums">
                          {row.count} ({row.percentage}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${row.barClass ?? 'bg-[#2563EB]'}`}
                          style={{ width: `${Math.max(4, row.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </ReportChartCard>
            </div>

            {/* Student Report Data Table */}
            <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-3.5">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    Student Report Details
                  </h3>
                  <p className="text-xs text-slate-500">
                    Filtered cohort records ready for profile inspection or spreadsheet export.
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

              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-3">Student</th>
                      <th className="py-2.5 px-2.5">Student ID</th>
                      <th className="py-2.5 px-2.5">Course</th>
                      <th className="py-2.5 px-2.5">Batch</th>
                      <th className="py-2.5 px-2.5">Registered</th>
                      <th className="py-2.5 px-2.5">Verification</th>
                      <th className="py-2.5 px-2.5">Account</th>
                      <th className="py-2.5 px-2.5">Completion</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paged.pageItems.map((stu) => {
                      const completion = stu.profileCompletion;
                      const cached = studentsById.get(stu.id);
                      return (
                        <tr key={stu.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2 min-w-0">
                              <StudentAvatar
                                fullName={stu.fullName}
                                initials={stu.initials || deriveStudentInitials(stu.firstName, stu.lastName)}
                                avatarTint={stu.avatarTint}
                                avatarUrl={cached?.avatarUrl}
                                size="sm"
                              />
                              <span className="font-semibold text-slate-900 truncate max-w-[140px]">
                                {stu.fullName}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {stu.studentId}
                          </td>
                          <td className="py-2.5 px-2.5 text-slate-700 max-w-[160px] truncate">
                            {stu.course}
                          </td>
                          <td className="py-2.5 px-2.5 text-slate-600 whitespace-nowrap">
                            {stu.batch}
                          </td>
                          <td className="py-2.5 px-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {formatIsoDateDisplay(stu.registrationDate)}
                          </td>
                          <td className="py-2.5 px-2.5">
                            <VerificationStatusBadge status={stu.verificationStatus} />
                          </td>
                          <td className="py-2.5 px-2.5">
                            <AccountStatusBadge status={stu.accountStatus} />
                          </td>
                          <td className="py-2.5 px-2.5">
                            <div className="flex items-center gap-1.5">
                              <div className="h-1.5 w-14 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    completion >= 90
                                      ? 'bg-emerald-500'
                                      : completion >= 60
                                        ? 'bg-amber-500'
                                        : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${completion}%` }}
                                />
                              </div>
                              <span className="font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                                {completion}%
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleOpenStudentProfile(stu)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <Eye className="h-3 w-3" aria-hidden="true" />
                              <span>View Student</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="lg:hidden divide-y divide-slate-100">
                {paged.pageItems.map((stu) => {
                  const completion = stu.profileCompletion;
                  const cached = studentsById.get(stu.id);
                  return (
                    <div key={stu.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <StudentAvatar
                            fullName={stu.fullName}
                            initials={stu.initials || deriveStudentInitials(stu.firstName, stu.lastName)}
                            avatarTint={stu.avatarTint}
                            avatarUrl={cached?.avatarUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {stu.fullName}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500">
                              {stu.studentId} · {stu.batch}
                            </p>
                          </div>
                        </div>
                        <VerificationStatusBadge status={stu.verificationStatus} />
                      </div>
                      <p className="text-xs text-slate-600">{stu.course}</p>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-slate-600">
                          Profile: <strong>{completion}%</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenStudentProfile(stu)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>View Student</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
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

      <StudentQuickProfileModal
        student={profileStudent}
        onClose={() => setProfileStudent(null)}
        onOpenFullProfiles={() => navigate('/admin/students/profiles')}
      />
    </AdminLayout>
  );
}
