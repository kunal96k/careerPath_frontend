import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Eye,
  FileSearch,
  Gift,
  User,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ApplicationDetailsModal } from '../../components/admin/applications/ApplicationDetailsModal';
import {
  ApplicationStatusBadge,
  StudentQuickProfileModal,
  SubmittedResumeModal,
} from '../../components/admin/applications/ApplicationSharedComponents';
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
import { useAdminApplications } from '../../context/AdminApplicationsContext';
import { useAdminCompanies } from '../../context/AdminCompaniesContext';
import { useAdminJobs } from '../../context/AdminJobsContext';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import { useAuth } from '../../context/AuthContext';
import {
  APPLICATION_STATUS_OPTIONS,
  type AdminApplicationStatus,
  type AdminManagedApplication,
} from '../../data/adminApplicationsMockData';
import {
  JOB_EMPLOYMENT_TYPES,
  type JobEmploymentType,
} from '../../data/adminJobsMockData';
import {
  ACADEMIC_YEAR_OPTIONS,
  type AcademicYear,
} from '../../data/adminPlacementsMockData';
import { type AdminStudentRecord } from '../../data/adminStudentsMockData';
import { adminApplicationsApi } from '../../utils/adminApplicationsApi';
import {
  adminReportsApi,
  type ApplicationReportResponseDto,
  type ApplicationReportRowDto,
  type ReportFilterOptionsDto,
} from '../../utils/adminReportsApi';
import {
  describeReportingPeriod,
  type ApplicationReportFilters,
  type ReportDateRange,
} from '../../utils/adminReportsHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';
import {
  triggerReportDownload,
  type ReportExportFormat,
  type ReportExportPayload,
} from '../../utils/reportExportHelpers';
import { adminStudentsApi, runWithAdminToken } from '../../utils/studentApi';

const DEFAULT_FILTERS: ApplicationReportFilters = {
  academicYear: 'All',
  dateRange: 'All',
  companyId: 'All',
  jobId: 'All',
  course: 'All',
  batch: 'All',
  status: 'All',
  employmentType: 'All',
};

const DATE_RANGE_OPTIONS: ReportDateRange[] = [
  'All',
  'Last 30 Days',
  'Last 90 Days',
  'Last 6 Months',
  'This Year',
];

export function AdminApplicationReports() {
  const navigate = useNavigate();
  const { applications, addInternalNote } = useAdminApplications();
  const { students } = useAdminStudents();
  const { companies } = useAdminCompanies();
  const { jobs } = useAdminJobs();
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;

  const [draftFilters, setDraftFilters] = useState<ApplicationReportFilters>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<ApplicationReportFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewAppId, setViewAppId] = useState<string | null>(null);
  const [fallbackViewApp, setFallbackViewApp] = useState<AdminManagedApplication | null>(null);
  const [resumeApp, setResumeApp] = useState<AdminManagedApplication | null>(null);
  const [profileStudent, setProfileStudent] = useState<AdminStudentRecord | null>(null);
  const [filterOptions, setFilterOptions] = useState<ReportFilterOptionsDto | null>(null);
  const [reportData, setReportData] = useState<ApplicationReportResponseDto | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(true);
  const [reportError, setReportError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const studentsById = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const companiesById = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const jobsById = useMemo(() => new Map(jobs.map((j) => [j.id, j])), [jobs]);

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
        // Fallback options stay active until manual retry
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
    withAdminToken((token) => adminReportsApi.getApplicationReport(token, appliedFilters))
      .then((res) => {
        if (!cancelled) setReportData(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setReportError(
            err instanceof Error ? err.message : 'Unable to load application analytics report.'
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
    total: 0,
    applied: 0,
    underReview: 0,
    shortlisted: 0,
    selected: 0,
    offered: 0,
    rejected: 0,
  };
  const statusBreakdown = reportData?.statusBreakdown ?? [];
  const monthlyTrends = reportData?.monthlyTrends ?? { points: [], growthPercent: 0 };
  const companyWise = reportData?.companyWise ?? [];
  const jobWise = reportData?.jobWise ?? [];
  const courseWise = reportData?.courseWise ?? [];
  const funnel = reportData?.funnel ?? [];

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

  const jobOptions = useMemo(() => {
    const base =
      filterOptions?.jobs ??
      jobs.map((j) => ({
        id: j.id,
        title: j.title,
        companyId: j.companyId,
        employmentType: j.employmentType,
      }));
    return draftFilters.companyId === 'All'
      ? base
      : base.filter((j) => j.companyId === draftFilters.companyId);
  }, [filterOptions, jobs, draftFilters.companyId]);

  const appliedFiltersText = useMemo(() => {
    const parts: string[] = [];
    if (appliedFilters.companyId !== 'All') {
      const name =
        companyOptions.find((c) => c.id === appliedFilters.companyId)?.name ??
        companiesById.get(appliedFilters.companyId)?.name ??
        'Selected';
      parts.push(`Company: ${name}`);
    }
    if (appliedFilters.jobId !== 'All') {
      const title =
        (filterOptions?.jobs ?? []).find((j) => j.id === appliedFilters.jobId)?.title ??
        jobsById.get(appliedFilters.jobId)?.title ??
        'Selected';
      parts.push(`Job: ${title}`);
    }
    if (appliedFilters.course !== 'All') parts.push(`Course: ${appliedFilters.course}`);
    if (appliedFilters.batch !== 'All') parts.push(`Batch: ${appliedFilters.batch}`);
    if (appliedFilters.status !== 'All') parts.push(`Status: ${appliedFilters.status}`);
    if (appliedFilters.employmentType !== 'All') {
      parts.push(`Type: ${appliedFilters.employmentType}`);
    }
    return parts.length > 0 ? parts.join(', ') : 'All Applications';
  }, [appliedFilters, companyOptions, filterOptions, companiesById, jobsById]);

  const handleOpenApplication = async (appId: string) => {
    const existing = applications.find((a) => a.id === appId);
    if (existing) {
      setFallbackViewApp(null);
      setViewAppId(appId);
      return;
    }
    try {
      const fetched = await withAdminToken((token) =>
        adminApplicationsApi.getApplication(token, appId)
      );
      setFallbackViewApp(fetched);
      setViewAppId(appId);
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load application details.',
      });
    }
  };

  const handleOpenStudentProfile = async (studentRecordId: string) => {
    const existing = studentsById.get(studentRecordId);
    if (existing) {
      setProfileStudent(existing);
      return;
    }
    try {
      const fetched = await withAdminToken((token) =>
        adminStudentsApi.getStudent(token, studentRecordId)
      );
      setProfileStudent(fetched);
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
    fileBaseName: 'careerpath-application-report',
    reportTitle: 'Application Reports & Recruitment Funnel',
    reportingPeriod,
    appliedFilters: appliedFiltersText,
    generatedDate: reportData?.generatedAtDisplay ?? 'Live sync',
    summaryMetrics: [
      { label: 'Total Applications', value: String(stats.total) },
      { label: 'Applied', value: String(stats.applied) },
      { label: 'Under Review', value: String(stats.underReview) },
      { label: 'Shortlisted', value: String(stats.shortlisted) },
      { label: 'Selected', value: String(stats.selected) },
      { label: 'Offered', value: String(stats.offered) },
      { label: 'Rejected', value: String(stats.rejected) },
    ],
    columns: [
      'Student Name',
      'Student ID',
      'Job Title',
      'Company',
      'Course',
      'Batch',
      'Applied Date',
      'Application Status',
      'Last Updated',
    ],
    rows: reportRows.map((app) => [
      app.studentName,
      app.studentCode,
      app.jobTitle,
      app.companyName,
      app.course,
      app.batch,
      formatIsoDateDisplay(app.appliedDate),
      app.status,
      formatIsoDateDisplay(app.lastUpdated),
    ]),
  });

  const handleExport = (format: ReportExportFormat) => {
    const fileName = triggerReportDownload(buildExportPayload(), format);
    setToast({
      type: 'success',
      message: `Exported Application Report as "${fileName}" (${reportRows.length} applications).`,
    });
  };

  const viewApp = viewAppId
    ? applications.find((a) => a.id === viewAppId) ?? fallbackViewApp
    : null;

  const kpiItems: ReportKpiItem[] = [
    {
      id: 'app-total',
      label: 'Total Applications',
      value: stats.total.toLocaleString(),
      caption: 'Filtered cohort',
      icon: ClipboardList,
      tone: 'blue',
    },
    {
      id: 'app-applied',
      label: 'Applied',
      value: stats.applied.toLocaleString(),
      caption: 'Initial intake',
      icon: Clock,
      tone: 'slate',
    },
    {
      id: 'app-review',
      label: 'Under Review',
      value: stats.underReview.toLocaleString(),
      caption: 'Screening stage',
      icon: FileSearch,
      tone: 'blue',
    },
    {
      id: 'app-shortlisted',
      label: 'Shortlisted',
      value: stats.shortlisted.toLocaleString(),
      caption: 'Interview-ready',
      icon: CheckCircle2,
      tone: 'indigo',
    },
    {
      id: 'app-selected',
      label: 'Selected',
      value: stats.selected.toLocaleString(),
      caption: 'Cleared panels',
      icon: Award,
      tone: 'emerald',
    },
    {
      id: 'app-offered',
      label: 'Offered',
      value: stats.offered.toLocaleString(),
      caption: 'Offer issued',
      icon: Gift,
      tone: 'emerald',
    },
    {
      id: 'app-rejected',
      label: 'Rejected',
      value: stats.rejected.toLocaleString(),
      caption: 'Closed applications',
      icon: XCircle,
      tone: 'rose',
    },
  ];

  return (
    <AdminLayout pageTitle="Application Reports" breadcrumbLabel="Reports & Analytics">
      <div className="space-y-5">
        <ReportsPageHeader
          title="Application Reports"
          description="Monitor job application volume, company and job performance, course participation, and recruitment funnel conversion."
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
          ariaLabel="Filter application report"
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
            aria-label="Filter by company"
            value={draftFilters.companyId}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                companyId: e.target.value,
                jobId: 'All',
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Companies</option>
            {companyOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by job title"
            value={draftFilters.jobId}
            onChange={(e) => setDraftFilters((p) => ({ ...p, jobId: e.target.value }))}
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Job Titles</option>
            {jobOptions.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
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
            aria-label="Filter by application status"
            value={draftFilters.status}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                status: e.target.value as 'All' | AdminApplicationStatus,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Application Statuses</option>
            {APPLICATION_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by employment type"
            value={draftFilters.employmentType}
            onChange={(e) =>
              setDraftFilters((p) => ({
                ...p,
                employmentType: e.target.value as 'All' | JobEmploymentType,
              }))
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Employment Types</option>
            {JOB_EMPLOYMENT_TYPES.map((et) => (
              <option key={et} value={et}>
                {et}
              </option>
            ))}
          </select>
        </ReportFilterCard>

        <ReportPeriodBanner
          reportingPeriod={reportingPeriod}
          appliedFiltersText={appliedFiltersText}
          recordCountLabel={`${reportRows.length} application${reportRows.length === 1 ? '' : 's'} matched`}
        />

        <ReportKpiGrid
          items={kpiItems}
          ariaLabel="Application report summary metrics"
          columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7"
        />

        {isLoadingReport && !reportData ? (
          <ReportLoadingState label="Loading live application analytics..." />
        ) : reportRows.length === 0 ? (
          <section className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center space-y-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              No applications match the selected report filters
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Broaden your company, job, status, or course filters and click Apply Filters.
            </p>
            <PrimaryButton type="button" variant="brand" fullWidth={false} onClick={handleResetFilters}>
              Reset Filters
            </PrimaryButton>
          </section>
        ) : (
          <>
            {/* Analytics A & B */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ReportChartCard
                title="A. Application Status Distribution"
                subtitle="Breakdown across all pipeline states including Withdrawn"
              >
                <ReportDonutChart
                  rows={statusBreakdown}
                  centerLabel="Applications"
                  centerValue={String(stats.total)}
                />
              </ReportChartCard>

              <ReportChartCard
                title="B. Monthly Application Trends"
                subtitle={reportData?.trendSubtitle ?? 'Application volume trend'}
              >
                <ReportMonthlyBarChart
                  points={monthlyTrends.points}
                  currentLabel={reportData?.currentSeriesLabel ?? 'Applications'}
                  previousLabel={reportData?.previousSeriesLabel ?? 'Prior Cycle'}
                  growthPercent={monthlyTrends.growthPercent}
                  barColor="#2563EB"
                />
              </ReportChartCard>
            </div>

            {/* Analytics F (Funnel) & E (Course-wise) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ReportChartCard
                title="F. Recruitment Conversion Funnel"
                subtitle="Cumulative stage progression computed from one filtered application cohort"
              >
                <div className="space-y-3">
                  {funnel.map((stage, idx) => {
                    const colors = [
                      'bg-slate-600',
                      'bg-[#2563EB]',
                      'bg-indigo-500',
                      'bg-teal-500',
                      'bg-emerald-600',
                    ];
                    return (
                      <div key={stage.stage} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-800">
                            {idx + 1}. {stage.stage}
                          </span>
                          <span className="font-mono text-[11px] text-slate-700 tabular-nums">
                            <strong>{stage.count}</strong> ({stage.percentageOfTotal}% of cohort
                            {idx > 0 ? ` · ${stage.stepConversionPercent}% step conv.` : ''})
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${colors[idx] ?? 'bg-[#2563EB]'}`}
                            style={{ width: `${Math.max(4, stage.percentageOfTotal)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ReportChartCard>

              <ReportChartCard
                title="E. Course-wise Application Performance"
                subtitle="Submissions, shortlists, and offers across institute courses"
              >
                <div className="space-y-2.5">
                  {courseWise.map((row) => (
                    <div
                      key={row.course}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{row.course}</p>
                        <p className="text-[11px] text-slate-500">
                          {row.totalStudents} enrolled students
                        </p>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums shrink-0">
                        <span className="font-bold text-slate-900">
                          {row.applicationsSubmitted} apps
                        </span>
                        <span className="text-indigo-700">{row.shortlisted} short</span>
                        <span className="text-emerald-700">{row.offered} off</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ReportChartCard>
            </div>

            {/* Analytics C (Company-wise) & D (Job-wise) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ReportChartCard
                title="C. Company-wise Applications"
                subtitle="Applications, shortlists, selections, and offers by hiring partner"
              >
                <div className="space-y-2.5">
                  {companyWise.slice(0, 6).map((c) => (
                    <div
                      key={c.companyId}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{c.companyName}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {c.jobTitles.join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 font-mono text-[11px] tabular-nums shrink-0">
                        <span className="font-bold text-slate-900">{c.total} apps</span>
                        <span className="text-indigo-700">{c.shortlisted} sh</span>
                        <span className="text-emerald-700">{c.selected + c.offered} sel/off</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ReportChartCard>

              <ReportChartCard
                title="D. Job-wise Application Performance"
                subtitle="Openings vs applications received, shortlisted, and selected per role"
              >
                <div className="space-y-2.5">
                  {jobWise.slice(0, 6).map((j) => (
                    <div
                      key={j.jobId}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{j.jobTitle}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {j.companyName} · {j.openings} opening{j.openings === 1 ? '' : 's'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 font-mono text-[11px] tabular-nums shrink-0">
                        <span className="font-bold text-slate-900">
                          {j.applicationsReceived} rec
                        </span>
                        <span className="text-indigo-700">{j.shortlisted} sh</span>
                        <span className="text-emerald-700">{j.selected} sel</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ReportChartCard>
            </div>

            {/* Application Report Table */}
            <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-3.5">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    Application Report Details
                  </h3>
                  <p className="text-xs text-slate-500">
                    Inspect individual submissions, student profiles, or export filtered rows.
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
                      <th className="py-2.5 px-2.5">Job &amp; Company</th>
                      <th className="py-2.5 px-2.5">Course / Batch</th>
                      <th className="py-2.5 px-2.5">Applied</th>
                      <th className="py-2.5 px-2.5">Status</th>
                      <th className="py-2.5 px-2.5">Updated</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paged.pageItems.map((app: ApplicationReportRowDto) => (
                      <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-900 truncate max-w-[140px]">
                            {app.studentName}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500">
                            {app.studentCode}
                          </p>
                        </td>
                        <td className="py-2.5 px-2.5">
                          <p className="font-semibold text-slate-800 truncate max-w-[175px]">
                            {app.jobTitle}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate max-w-[175px]">
                            {app.companyName}
                          </p>
                        </td>
                        <td className="py-2.5 px-2.5">
                          <p className="text-slate-700 truncate max-w-[155px]">
                            {app.course}
                          </p>
                          <p className="text-[10px] text-slate-500">{app.batch}</p>
                        </td>
                        <td className="py-2.5 px-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                          {formatIsoDateDisplay(app.appliedDate)}
                        </td>
                        <td className="py-2.5 px-2.5">
                          <ApplicationStatusBadge status={app.status} />
                        </td>
                        <td className="py-2.5 px-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                          {formatIsoDateDisplay(app.lastUpdated)}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenApplication(app.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <Eye className="h-3 w-3" aria-hidden="true" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenStudentProfile(app.studentRecordId)}
                              title="View Student Profile"
                              aria-label={`View profile for ${app.studentName}`}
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
                {paged.pageItems.map((app: ApplicationReportRowDto) => (
                  <div key={app.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {app.studentName}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {app.jobTitle} · {app.companyName}
                        </p>
                      </div>
                      <ApplicationStatusBadge status={app.status} />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[11px] text-slate-500">
                        Applied {formatIsoDateDisplay(app.appliedDate)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenApplication(app.id)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                          View Application
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenStudentProfile(app.studentRecordId)}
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

      <ApplicationDetailsModal
        application={viewApp}
        student={viewApp ? studentsById.get(viewApp.studentRecordId) : undefined}
        job={viewApp ? jobsById.get(viewApp.jobId) : undefined}
        company={viewApp ? companiesById.get(viewApp.companyId) : undefined}
        isOpen={Boolean(viewApp)}
        onClose={() => setViewAppId(null)}
        onViewStudentProfile={(stu) => setProfileStudent(stu)}
        onViewJob={() => navigate('/admin/jobs')}
        onPreviewResume={(a) => setResumeApp(a)}
        onAddInternalNote={(appId, note) => {
          addInternalNote(appId, note);
          setToast({ type: 'success', message: 'Internal remark recorded on application.' });
        }}
      />

      <SubmittedResumeModal
        application={resumeApp}
        student={resumeApp ? studentsById.get(resumeApp.studentRecordId) : undefined}
        job={resumeApp ? jobsById.get(resumeApp.jobId) : undefined}
        company={resumeApp ? companiesById.get(resumeApp.companyId) : undefined}
        onClose={() => setResumeApp(null)}
      />

      <StudentQuickProfileModal
        student={profileStudent}
        onClose={() => setProfileStudent(null)}
        onOpenFullProfiles={() => navigate('/admin/students/profiles')}
      />
    </AdminLayout>
  );
}
