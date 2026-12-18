import type {
  AdminApplicationRecord,
  AdminStatCard,
  ApplicationStatusCount,
  DistributionStatus,
  MonthlyPlacementTrend,
  PlacementOverviewMetrics,
} from '../data/adminDashboardMockData';
import type { AdminManagedApplication } from '../data/adminApplicationsMockData';
import { requestJson } from './studentApi';

export interface AdminDashboardMetricsDto {
  totalStudents: number;
  activeStudents: number;
  verifiedStudents: number;
  activeJobs: number;
  totalJobs: number;
  activeHiringPartners: number;
  totalCompanies: number;
  totalApplications: number;
  awaitingReview: number;
  shortlisted: number;
  interviewScheduled: number;
  selected: number;
  offered: number;
  placedStudents: number;
  seekingPlacement: number;
  activeInterviews: number;
  averagePackageLpa: string;
}

export interface AdminDashboardResponseDto {
  metrics: AdminDashboardMetricsDto;
  monthlyTrends: MonthlyPlacementTrend[];
  statusDistribution: Array<{ status: DistributionStatus | string; count: number }>;
  recentApplications: AdminManagedApplication[];
}

export interface PagedApiResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

const STATUS_STYLE_MAP: Record<
  DistributionStatus,
  { barClass: string; textClass: string }
> = {
  Applied: { barClass: 'bg-blue-500', textClass: 'text-blue-700' },
  'Under Review': { barClass: 'bg-amber-500', textClass: 'text-amber-700' },
  Shortlisted: { barClass: 'bg-purple-500', textClass: 'text-purple-700' },
  'Interview Scheduled': { barClass: 'bg-indigo-600', textClass: 'text-indigo-700' },
  Selected: { barClass: 'bg-emerald-500', textClass: 'text-emerald-700' },
  Offered: { barClass: 'bg-teal-600', textClass: 'text-teal-700' },
  Rejected: { barClass: 'bg-rose-500', textClass: 'text-rose-700' },
};

const ORDERED_DISTRIBUTION_STATUSES: DistributionStatus[] = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Offered',
  'Rejected',
];

export function buildDashboardStatCards(metrics: AdminDashboardMetricsDto): AdminStatCard[] {
  return [
    {
      id: 'total-students',
      label: 'Total Students',
      value: metrics.totalStudents,
      formattedValue: metrics.totalStudents.toLocaleString(),
      description: 'Registered on portal',
      trend: `${metrics.verifiedStudents.toLocaleString()} verified`,
      trendPositive: true,
    },
    {
      id: 'active-jobs',
      label: 'Active Jobs',
      value: metrics.activeJobs,
      formattedValue: metrics.activeJobs.toLocaleString(),
      description: 'Open placement drives',
      trend: `${metrics.activeHiringPartners.toLocaleString()} active hiring partners`,
      trendPositive: true,
    },
    {
      id: 'total-applications',
      label: 'Total Applications',
      value: metrics.totalApplications,
      formattedValue: metrics.totalApplications.toLocaleString(),
      description: 'Submitted by students',
      trend: `${metrics.awaitingReview.toLocaleString()} awaiting / in review`,
      trendPositive: true,
    },
    {
      id: 'shortlisted-students',
      label: 'Shortlisted Students',
      value: metrics.shortlisted,
      formattedValue: metrics.shortlisted.toLocaleString(),
      description: 'Shortlisted for rounds',
      trend: `${metrics.activeInterviews.toLocaleString()} active interview rounds`,
      trendPositive: true,
    },
    {
      id: 'upcoming-interviews',
      label: 'Selected Candidates',
      value: metrics.selected,
      formattedValue: metrics.selected.toLocaleString(),
      description: 'Cleared interview stages',
      trend: 'Ready for offer release',
      trendPositive: true,
    },
    {
      id: 'placed-students',
      label: 'Placed Students',
      value: metrics.placedStudents,
      formattedValue: metrics.placedStudents.toLocaleString(),
      description: 'Verified offers & placements',
      trend: `${metrics.offered.toLocaleString()} formal offers extended`,
      trendPositive: true,
    },
  ];
}

export function buildOverviewMetrics(metrics: AdminDashboardMetricsDto): PlacementOverviewMetrics {
  return {
    totalStudents: metrics.totalStudents,
    placedStudents: metrics.placedStudents,
    seekingPlacement: metrics.seekingPlacement,
    activeHiringPartners: metrics.activeHiringPartners,
    averagePackageLpa: metrics.averagePackageLpa || '—',
  };
}

export function mapStatusDistribution(
  raw: Array<{ status: string; count: number }>
): ApplicationStatusCount[] {
  const byStatus = new Map<string, number>();
  for (const item of raw) {
    byStatus.set(item.status, item.count);
  }
  return ORDERED_DISTRIBUTION_STATUSES.map((status) => ({
    status,
    count: byStatus.get(status) ?? 0,
    ...STATUS_STYLE_MAP[status],
  }));
}

export function toRecentAdminApplicationRecord(
  app: AdminManagedApplication,
  lookups: {
    studentsById: Map<string, { fullName?: string; initials?: string; avatarTint?: string; studentId?: string; course?: string; batch?: string; email?: string; education?: Array<{ score?: string }> }>;
    companiesById: Map<string, { name?: string }>;
    jobsById: Map<string, { title?: string; location?: string; salaryMin?: string; salaryMax?: string; salaryPeriod?: string }>;
  },
  formatDate: (iso: string) => string
): AdminApplicationRecord {
  const stu = lookups.studentsById.get(app.studentRecordId);
  const comp = lookups.companiesById.get(app.companyId);
  const job = lookups.jobsById.get(app.jobId);

  const validStatus: DistributionStatus = ORDERED_DISTRIBUTION_STATUSES.includes(
    app.status as DistributionStatus
  )
    ? (app.status as DistributionStatus)
    : app.status === 'Withdrawn'
      ? 'Rejected'
      : 'Applied';

  const mappedStatus: DistributionStatus =
    (app.interviewRounds?.some(
      (r) => r.status === 'Scheduled' || r.status === 'Rescheduled'
    ) ?? false) &&
    !['Selected', 'Offered', 'Rejected', 'Withdrawn'].includes(app.status)
      ? 'Interview Scheduled'
      : validStatus;

  const pkg =
    app.offer?.offeredCtc ||
    (job?.salaryMax
      ? `${job.salaryMin ? `${job.salaryMin}–` : ''}${job.salaryMax} ${job.salaryPeriod === 'Per Month (INR)' ? 'INR/mo' : 'LPA'}`
      : 'Not Disclosed');

  return {
    id: app.id,
    studentName: stu?.fullName ?? 'Student',
    studentInitials: stu?.initials ?? 'ST',
    studentAvatarTint: stu?.avatarTint ?? 'bg-blue-50 text-[#2563EB] border-blue-200',
    studentId: stu?.studentId ?? app.studentRecordId,
    cohort: stu ? `${stu.course || 'CareerPath'} · ${stu.batch || 'Current'}` : 'CareerPath',
    studentEmail: stu?.email ?? '',
    cgpa: stu?.education?.[0]?.score ?? '—',
    company: comp?.name ?? 'Partner Company',
    jobRole: job?.title ?? 'Job Role',
    location: job?.location ?? 'India',
    packageRange: pkg,
    appliedDate: formatDate(app.appliedDate),
    status: mappedStatus,
    resumeFile: app.submittedResume?.fileName || 'Resume.pdf',
    coordinatorNote:
      app.internalNotes?.[0]?.text ||
      app.coverLetter ||
      app.eligibilitySummary ||
      '',
  };
}

export const adminDashboardApi = {
  getDashboard(token: string) {
    return requestJson<AdminDashboardResponseDto>('/api/v1/admin/dashboard', { token });
  },
};
