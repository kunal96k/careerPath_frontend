import type {
  ApplicationReportFilters,
  DistributionRow,
  MonthlyCountTrendPoint,
  PlacementReportFilters,
  StudentReportFilters,
} from './adminReportsHelpers';
import { requestJson } from './studentApi';

export interface ReportFilterOptionsDto {
  courses: string[];
  batches: string[];
  companies: Array<{ id: string; name: string }>;
  jobs: Array<{ id: string; title: string; companyId: string; employmentType: string }>;
  academicYears: string[];
}

export interface StudentReportRowDto {
  id: string;
  studentId: string;
  fullName: string;
  firstName: string;
  lastName: string;
  initials: string;
  avatarTint: string;
  avatarUrl: string;
  course: string;
  batch: string;
  registrationDate: string;
  verificationStatus: 'Pending' | 'Verified' | 'Rejected' | 'Under Review';
  accountStatus: 'Active' | 'Inactive';
  profileCompletion: number;
}

export interface StudentReportResponseDto {
  generatedAtIso: string;
  generatedAtDisplay: string;
  reportingPeriod: string;
  trendSubtitle: string;
  currentSeriesLabel: string;
  previousSeriesLabel: string;
  stats: {
    totalStudents: number;
    activeStudents: number;
    verifiedStudents: number;
    pendingVerification: number;
    inactiveStudents: number;
    averageProfileCompletion: number;
  };
  registrationTrends: {
    points: MonthlyCountTrendPoint[];
    growthPercent: number;
  };
  courseDistribution: DistributionRow[];
  batchDistribution: Array<{
    batch: string;
    total: number;
    active: number;
    inactive: number;
  }>;
  verificationAnalysis: DistributionRow[];
  profileCompletionAnalysis: DistributionRow[];
  rows: StudentReportRowDto[];
}

export interface ApplicationReportRowDto {
  id: string;
  applicationCode: string;
  studentRecordId: string;
  studentName: string;
  studentCode: string;
  course: string;
  batch: string;
  jobId: string;
  jobTitle: string;
  companyId: string;
  companyName: string;
  employmentType: string;
  appliedDate: string;
  status:
    | 'Applied'
    | 'Under Review'
    | 'Shortlisted'
    | 'Selected'
    | 'Offered'
    | 'Rejected'
    | 'Withdrawn';
  lastUpdated: string;
}

export interface ApplicationReportResponseDto {
  generatedAtIso: string;
  generatedAtDisplay: string;
  reportingPeriod: string;
  trendSubtitle: string;
  currentSeriesLabel: string;
  previousSeriesLabel: string;
  stats: {
    total: number;
    applied: number;
    underReview: number;
    shortlisted: number;
    selected: number;
    offered: number;
    rejected: number;
  };
  statusBreakdown: DistributionRow[];
  monthlyTrends: {
    points: MonthlyCountTrendPoint[];
    growthPercent: number;
  };
  companyWise: Array<{
    companyId: string;
    companyName: string;
    jobTitles: string[];
    total: number;
    shortlisted: number;
    selected: number;
    offered: number;
  }>;
  jobWise: Array<{
    jobId: string;
    jobTitle: string;
    companyName: string;
    openings: number;
    applicationsReceived: number;
    shortlisted: number;
    selected: number;
  }>;
  courseWise: Array<{
    course: string;
    totalStudents: number;
    applicationsSubmitted: number;
    shortlisted: number;
    offered: number;
  }>;
  funnel: Array<{
    stage: 'Applied' | 'Under Review' | 'Shortlisted' | 'Selected' | 'Offered';
    count: number;
    percentageOfTotal: number;
    stepConversionPercent: number;
  }>;
  rows: ApplicationReportRowDto[];
}

export interface PlacementReportRowDto {
  id: string;
  placementCode: string;
  studentRecordId: string;
  studentName: string;
  studentCode: string;
  course: string;
  batch: string;
  companyId: string;
  companyName: string;
  designation: string;
  salaryType: 'Annual CTC' | 'Monthly Salary' | 'Internship Stipend';
  annualCtcLpa?: number | null;
  monthlyAmount?: number | null;
  currency: string;
  packageDisplay: string;
  placementDate: string;
  placementStatus:
    | 'Offer Accepted'
    | 'Placement Confirmed'
    | 'Joined'
    | 'Joining Pending'
    | 'Not Joined'
    | 'Placement Cancelled';
  joiningStatus: 'Pending' | 'Joined' | 'Not Joined';
  academicYear: string;
  verifiedPlacement: boolean;
}

export interface PlacementReportResponseDto {
  generatedAtIso: string;
  generatedAtDisplay: string;
  reportingPeriod: string;
  trendSubtitle: string;
  currentYearLabel: string;
  previousYearLabel: string;
  stats: {
    totalEligibleStudents: number;
    placedStudents: number;
    placementPercentage: number;
    companiesHiring: number;
    averageAnnualCtcLpa: number;
    highestAnnualCtcLpa: number;
  };
  monthlyTrends: Array<{
    monthKey: string;
    monthLabel: string;
    currentYearCount: number;
    previousYearCount: number;
  }>;
  coursePerformance: Array<{
    course: string;
    eligibleStudents: number;
    placedStudents: number;
    percentage: number;
  }>;
  batchPerformance: Array<{
    batch: string;
    eligibleStudents: number;
    placedStudents: number;
    percentage: number;
  }>;
  companyHiring: Array<{
    companyId: string;
    companyName: string;
    hiredCount: number;
    roles: string[];
    contributionPercent: number;
  }>;
  salaryAnalysis: {
    annualCtcCount: number;
    nonAnnualCount: number;
    averageCtcLpa: number;
    highestCtcLpa: number;
    lowestCtcLpa: number;
    bands: Array<{ label: string; count: number; percentage: number }>;
  };
  statusBreakdown: DistributionRow[];
  rows: PlacementReportRowDto[];
}

export function buildReportQueryString(
  filters: Record<string, string | undefined | null>
): string {
  const params = new URLSearchParams();
  for (const [key, raw] of Object.entries(filters)) {
    const val = raw?.trim();
    if (val && val !== 'All') {
      params.set(key, val);
    }
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const adminReportsApi = {
  getFilterOptions(token: string) {
    return requestJson<ReportFilterOptionsDto>('/api/v1/admin/reports/filter-options', {
      token,
    });
  },

  getStudentReport(token: string, filters: Partial<StudentReportFilters> = {}) {
    const query = buildReportQueryString({
      academicYear: filters.academicYear,
      dateRange: filters.dateRange,
      course: filters.course,
      batch: filters.batch,
      verificationStatus: filters.verificationStatus,
      accountStatus: filters.accountStatus,
      profileCompletion: filters.profileCompletion,
    });
    return requestJson<StudentReportResponseDto>(`/api/v1/admin/reports/students${query}`, {
      token,
    });
  },

  getApplicationReport(token: string, filters: Partial<ApplicationReportFilters> = {}) {
    const query = buildReportQueryString({
      academicYear: filters.academicYear,
      dateRange: filters.dateRange,
      companyId: filters.companyId,
      jobId: filters.jobId,
      course: filters.course,
      batch: filters.batch,
      status: filters.status,
      employmentType: filters.employmentType,
    });
    return requestJson<ApplicationReportResponseDto>(
      `/api/v1/admin/reports/applications${query}`,
      { token }
    );
  },

  getPlacementReport(token: string, filters: Partial<PlacementReportFilters> = {}) {
    const query = buildReportQueryString({
      academicYear: filters.academicYear,
      dateRange: filters.dateRange,
      course: filters.course,
      batch: filters.batch,
      companyId: filters.companyId,
      designation: filters.designation,
      placementStatus: filters.placementStatus,
      joiningStatus: filters.joiningStatus,
      ctcRange: filters.ctcRange,
    });
    return requestJson<PlacementReportResponseDto>(
      `/api/v1/admin/reports/placements${query}`,
      { token }
    );
  },
};
