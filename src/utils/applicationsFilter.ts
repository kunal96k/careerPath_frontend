import {
  APPLICATION_STATUS_LIST,
  TERMINAL_APPLICATION_STATUSES,
  type ApplicationSortOption,
  type AppliedDateRange,
  type JobCategory,
  type StudentApplication,
} from '../data/applicationsMockData';
import type { ApplicationStatus } from '../data/dashboardMockData';
import type { JobListing, JobType } from '../data/jobsMockData';

export interface ApplicationAdvancedFilters {
  statuses: ApplicationStatus[];
  employmentTypes: JobType[];
  appliedDateRange: AppliedDateRange;
  company: string;
  jobCategory: JobCategory | 'All';
}

export const INITIAL_APPLICATION_FILTERS: ApplicationAdvancedFilters = {
  statuses: [],
  employmentTypes: [],
  appliedDateRange: 'All',
  company: 'All',
  jobCategory: 'All',
};

export interface DerivedApplicationStats {
  totalApplied: number;
  underReview: number;
  interviewsScheduled: number;
  offersReceived: number;
  statusCounts: Record<ApplicationStatus, number>;
}

export function computeApplicationStats(
  applications: StudentApplication[]
): DerivedApplicationStats {
  const statusCounts = APPLICATION_STATUS_LIST.reduce(
    (acc, status) => {
      acc[status] = 0;
      return acc;
    },
    {} as Record<ApplicationStatus, number>
  );

  for (const app of applications) {
    statusCounts[app.status] = (statusCounts[app.status] || 0) + 1;
  }

  return {
    totalApplied: applications.length,
    underReview: statusCounts['Under Review'],
    interviewsScheduled: statusCounts['Interview Scheduled'],
    offersReceived: statusCounts['Offered'],
    statusCounts,
  };
}

export function canWithdrawApplication(application: StudentApplication): {
  allowed: boolean;
  reason?: string;
} {
  if (application.status === 'Withdrawn') {
    return { allowed: false, reason: 'Application has already been withdrawn.' };
  }
  if (TERMINAL_APPLICATION_STATUSES.includes(application.status)) {
    return {
      allowed: false,
      reason: `Withdrawal is not permitted once an application is ${application.status}.`,
    };
  }
  if (!application.withdrawalAllowed) {
    return {
      allowed: false,
      reason: 'Withdrawal is disabled for this placement drive.',
    };
  }
  return { allowed: true };
}

export function withdrawApplicationRecord(
  application: StudentApplication,
  reason: string,
  nowDateLabel = 'Dec 04, 2026',
  nowDateTimeLabel = 'Dec 04, 2026 · Just now',
  nowIso = '2026-12-04T14:30:00Z'
): StudentApplication {
  const check = canWithdrawApplication(application);
  if (!check.allowed) {
    return application;
  }

  const trimmedReason = reason.trim();
  const normalizedTimeline = application.timeline.map((ev) => ({
    ...ev,
    state: ev.state === 'current' ? ('completed' as const) : ev.state,
  }));

  const withdrawalEvent = {
    id: `ev-${application.id}-withdrawn-${Date.now()}`,
    stage: 'Withdrawn' as const,
    title: 'Application Withdrawn',
    dateTime: nowDateTimeLabel,
    description: trimmedReason
      ? `Withdrawn by student. Reason: ${trimmedReason}`
      : 'Application withdrawn by the student through CareerPath.',
    state: 'terminal' as const,
  };

  return {
    ...application,
    status: 'Withdrawn',
    withdrawalAllowed: false,
    lastUpdatedDate: nowDateLabel,
    lastUpdatedTimestamp: nowIso,
    currentStage: 'Withdrawn by Student',
    hrRemarks: trimmedReason
      ? `Student withdrew application (${trimmedReason}).`
      : 'Application was withdrawn by the student.',
    nextAction: undefined,
    timeline: [...normalizedTimeline, withdrawalEvent],
  };
}

export function countActiveApplicationFilters(filters: ApplicationAdvancedFilters): number {
  let count = 0;
  count += filters.statuses.length;
  count += filters.employmentTypes.length;
  if (filters.appliedDateRange !== 'All') count += 1;
  if (filters.company !== 'All') count += 1;
  if (filters.jobCategory !== 'All') count += 1;
  return count;
}

const REFERENCE_TODAY_MS = Date.parse('2026-12-04T23:59:59Z');

function matchesDateRange(appliedTimestamp: string, range: AppliedDateRange): boolean {
  if (range === 'All') return true;
  const appliedMs = Date.parse(appliedTimestamp);
  if (Number.isNaN(appliedMs)) return true;

  const diffDays = (REFERENCE_TODAY_MS - appliedMs) / (1000 * 60 * 60 * 24);
  if (range === 'Last 7 days') return diffDays <= 7;
  if (range === 'Last 14 days') return diffDays <= 14;
  if (range === 'Last 30 days') return diffDays <= 30;
  return true;
}

export function filterAndSortApplications(
  applications: StudentApplication[],
  searchQuery: string,
  activeStatusTab: ApplicationStatus | 'All',
  filters: ApplicationAdvancedFilters,
  sortBy: ApplicationSortOption
): StudentApplication[] {
  const query = searchQuery.trim().toLowerCase();

  const filtered = applications.filter((app) => {
    if (activeStatusTab !== 'All' && app.status !== activeStatusTab) {
      return false;
    }

    if (query) {
      const searchable = [app.company, app.designation, app.location, app.id]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) {
        return false;
      }
    }

    if (filters.statuses.length > 0 && !filters.statuses.includes(app.status)) {
      return false;
    }

    if (
      filters.employmentTypes.length > 0 &&
      !filters.employmentTypes.includes(app.employmentType)
    ) {
      return false;
    }

    if (!matchesDateRange(app.appliedTimestamp, filters.appliedDateRange)) {
      return false;
    }

    if (filters.company !== 'All' && app.company !== filters.company) {
      return false;
    }

    if (filters.jobCategory !== 'All' && app.jobCategory !== filters.jobCategory) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'recent-applied':
        return Date.parse(b.appliedTimestamp) - Date.parse(a.appliedTimestamp);
      case 'oldest-applied':
        return Date.parse(a.appliedTimestamp) - Date.parse(b.appliedTimestamp);
      case 'recent-updated':
        return Date.parse(b.lastUpdatedTimestamp) - Date.parse(a.lastUpdatedTimestamp);
      case 'company-asc':
        return a.company.localeCompare(b.company);
    }
  });
}

function inferJobCategory(job: JobListing): JobCategory {
  const text = `${job.designation} ${job.skills.join(' ')}`.toLowerCase();
  if (text.includes('full stack')) return 'Full Stack';
  if (text.includes('frontend') || text.includes('react')) return 'Frontend Engineering';
  if (text.includes('qa') || text.includes('test')) return 'Quality Assurance';
  if (text.includes('cloud') || text.includes('devops')) return 'Cloud & DevOps';
  if (text.includes('data') || text.includes('ai')) return 'AI & Data';
  return 'Backend Engineering';
}

export function buildApplicationFromJob(
  job: JobListing,
  resumeFileName: string,
  message?: string,
  sequenceNumber = 1050
): StudentApplication {
  const todayLabel = 'Dec 04, 2026';
  const nowIso = new Date('2026-12-04T14:45:00Z').toISOString();
  const appId = `APP-2026-${sequenceNumber}`;
  const trimmedMessage = message?.trim();

  return {
    id: appId,
    jobId: job.id,
    company: job.company,
    companyInitials: job.companyInitials,
    companyTint: job.companyTint,
    companyWebsite: job.companyWebsite,
    companyLocation: job.location,
    designation: job.designation,
    jobDescriptionSummary: job.description,
    location: job.location,
    employmentType: job.employmentType,
    workMode: job.workMode,
    salaryPackage: job.salaryPackage,
    skills: job.skills,
    jobCategory: inferJobCategory(job),
    appliedDate: todayLabel,
    appliedTimestamp: nowIso,
    lastUpdatedDate: todayLabel,
    lastUpdatedTimestamp: nowIso,
    status: 'Applied',
    resumeFileName,
    applicationMessage: trimmedMessage || undefined,
    currentStage: 'Application Received',
    hrRemarks: 'Application submitted via CareerPath Jobs module and queued for initial screening.',
    nextAction: 'You will receive an update once the recruiting team begins reviewing your profile.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: `ev-${appId}-1`,
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: `${todayLabel} · Just now`,
        description: trimmedMessage
          ? `Application received with resume ${resumeFileName} and student note.`
          : `Application successfully received with resume ${resumeFileName}.`,
        state: 'current',
      },
    ],
  };
}
