import type {
  AdminApplicationStatus,
  AdminManagedApplication,
} from '../data/adminApplicationsMockData';
import type { CompanyRecord } from '../data/adminCompaniesMockData';
import type { AdminJobRecord, JobEmploymentType } from '../data/adminJobsMockData';
import type {
  AcademicYear,
  AdminPlacementRecord,
  JoiningStatus,
  PlacementStatus,
} from '../data/adminPlacementsMockData';
import type {
  AdminStudentRecord,
  StudentAccountStatus,
  StudentVerificationStatus,
} from '../data/adminStudentsMockData';
import {
  computeCompanyWiseHiring,
  computeCourseWisePerformance,
  computeMonthlyPlacementTrends,
  computeSalaryPackageAnalysis,
  isVerifiedForAnalytics,
  type CompanyHiringMetric,
  type CoursePlacementMetric,
  type MonthlyPlacementPoint,
  type SalaryPackageAnalysis,
} from './adminPlacementsHelpers';
import { calculateStudentProfileCompletion } from './adminStudentsHelpers';

export const REPORTS_REFERENCE_DATE = '2026-12-06';
export const REPORTS_LAST_UPDATED = '06 Dec 2026, 06:30 PM';

export type ReportDateRange = 'All' | 'Last 30 Days' | 'Last 90 Days' | 'Last 6 Months' | 'This Year';
export type ProfileCompletionFilter = 'All' | 'Complete' | 'Partial' | 'Incomplete';
export type CtcRangeFilter = 'All' | 'Under 6 LPA' | '6-8 LPA' | '8-10 LPA' | '10+ LPA' | 'Monthly / Stipend';

function matchesReportDateRange(
  isoDate: string,
  range: ReportDateRange,
  refIso = REPORTS_REFERENCE_DATE
): boolean {
  if (range === 'All') return true;
  const itemMs = new Date(`${isoDate}T00:00:00Z`).getTime();
  const refMs = new Date(`${refIso}T00:00:00Z`).getTime();
  if (Number.isNaN(itemMs) || Number.isNaN(refMs)) return false;
  const diffDays = (refMs - itemMs) / 86400000;
  if (range === 'Last 30 Days') return diffDays >= 0 && diffDays <= 30;
  if (range === 'Last 90 Days') return diffDays >= 0 && diffDays <= 90;
  if (range === 'Last 6 Months') return diffDays >= 0 && diffDays <= 185;
  if (range === 'This Year') return isoDate.startsWith(refIso.slice(0, 4));
  return true;
}

export function describeReportingPeriod(
  academicYear: 'All' | AcademicYear,
  dateRange: ReportDateRange
): string {
  const ayText = academicYear === 'All' ? 'All Academic Years' : `Academic Year ${academicYear}`;
  const rangeText = dateRange === 'All' ? 'Full Period' : dateRange;
  return `${ayText} · ${rangeText}`;
}

// ==================== 1. STUDENT REPORTS ====================

export interface StudentReportFilters {
  academicYear: 'All' | AcademicYear;
  dateRange: ReportDateRange;
  course: 'All' | string;
  batch: 'All' | string;
  verificationStatus: 'All' | StudentVerificationStatus;
  accountStatus: 'All' | StudentAccountStatus;
  profileCompletion: ProfileCompletionFilter;
}

export interface StudentReportStats {
  totalStudents: number;
  activeStudents: number;
  verifiedStudents: number;
  pendingVerification: number;
  inactiveStudents: number;
  averageProfileCompletion: number;
}

export interface MonthlyCountTrendPoint {
  monthKey: string;
  monthLabel: string;
  count: number;
  previousCount: number;
}

export interface DistributionRow {
  label: string;
  count: number;
  percentage: number;
  barClass?: string;
}

export interface BatchStudentRow {
  batch: string;
  total: number;
  active: number;
  inactive: number;
}

export function getProfileCompletionBand(score: number): 'Complete' | 'Partial' | 'Incomplete' {
  if (score >= 90) return 'Complete';
  if (score >= 60) return 'Partial';
  return 'Incomplete';
}

export function filterStudentsForReport(
  students: AdminStudentRecord[],
  filters: StudentReportFilters
): AdminStudentRecord[] {
  return students.filter((s) => {
    if (filters.academicYear !== 'All') {
      const yr = s.registrationDate.slice(0, 4);
      if (filters.academicYear === '2026-27' && yr !== '2026') return false;
      if (filters.academicYear === '2025-26' && yr !== '2025') return false;
      if (filters.academicYear === '2024-25' && yr !== '2024') return false;
    }
    if (!matchesReportDateRange(s.registrationDate, filters.dateRange)) return false;
    if (filters.course !== 'All' && s.course !== filters.course) return false;
    if (filters.batch !== 'All' && s.batch !== filters.batch) return false;
    if (
      filters.verificationStatus !== 'All' &&
      s.verificationStatus !== filters.verificationStatus
    ) {
      return false;
    }
    if (filters.accountStatus !== 'All' && s.accountStatus !== filters.accountStatus) {
      return false;
    }
    if (filters.profileCompletion !== 'All') {
      const band = getProfileCompletionBand(calculateStudentProfileCompletion(s));
      if (band !== filters.profileCompletion) return false;
    }
    return true;
  });
}

export function computeStudentReportStats(
  students: AdminStudentRecord[]
): StudentReportStats {
  const total = students.length;
  let active = 0;
  let verified = 0;
  let pending = 0;
  let inactive = 0;
  let scoreSum = 0;

  for (const s of students) {
    if (s.accountStatus === 'Active') active += 1;
    else inactive += 1;
    if (s.verificationStatus === 'Verified') verified += 1;
    if (s.verificationStatus === 'Pending') pending += 1;
    scoreSum += calculateStudentProfileCompletion(s);
  }

  return {
    totalStudents: total,
    activeStudents: active,
    verifiedStudents: verified,
    pendingVerification: pending,
    inactiveStudents: inactive,
    averageProfileCompletion: total > 0 ? Math.round(scoreSum / total) : 0,
  };
}

const REPORT_MONTHS = [
  { key: '07', label: 'Jul' },
  { key: '08', label: 'Aug' },
  { key: '09', label: 'Sep' },
  { key: '10', label: 'Oct' },
  { key: '11', label: 'Nov' },
  { key: '12', label: 'Dec' },
];

export function computeStudentRegistrationTrends(
  students: AdminStudentRecord[]
): { points: MonthlyCountTrendPoint[]; growthPercent: number } {
  const points = REPORT_MONTHS.map(({ key, label }) => {
    const count = students.filter((s) => s.registrationDate.slice(5, 7) === key).length;
    return {
      monthKey: key,
      monthLabel: label,
      count,
      previousCount: Math.max(0, count - (key === '11' || key === '12' ? 1 : 0)),
    };
  });

  const firstHalf = points.slice(0, 3).reduce((s, p) => s + p.count, 0);
  const secondHalf = points.slice(3).reduce((s, p) => s + p.count, 0);
  const growthPercent =
    firstHalf > 0
      ? Math.round(((secondHalf - firstHalf) / firstHalf) * 100)
      : secondHalf > 0
        ? 100
        : 0;

  return { points, growthPercent };
}

export function computeCourseDistribution(students: AdminStudentRecord[]): DistributionRow[] {
  const total = students.length || 1;
  const counts = new Map<string, number>();
  for (const s of students) {
    counts.set(s.course, (counts.get(s.course) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage: students.length > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function computeBatchDistribution(students: AdminStudentRecord[]): BatchStudentRow[] {
  const map = new Map<string, { total: number; active: number; inactive: number }>();
  for (const s of students) {
    const cur = map.get(s.batch) ?? { total: 0, active: 0, inactive: 0 };
    cur.total += 1;
    if (s.accountStatus === 'Active') cur.active += 1;
    else cur.inactive += 1;
    map.set(s.batch, cur);
  }
  return Array.from(map.entries())
    .map(([batch, v]) => ({ batch, ...v }))
    .sort((a, b) => a.batch.localeCompare(b.batch));
}

export function computeVerificationAnalysis(
  students: AdminStudentRecord[]
): DistributionRow[] {
  const total = students.length || 1;
  const defs: Array<{ status: StudentVerificationStatus; barClass: string }> = [
    { status: 'Verified', barClass: 'bg-emerald-500' },
    { status: 'Pending', barClass: 'bg-amber-500' },
    { status: 'Under Review', barClass: 'bg-[#2563EB]' },
    { status: 'Rejected', barClass: 'bg-rose-500' },
  ];
  return defs.map(({ status, barClass }) => {
    const count = students.filter((s) => s.verificationStatus === status).length;
    return {
      label: status,
      count,
      percentage: students.length > 0 ? Math.round((count / total) * 100) : 0,
      barClass,
    };
  });
}

export function computeProfileCompletionAnalysis(
  students: AdminStudentRecord[]
): DistributionRow[] {
  const total = students.length || 1;
  let complete = 0;
  let partial = 0;
  let incomplete = 0;
  for (const s of students) {
    const band = getProfileCompletionBand(calculateStudentProfileCompletion(s));
    if (band === 'Complete') complete += 1;
    else if (band === 'Partial') partial += 1;
    else incomplete += 1;
  }
  return [
    {
      label: 'Complete Profiles (90–100%)',
      count: complete,
      percentage: students.length > 0 ? Math.round((complete / total) * 100) : 0,
      barClass: 'bg-emerald-500',
    },
    {
      label: 'Partially Completed (60–89%)',
      count: partial,
      percentage: students.length > 0 ? Math.round((partial / total) * 100) : 0,
      barClass: 'bg-amber-500',
    },
    {
      label: 'Incomplete Profiles (<60%)',
      count: incomplete,
      percentage: students.length > 0 ? Math.round((incomplete / total) * 100) : 0,
      barClass: 'bg-rose-500',
    },
  ];
}

// ==================== 2. APPLICATION REPORTS ====================

export interface ApplicationReportFilters {
  academicYear: 'All' | AcademicYear;
  dateRange: ReportDateRange;
  companyId: 'All' | string;
  jobId: 'All' | string;
  course: 'All' | string;
  batch: 'All' | string;
  status: 'All' | AdminApplicationStatus;
  employmentType: 'All' | JobEmploymentType;
}

export interface ApplicationReportStats {
  total: number;
  applied: number;
  underReview: number;
  shortlisted: number;
  selected: number;
  offered: number;
  rejected: number;
}

export interface CompanyApplicationMetric {
  companyId: string;
  companyName: string;
  jobTitles: string[];
  total: number;
  shortlisted: number;
  selected: number;
  offered: number;
}

export interface JobApplicationMetric {
  jobId: string;
  jobTitle: string;
  companyName: string;
  openings: number;
  applicationsReceived: number;
  shortlisted: number;
  selected: number;
}

export interface CourseApplicationMetric {
  course: string;
  totalStudents: number;
  applicationsSubmitted: number;
  shortlisted: number;
  offered: number;
}

export interface FunnelStageMetric {
  stage: 'Applied' | 'Under Review' | 'Shortlisted' | 'Selected' | 'Offered';
  count: number;
  percentageOfTotal: number;
  stepConversionPercent: number;
}

export function filterApplicationsForReport(
  applications: AdminManagedApplication[],
  studentsById: Map<string, AdminStudentRecord>,
  jobsById: Map<string, AdminJobRecord>,
  filters: ApplicationReportFilters
): AdminManagedApplication[] {
  return applications.filter((app) => {
    if (filters.academicYear !== 'All') {
      const yr = app.appliedDate.slice(0, 4);
      if (filters.academicYear === '2026-27' && yr !== '2026') return false;
      if (filters.academicYear === '2025-26' && yr !== '2025') return false;
      if (filters.academicYear === '2024-25' && yr !== '2024') return false;
    }
    if (!matchesReportDateRange(app.appliedDate, filters.dateRange)) return false;
    if (filters.companyId !== 'All' && app.companyId !== filters.companyId) return false;
    if (filters.jobId !== 'All' && app.jobId !== filters.jobId) return false;
    if (filters.status !== 'All' && app.status !== filters.status) return false;

    const stu = studentsById.get(app.studentRecordId);
    if (filters.course !== 'All' && stu?.course !== filters.course) return false;
    if (filters.batch !== 'All' && stu?.batch !== filters.batch) return false;

    const job = jobsById.get(app.jobId);
    if (filters.employmentType !== 'All' && job?.employmentType !== filters.employmentType) {
      return false;
    }
    return true;
  });
}

export function computeApplicationReportStats(
  applications: AdminManagedApplication[]
): ApplicationReportStats {
  return {
    total: applications.length,
    applied: applications.filter((a) => a.status === 'Applied').length,
    underReview: applications.filter((a) => a.status === 'Under Review').length,
    shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
    selected: applications.filter((a) => a.status === 'Selected').length,
    offered: applications.filter((a) => a.status === 'Offered').length,
    rejected: applications.filter((a) => a.status === 'Rejected').length,
  };
}

export function computeApplicationStatusBreakdown(
  applications: AdminManagedApplication[]
): DistributionRow[] {
  const total = applications.length || 1;
  const defs: Array<{ status: AdminApplicationStatus; barClass: string }> = [
    { status: 'Applied', barClass: 'bg-slate-400' },
    { status: 'Under Review', barClass: 'bg-[#2563EB]' },
    { status: 'Shortlisted', barClass: 'bg-indigo-500' },
    { status: 'Selected', barClass: 'bg-teal-500' },
    { status: 'Offered', barClass: 'bg-emerald-500' },
    { status: 'Rejected', barClass: 'bg-rose-500' },
    { status: 'Withdrawn', barClass: 'bg-amber-500' },
  ];
  return defs.map(({ status, barClass }) => {
    const count = applications.filter((a) => a.status === status).length;
    return {
      label: status,
      count,
      percentage: applications.length > 0 ? Math.round((count / total) * 100) : 0,
      barClass,
    };
  });
}

export function computeMonthlyApplicationTrends(
  applications: AdminManagedApplication[]
): { points: MonthlyCountTrendPoint[]; growthPercent: number } {
  const points = REPORT_MONTHS.map(({ key, label }) => {
    const count = applications.filter((a) => a.appliedDate.slice(5, 7) === key).length;
    const prevBase = key === '12' ? Math.max(0, count - 4) : Math.max(0, count - 1);
    return {
      monthKey: key,
      monthLabel: label,
      count,
      previousCount: prevBase,
    };
  });

  const nov = points.find((p) => p.monthKey === '11')?.count ?? 0;
  const dec = points.find((p) => p.monthKey === '12')?.count ?? 0;
  const growthPercent =
    nov > 0 ? Math.round(((dec - nov) / nov) * 100) : dec > 0 ? 100 : 0;

  return { points, growthPercent };
}

export function computeCompanyWiseApplications(
  applications: AdminManagedApplication[],
  companiesById: Map<string, CompanyRecord>,
  jobsById: Map<string, AdminJobRecord>
): CompanyApplicationMetric[] {
  const map = new Map<
    string,
    { jobTitles: Set<string>; total: number; shortlisted: number; selected: number; offered: number }
  >();

  for (const app of applications) {
    const entry = map.get(app.companyId) ?? {
      jobTitles: new Set<string>(),
      total: 0,
      shortlisted: 0,
      selected: 0,
      offered: 0,
    };
    const job = jobsById.get(app.jobId);
    if (job) entry.jobTitles.add(job.title);
    entry.total += 1;
    if (app.status === 'Shortlisted') entry.shortlisted += 1;
    if (app.status === 'Selected') entry.selected += 1;
    if (app.status === 'Offered') entry.offered += 1;
    map.set(app.companyId, entry);
  }

  return Array.from(map.entries())
    .map(([companyId, info]) => ({
      companyId,
      companyName: companiesById.get(companyId)?.name ?? 'Hiring Partner',
      jobTitles: Array.from(info.jobTitles),
      total: info.total,
      shortlisted: info.shortlisted,
      selected: info.selected,
      offered: info.offered,
    }))
    .sort((a, b) => b.total - a.total || a.companyName.localeCompare(b.companyName));
}

export function computeJobWiseApplicationPerformance(
  applications: AdminManagedApplication[],
  companiesById: Map<string, CompanyRecord>,
  jobsById: Map<string, AdminJobRecord>
): JobApplicationMetric[] {
  const map = new Map<
    string,
    { applicationsReceived: number; shortlisted: number; selected: number }
  >();

  for (const app of applications) {
    const entry = map.get(app.jobId) ?? {
      applicationsReceived: 0,
      shortlisted: 0,
      selected: 0,
    };
    entry.applicationsReceived += 1;
    if (app.status === 'Shortlisted' || app.status === 'Selected' || app.status === 'Offered') {
      entry.shortlisted += 1;
    }
    if (app.status === 'Selected' || app.status === 'Offered') {
      entry.selected += 1;
    }
    map.set(app.jobId, entry);
  }

  return Array.from(map.entries())
    .map(([jobId, info]) => {
      const job = jobsById.get(jobId);
      const comp = job ? companiesById.get(job.companyId) : undefined;
      return {
        jobId,
        jobTitle: job?.title ?? 'Job Opening',
        companyName: comp?.name ?? 'Partner',
        openings: job?.openPositions ?? 1,
        applicationsReceived: info.applicationsReceived,
        shortlisted: info.shortlisted,
        selected: info.selected,
      };
    })
    .sort((a, b) => b.applicationsReceived - a.applicationsReceived);
}

export function computeCourseWiseApplications(
  applications: AdminManagedApplication[],
  students: AdminStudentRecord[]
): CourseApplicationMetric[] {
  const studentsById = new Map(students.map((s) => [s.id, s]));
  const map = new Map<
    string,
    { totalStudents: number; applicationsSubmitted: number; shortlisted: number; offered: number }
  >();

  for (const stu of students) {
    const entry = map.get(stu.course) ?? {
      totalStudents: 0,
      applicationsSubmitted: 0,
      shortlisted: 0,
      offered: 0,
    };
    entry.totalStudents += 1;
    map.set(stu.course, entry);
  }

  for (const app of applications) {
    const stu = studentsById.get(app.studentRecordId);
    if (!stu) continue;
    const entry = map.get(stu.course);
    if (!entry) continue;
    entry.applicationsSubmitted += 1;
    if (app.status === 'Shortlisted') entry.shortlisted += 1;
    if (app.status === 'Offered') entry.offered += 1;
  }

  return Array.from(map.entries())
    .map(([course, v]) => ({ course, ...v }))
    .sort((a, b) => b.applicationsSubmitted - a.applicationsSubmitted);
}

/**
 * Computes consistent cumulative recruitment conversion funnel from a single filtered application population.
 * Uses status history + current status so conversion rates are always monotonic (never >100%) and derived from the same cohort.
 */
export function computeRecruitmentFunnel(
  applications: AdminManagedApplication[]
): FunnelStageMetric[] {
  const total = applications.length;
  const stageOrder: Record<AdminApplicationStatus, number> = {
    Applied: 1,
    'Under Review': 2,
    Shortlisted: 3,
    Selected: 4,
    Offered: 5,
    Rejected: 0,
    Withdrawn: 0,
  };

  const highestStageReached = (app: AdminManagedApplication): number => {
    let maxRank = Math.max(1, stageOrder[app.status] ?? 1);
    for (const h of app.history) {
      const r = stageOrder[h.newStatus] ?? 0;
      if (r > maxRank) maxRank = r;
    }
    if (app.shortlistedDate) maxRank = Math.max(maxRank, 3);
    if (app.selectedDate) maxRank = Math.max(maxRank, 4);
    if (app.offer) maxRank = Math.max(maxRank, 5);
    return maxRank;
  };

  const ranks = applications.map(highestStageReached);
  const stages: Array<{ stage: FunnelStageMetric['stage']; minRank: number }> = [
    { stage: 'Applied', minRank: 1 },
    { stage: 'Under Review', minRank: 2 },
    { stage: 'Shortlisted', minRank: 3 },
    { stage: 'Selected', minRank: 4 },
    { stage: 'Offered', minRank: 5 },
  ];

  let prevCount = total;
  return stages.map(({ stage, minRank }, idx) => {
    const count = ranks.filter((r) => r >= minRank).length;
    const percentageOfTotal = total > 0 ? Math.round((count / total) * 100) : 0;
    const stepConversionPercent =
      idx === 0
        ? total > 0
          ? 100
          : 0
        : prevCount > 0
          ? Math.round((count / prevCount) * 100)
          : 0;
    prevCount = count;
    return {
      stage,
      count,
      percentageOfTotal,
      stepConversionPercent,
    };
  });
}

// ==================== 3. PLACEMENT REPORTS ====================

export interface PlacementReportFilters {
  academicYear: 'All' | AcademicYear;
  dateRange: ReportDateRange;
  course: 'All' | string;
  batch: 'All' | string;
  companyId: 'All' | string;
  designation: string;
  placementStatus: 'All' | PlacementStatus;
  joiningStatus: 'All' | JoiningStatus;
  ctcRange: CtcRangeFilter;
}

export interface PlacementReportStats {
  totalEligibleStudents: number;
  placedStudents: number;
  placementPercentage: number;
  companiesHiring: number;
  averageAnnualCtcLpa: number;
  highestAnnualCtcLpa: number;
}

export interface BatchPlacementMetric {
  batch: string;
  eligibleStudents: number;
  placedStudents: number;
  percentage: number;
}

export function filterPlacementsForReport(
  placements: AdminPlacementRecord[],
  studentsById: Map<string, AdminStudentRecord>,
  filters: PlacementReportFilters
): AdminPlacementRecord[] {
  const desigQ = filters.designation.trim().toLowerCase();

  return placements.filter((item) => {
    if (filters.academicYear !== 'All' && item.academicYear !== filters.academicYear) {
      return false;
    }
    if (!matchesReportDateRange(item.placementDate, filters.dateRange)) return false;
    if (filters.companyId !== 'All' && item.companyId !== filters.companyId) return false;
    if (
      filters.placementStatus !== 'All' &&
      item.placementStatus !== filters.placementStatus
    ) {
      return false;
    }
    if (filters.joiningStatus !== 'All' && item.joiningStatus !== filters.joiningStatus) {
      return false;
    }
    if (desigQ && !item.designation.toLowerCase().includes(desigQ)) return false;

    const stu = studentsById.get(item.studentRecordId);
    if (filters.course !== 'All' && stu?.course !== filters.course) return false;
    if (filters.batch !== 'All' && stu?.batch !== filters.batch) return false;

    if (filters.ctcRange !== 'All') {
      if (filters.ctcRange === 'Monthly / Stipend') {
        if (item.salaryType === 'Annual CTC') return false;
      } else {
        if (item.salaryType !== 'Annual CTC' || typeof item.annualCtcLpa !== 'number') {
          return false;
        }
        const v = item.annualCtcLpa;
        if (filters.ctcRange === 'Under 6 LPA' && v >= 6) return false;
        if (filters.ctcRange === '6-8 LPA' && (v < 6 || v >= 8)) return false;
        if (filters.ctcRange === '8-10 LPA' && (v < 8 || v >= 10)) return false;
        if (filters.ctcRange === '10+ LPA' && v < 10) return false;
      }
    }

    return true;
  });
}

export function computePlacementReportBundle(
  allPlacements: AdminPlacementRecord[],
  filteredPlacements: AdminPlacementRecord[],
  students: AdminStudentRecord[],
  companiesById: Map<string, CompanyRecord>,
  filters: PlacementReportFilters
): {
  stats: PlacementReportStats;
  monthlyTrends: MonthlyPlacementPoint[];
  coursePerformance: CoursePlacementMetric[];
  batchPerformance: BatchPlacementMetric[];
  companyHiring: CompanyHiringMetric[];
  salaryAnalysis: SalaryPackageAnalysis;
  statusBreakdown: DistributionRow[];
} {
  const scopedStudents = students.filter((s) => {
    if (filters.course !== 'All' && s.course !== filters.course) return false;
    if (filters.batch !== 'All' && s.batch !== filters.batch) return false;
    return true;
  });

  const verifiedFiltered = filteredPlacements.filter(isVerifiedForAnalytics);
  const placedIds = new Set(verifiedFiltered.map((p) => p.studentRecordId));
  const companiesHiring = new Set(verifiedFiltered.map((p) => p.companyId)).size;
  const annualCtcs = verifiedFiltered
    .filter((p) => p.salaryType === 'Annual CTC' && typeof p.annualCtcLpa === 'number')
    .map((p) => p.annualCtcLpa as number);

  const totalEligibleStudents = scopedStudents.length;
  const placedStudents = placedIds.size;
  const placementPercentage =
    totalEligibleStudents > 0
      ? Math.round((placedStudents / totalEligibleStudents) * 100)
      : 0;
  const averageAnnualCtcLpa =
    annualCtcs.length > 0
      ? Math.round((annualCtcs.reduce((s, v) => s + v, 0) / annualCtcs.length) * 10) / 10
      : 0;
  const highestAnnualCtcLpa = annualCtcs.length > 0 ? Math.max(...annualCtcs) : 0;

  const overviewScope = {
    academicYear: filters.academicYear,
    course: filters.course,
    batch: filters.batch,
  };

  // Batch-wise placement performance
  const batchMap = new Map<string, { eligible: number; placed: number }>();
  for (const s of scopedStudents) {
    const cur = batchMap.get(s.batch) ?? { eligible: 0, placed: 0 };
    cur.eligible += 1;
    if (placedIds.has(s.id)) cur.placed += 1;
    batchMap.set(s.batch, cur);
  }
  const batchPerformance: BatchPlacementMetric[] = Array.from(batchMap.entries())
    .map(([batch, data]) => ({
      batch,
      eligibleStudents: data.eligible,
      placedStudents: data.placed,
      percentage: data.eligible > 0 ? Math.round((data.placed / data.eligible) * 100) : 0,
    }))
    .sort((a, b) => a.batch.localeCompare(b.batch));

  // Status distribution strictly across the 6 supported statuses in filtered records
  const totalRecs = filteredPlacements.length || 1;
  const statusDefs: Array<{ status: PlacementStatus; barClass: string }> = [
    { status: 'Joined', barClass: 'bg-emerald-500' },
    { status: 'Placement Confirmed', barClass: 'bg-indigo-500' },
    { status: 'Offer Accepted', barClass: 'bg-[#2563EB]' },
    { status: 'Joining Pending', barClass: 'bg-amber-500' },
    { status: 'Not Joined', barClass: 'bg-slate-400' },
    { status: 'Placement Cancelled', barClass: 'bg-rose-500' },
  ];
  const statusBreakdown: DistributionRow[] = statusDefs.map(({ status, barClass }) => {
    const count = filteredPlacements.filter((p) => p.placementStatus === status).length;
    return {
      label: status,
      count,
      percentage: filteredPlacements.length > 0 ? Math.round((count / totalRecs) * 100) : 0,
      barClass,
    };
  });

  return {
    stats: {
      totalEligibleStudents,
      placedStudents,
      placementPercentage,
      companiesHiring,
      averageAnnualCtcLpa,
      highestAnnualCtcLpa,
    },
    monthlyTrends: computeMonthlyPlacementTrends(allPlacements, students, {
      course: filters.course,
      batch: filters.batch,
    }),
    coursePerformance: computeCourseWisePerformance(
      filteredPlacements,
      students,
      overviewScope
    ),
    batchPerformance,
    companyHiring: computeCompanyWiseHiring(
      filteredPlacements,
      students,
      companiesById,
      overviewScope
    ),
    salaryAnalysis: computeSalaryPackageAnalysis(
      filteredPlacements,
      students,
      overviewScope
    ),
    statusBreakdown,
  };
}
