import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  Download,
  GraduationCap,
  IndianRupee,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  PlacementStatusBadge,
  PlacementsStatGrid,
  type PlacementStatItem,
} from '../../components/admin/placements/PlacementSharedComponents';
import { usePlacementWorkspace } from '../../components/admin/placements/PlacementWorkspaceKit';
import {
  StudentAvatar,
  ToastBanner,
  downloadTextFile,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { SearchableSelectField } from '../../components/common/SearchableSelectField';
import {
  CURRENT_ACADEMIC_YEAR,
  computeCompanyWiseHiring,
  computeCourseWisePerformance,
  computeMonthlyPlacementTrends,
  computePlacementOverviewStats,
  computePlacementStatusDistribution,
  computeSalaryPackageAnalysis,
  exportPlacementsToCsv,
  formatCompensationDisplay,
  isVerifiedForAnalytics,
  type PlacementOverviewFilter,
} from '../../utils/adminPlacementsHelpers';
import { formatIsoDateDisplay } from '../../utils/adminStudentsHelpers';

export function AdminPlacementOverview() {
  const workspace = usePlacementWorkspace();
  const [filter, setFilter] = useState<PlacementOverviewFilter>({
    academicYear: 'All',
    course: 'All',
    batch: 'All',
  });
  const courseOptions = useMemo(
    () => workspace.filterOptions.courses.map((c) => ({ value: c, label: c })),
    [workspace.filterOptions.courses]
  );
  const batchOptions = useMemo(
    () => workspace.filterOptions.batches.map((b) => ({ value: b, label: b })),
    [workspace.filterOptions.batches]
  );
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(5); // Dec

  const overviewStats = useMemo(
    () => computePlacementOverviewStats(workspace.placements, workspace.students, filter),
    [workspace.placements, workspace.students, filter]
  );

  const statusDistribution = useMemo(
    () =>
      computePlacementStatusDistribution(
        workspace.placements,
        workspace.students,
        workspace.applications,
        filter
      ),
    [workspace.placements, workspace.students, workspace.applications, filter]
  );

  const monthlyTrends = useMemo(
    () =>
      computeMonthlyPlacementTrends(workspace.placements, workspace.students, {
        course: filter.course,
        batch: filter.batch,
      }),
    [workspace.placements, workspace.students, filter.course, filter.batch]
  );

  const coursePerformance = useMemo(
    () => computeCourseWisePerformance(workspace.placements, workspace.students, filter),
    [workspace.placements, workspace.students, filter]
  );

  const salaryAnalysis = useMemo(
    () => computeSalaryPackageAnalysis(workspace.placements, workspace.students, filter),
    [workspace.placements, workspace.students, filter]
  );

  const companyHiring = useMemo(
    () =>
      computeCompanyWiseHiring(
        workspace.placements,
        workspace.students,
        workspace.lookups.companiesById,
        filter
      ),
    [
      workspace.placements,
      workspace.students,
      workspace.lookups.companiesById,
      filter,
    ]
  );

  const scopedVerifiedPlacements = useMemo(() => {
    return workspace.placements
      .filter((p) => {
        if (!isVerifiedForAnalytics(p)) return false;
        if (filter.academicYear !== 'All' && p.academicYear !== filter.academicYear) {
          return false;
        }
        const stu = workspace.lookups.studentsById.get(p.studentRecordId);
        if (!stu) return false;
        if (filter.course !== 'All' && stu.course !== filter.course) return false;
        if (filter.batch !== 'All' && stu.batch !== filter.batch) return false;
        return true;
      })
      .sort((a, b) => b.placementDate.localeCompare(a.placementDate));
  }, [workspace.placements, workspace.lookups.studentsById, filter]);

  const recentUpdates = useMemo(
    () => scopedVerifiedPlacements.slice(0, 6),
    [scopedVerifiedPlacements]
  );

  const statItems: PlacementStatItem[] = [
    {
      id: 'total-students',
      label: 'Total Students',
      value: overviewStats.totalStudents,
      caption:
        filter.course === 'All' && filter.batch === 'All'
          ? 'All registered cohort students'
          : 'Matching active filters',
      icon: Users,
      tone: 'blue',
    },
    {
      id: 'placed-students',
      label: 'Placed Students',
      value: overviewStats.placedStudents,
      caption: `Verified in ${filter.academicYear === 'All' ? 'all years' : `AY ${filter.academicYear}`}`,
      icon: UserCheck,
      tone: 'emerald',
    },
    {
      id: 'placement-percentage',
      label: 'Placement Percentage',
      value: `${overviewStats.placementPercentage}%`,
      caption: 'Confirmed & accepted placements',
      icon: TrendingUp,
      tone: 'indigo',
    },
    {
      id: 'companies-hiring',
      label: 'Companies Hiring',
      value: overviewStats.companiesHiring,
      caption: 'Partners with verified hires',
      icon: Building2,
      tone: 'amber',
    },
    {
      id: 'highest-package',
      label: 'Highest Package',
      value:
        overviewStats.highestPackageLpa > 0
          ? `₹${overviewStats.highestPackageLpa.toFixed(1)} LPA`
          : '—',
      caption: 'Annual CTC (full-time offers)',
      icon: Award,
      tone: 'blue',
    },
    {
      id: 'average-package',
      label: 'Average Package',
      value:
        overviewStats.averagePackageLpa > 0
          ? `₹${overviewStats.averagePackageLpa.toFixed(1)} LPA`
          : '—',
      caption: 'Annual CTC (excl. stipends)',
      icon: IndianRupee,
      tone: 'emerald',
    },
  ];

  const handleExportReport = () => {
    const csv = exportPlacementsToCsv(scopedVerifiedPlacements, workspace.lookups);
    const label = filter.academicYear === 'All' ? 'all-years' : filter.academicYear;
    downloadTextFile(
      `careerpath-placement-report-${label}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    workspace.setToast({
      type: 'success',
      message: `Exported placement report (${scopedVerifiedPlacements.length} verified records) for ${
        filter.academicYear === 'All' ? 'all academic years' : `AY ${filter.academicYear}`
      }.`,
    });
  };

  // Monthly SVG chart geometry
  const svgW = 540;
  const svgH = 200;
  const padLeft = 34;
  const padRight = 16;
  const padTop = 20;
  const padBottom = 30;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const stepX = plotW / Math.max(monthlyTrends.length, 1);
  const maxMonthVal = Math.max(
    ...monthlyTrends.flatMap((m) => [m.currentYearCount, m.previousYearCount]),
    2
  );
  const yCeiling = Math.max(4, Math.ceil(maxMonthVal / 2) * 2);
  const activeMonth = monthlyTrends[selectedMonthIdx] ?? monthlyTrends[monthlyTrends.length - 1];
  const totalStatusCount = Math.max(
    statusDistribution.reduce((sum, item) => sum + item.count, 0),
    1
  );

  return (
    <AdminLayout pageTitle="Placement Overview" breadcrumbLabel="Placements">
      <div className="space-y-5 sm:space-y-6">
        {/* Page Header with Academic Year, Course, Batch Selectors & Export */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 sm:px-6 sm:py-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
                Placement Overview
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500 leading-relaxed">
                Track institute-wide placement outcomes, annual CTC benchmarks, and partner hiring momentum.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5 w-full lg:w-auto shrink-0">
              <div className="w-full sm:w-48">
                <SearchableSelectField
                  ariaLabel="Filter overview by batch"
                  value={filter.batch === 'All' ? '' : filter.batch}
                  onChange={(val) =>
                    setFilter((prev) => ({ ...prev, batch: val || 'All' }))
                  }
                  options={batchOptions}
                  placeholder="All Batches"
                  emptyStateMessage="No matching batches in database"
                />
              </div>

              <div className="w-full sm:w-52">
                <SearchableSelectField
                  ariaLabel="Filter overview by course"
                  value={filter.course === 'All' ? '' : filter.course}
                  onChange={(val) =>
                    setFilter((prev) => ({ ...prev, course: val || 'All' }))
                  }
                  options={courseOptions}
                  placeholder="All Courses"
                  emptyStateMessage="No matching courses in database"
                />
              </div>

              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={handleExportReport}
                className="sm:col-span-2 min-h-[40px] w-full lg:w-auto text-xs whitespace-nowrap"
              >
                Export Placement Report
              </PrimaryButton>
            </div>
          </div>
        </div>

        <ToastBanner toast={workspace.toast} onDismiss={() => workspace.setToast(null)} />

        {/* 6 Summary Stat Cards */}
        <PlacementsStatGrid
          items={statItems}
          columns={6}
          ariaLabel="Placement overview summary metrics"
        />

        {/* Row 1: B. Monthly Placement Trends & A. Placement Status Distribution */}
        <section
          aria-label="Monthly trends and placement status distribution"
          className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-stretch"
        >
          {/* B. Monthly Placement Trends */}
          <div className="xl:col-span-7 rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-slate-200/80 px-5 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Monthly Placement Trends
                </h3>
                <p className="text-xs text-slate-500">
                  Month-wise verified placements comparing AY 2026-27 against AY 2025-26.
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600 shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" aria-hidden="true" />
                  <span>AY 2026-27</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" aria-hidden="true" />
                  <span>AY 2025-26</span>
                </span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2 text-xs">
                <span className="font-semibold text-slate-800">
                  {activeMonth.monthLabel} Cycle Snapshot
                </span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span className="font-semibold text-[#2563EB]">
                    2026-27: {activeMonth.currentYearCount} placed
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    |
                  </span>
                  <span className="text-slate-600">
                    2025-26: {activeMonth.previousYearCount} placed
                  </span>
                </div>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  role="img"
                  aria-label="Monthly placement trends comparing AY 2026-27 and AY 2025-26"
                  className="w-full h-[200px] min-w-[300px] select-none"
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = padTop + plotH * (1 - ratio);
                    const val = Math.round(yCeiling * ratio);
                    return (
                      <g key={ratio}>
                        <line
                          x1={padLeft}
                          y1={y}
                          x2={svgW - padRight}
                          y2={y}
                          stroke="currentColor"
                          className="text-slate-200 dark:text-slate-700/70"
                          strokeWidth="1"
                          strokeDasharray={ratio === 0 ? undefined : '3 3'}
                        />
                        <text
                          x={padLeft - 8}
                          y={y + 3.5}
                          textAnchor="end"
                          className="fill-slate-400 text-[10px] font-mono"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {monthlyTrends.map((point, idx) => {
                    const center = padLeft + stepX * idx + stepX / 2;
                    const barW = Math.min(20, stepX * 0.28);
                    const gap = 4;
                    const hCurr =
                      point.currentYearCount > 0
                        ? Math.max(6, (point.currentYearCount / yCeiling) * plotH)
                        : 2;
                    const hPrev =
                      point.previousYearCount > 0
                        ? Math.max(6, (point.previousYearCount / yCeiling) * plotH)
                        : 2;
                    const isSelected = idx === selectedMonthIdx;

                    return (
                      <g
                        key={point.monthKey}
                        onMouseEnter={() => setSelectedMonthIdx(idx)}
                        onClick={() => setSelectedMonthIdx(idx)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={padLeft + stepX * idx}
                          y={padTop}
                          width={stepX}
                          height={plotH + padBottom}
                          fillOpacity={isSelected ? 0.65 : 0}
                          rx={6}
                          className={
                            isSelected
                              ? 'fill-blue-50 dark:fill-blue-500/20'
                              : 'fill-transparent'
                          }
                        />
                        {/* 2025-26 Comparison Bar */}
                        <rect
                          x={center - barW - gap / 2}
                          y={padTop + plotH - hPrev}
                          width={barW}
                          height={hPrev}
                          rx={4}
                          className="fill-slate-300 dark:fill-slate-600"
                        />
                        {/* 2026-27 Current Year Bar */}
                        <rect
                          x={center + gap / 2}
                          y={padTop + plotH - hCurr}
                          width={barW}
                          height={hCurr}
                          rx={4}
                          fill="#2563EB"
                          fillOpacity={isSelected ? 1 : 0.78}
                        />
                        <text
                          x={center}
                          y={svgH - 8}
                          textAnchor="middle"
                          className={`text-[11px] ${
                            isSelected
                              ? 'fill-slate-900 dark:fill-slate-100 font-semibold'
                              : 'fill-slate-500 dark:fill-slate-400 font-medium'
                          }`}
                        >
                          {point.monthLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>

          {/* A. Placement Status Distribution */}
          <div className="xl:col-span-5 rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 px-5 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Placement Status Distribution
                </h3>
                <p className="text-xs text-slate-500">
                  Distinguishes confirmed placements from pending &amp; accepted offers.
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums shrink-0">
                {overviewStats.totalStudents} students
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-center space-y-3.5">
              {statusDistribution.map((item) => {
                const pct = Math.round((item.count / totalStatusCount) * 100);
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-800">{item.label}</span>
                        <span className="ml-1.5 text-[11px] text-slate-400 hidden sm:inline">
                          · {item.caption}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                        <strong className="font-bold text-slate-900">{item.count}</strong>{' '}
                        <span className="text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.barClass} transition-all duration-300`}
                        style={{ width: `${item.count > 0 ? Math.max(5, pct) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Row 2: C. Course-wise Placement Performance & D. Salary Package Analysis */}
        <section
          aria-label="Course performance and salary package analysis"
          className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-stretch"
        >
          {/* C. Course-wise Placement Performance */}
          <div className="xl:col-span-6 rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Course-wise Placement Performance
                  </h3>
                  <p className="text-xs text-slate-500">
                    Eligible cohort vs verified placed students by training track.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 flex-1">
              {coursePerformance.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No students match the selected course and batch filters.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {coursePerformance.map((row) => (
                    <div key={row.course} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="font-semibold text-slate-800 truncate">
                          {row.course}
                        </span>
                        <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
                          <span className="text-slate-500">
                            {row.placedStudents}/{row.eligibleStudents} placed
                          </span>
                          <span className="font-bold text-[#2563EB] min-w-[36px] text-right">
                            {row.percentage}%
                          </span>
                        </div>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                          style={{ width: `${row.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* D. Salary Package Analysis */}
          <div className="xl:col-span-6 rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Salary Package Analysis
                  </h3>
                  <p className="text-xs text-slate-500">
                    Verified Annual CTC benchmarks and compensation band spread.
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 shrink-0">
                Annual CTC
              </span>
            </div>

            <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100 bg-slate-50/50">
              <div className="px-4 py-3">
                <p className="text-[11px] font-medium text-slate-500">Average CTC</p>
                <p className="mt-0.5 font-mono text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                  {salaryAnalysis.averageCtcLpa > 0
                    ? `₹${salaryAnalysis.averageCtcLpa.toFixed(1)} LPA`
                    : '—'}
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-[11px] font-medium text-slate-500">Highest CTC</p>
                <p className="mt-0.5 font-mono text-sm sm:text-base font-bold text-emerald-700 tabular-nums">
                  {salaryAnalysis.highestCtcLpa > 0
                    ? `₹${salaryAnalysis.highestCtcLpa.toFixed(1)} LPA`
                    : '—'}
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-[11px] font-medium text-slate-500">Lowest CTC</p>
                <p className="mt-0.5 font-mono text-sm sm:text-base font-bold text-slate-800 tabular-nums">
                  {salaryAnalysis.lowestCtcLpa > 0
                    ? `₹${salaryAnalysis.lowestCtcLpa.toFixed(1)} LPA`
                    : '—'}
                </p>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                {salaryAnalysis.bands.map((band) => (
                  <div key={band.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{band.label}</span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        <strong className="text-slate-900">{band.count}</strong>{' '}
                        <span className="text-slate-400">({band.percentage}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${band.count > 0 ? Math.max(6, band.percentage) : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-[11px] text-slate-600">
                Calculated across <strong className="font-mono text-slate-900">{salaryAnalysis.annualCtcCount}</strong>{' '}
                Annual CTC placements.
                {salaryAnalysis.nonAnnualCount > 0 && (
                  <>
                    {' '}
                    <strong className="font-mono text-slate-900">{salaryAnalysis.nonAnnualCount}</strong>{' '}
                    monthly salary/internship stipend record
                    {salaryAnalysis.nonAnnualCount > 1 ? 's are' : ' is'} tracked separately and excluded from Annual CTC averages.
                  </>
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Row 3: E. Company-wise Hiring */}
        <section
          aria-label="Company-wise hiring breakdown"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 px-5 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Company-wise Hiring
              </h3>
              <p className="text-xs text-slate-500">
                Hiring partners contributing verified placements, roles filled, and hiring share.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
              {companyHiring.length} hiring partner{companyHiring.length === 1 ? '' : 's'}
            </span>
          </div>

          {companyHiring.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No verified partner hires found for the selected filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 p-5">
              {companyHiring.map((partner) => (
                <article
                  key={partner.companyId}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {partner.companyName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                        {partner.roles.join(', ')}
                      </p>
                    </div>
                    <span className="inline-flex items-center rounded-lg bg-blue-50 border border-blue-200/70 px-2 py-0.5 font-mono text-xs font-bold text-[#2563EB] shrink-0">
                      {partner.hiredCount} hired
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Hiring Contribution</span>
                      <span className="font-mono font-semibold text-slate-800">
                        {partner.contributionPercent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{ width: `${Math.max(6, partner.contributionPercent)}%` }}
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Recent Placement Updates (Compact Table + View All) */}
        <section
          aria-label="Recent placement updates"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-slate-200/80 px-5 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Recent Placement Updates
              </h3>
              <p className="text-xs text-slate-500">
                Latest verified student placements for the active overview scope.
              </p>
            </div>
            <Link
              to="/admin/placements/students"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentUpdates.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No recent placement updates match the active academic year, course, or batch filter.
            </div>
          ) : (
            <>
              {/* Desktop Compact Table */}
              <div className="hidden md:block w-full overflow-x-auto table-scroll-x">
                <table className="w-full min-w-[820px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap">
                      <th className="px-4 py-3">Student Name</th>
                      <th className="px-3 py-3">Company</th>
                      <th className="px-3 py-3">Designation</th>
                      <th className="px-3 py-3">CTC / Stipend</th>
                      <th className="px-3 py-3">Placement Date</th>
                      <th className="px-4 py-3 text-right">Placement Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {recentUpdates.map((item) => {
                      const stu = workspace.lookups.studentsById.get(item.studentRecordId);
                      const comp = workspace.lookups.companiesById.get(item.companyId);
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => workspace.openDetails(item, 'overview')}
                              className="flex items-center gap-2.5 text-left group cursor-pointer"
                            >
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
                                <p className="font-semibold text-slate-900 group-hover:text-[#2563EB] truncate max-w-[180px]">
                                  {stu?.fullName ?? 'Student'}
                                </p>
                                <p className="font-mono text-[11px] text-slate-500">
                                  {stu?.studentId ?? item.placementCode}
                                </p>
                              </div>
                            </button>
                          </td>
                          <td className="px-3 py-3 font-medium text-slate-800 whitespace-nowrap">
                            {comp?.name ?? 'Partner'}
                          </td>
                          <td className="px-3 py-3 text-slate-600 max-w-[210px] truncate">
                            {item.designation}
                          </td>
                          <td className="px-3 py-3 font-mono font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                            {formatCompensationDisplay(item)}
                          </td>
                          <td className="px-3 py-3 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                            {formatIsoDateDisplay(item.placementDate)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <PlacementStatusBadge status={item.placementStatus} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Compact Cards */}
              <div className="md:hidden divide-y divide-slate-100">
                {recentUpdates.map((item) => {
                  const stu = workspace.lookups.studentsById.get(item.studentRecordId);
                  const comp = workspace.lookups.companiesById.get(item.companyId);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => workspace.openDetails(item, 'overview')}
                      className="w-full text-left p-4 space-y-2 hover:bg-slate-50/70 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {stu?.fullName ?? 'Student'}
                          </p>
                          <p className="text-xs text-slate-600 truncate">
                            {comp?.name ?? 'Partner'} · {item.designation}
                          </p>
                        </div>
                        <PlacementStatusBadge status={item.placementStatus} />
                      </div>
                      <div className="flex items-center justify-between text-xs font-mono text-slate-600">
                        <span className="font-semibold text-slate-900">
                          {formatCompensationDisplay(item)}
                        </span>
                        <span>{formatIsoDateDisplay(item.placementDate)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>

      {workspace.modals}
    </AdminLayout>
  );
}
