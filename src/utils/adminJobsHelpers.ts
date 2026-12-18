import type { CompanyRecord } from '../data/adminCompaniesMockData';
import type {
  AdminJobRecord,
  AdminJobStatus,
  JobEmploymentType,
  JobExperienceLevel,
  JobSalaryPeriod,
  JobSalaryVisibility,
  JobWorkMode,
} from '../data/adminJobsMockData';
import { getSafeExternalUrl, sanitizeCsvCell, validateSafeTextField } from './inputSecurity';

export const JOBS_REFERENCE_DATE = '2026-12-06';

export function getTodayJobIsoDate(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export interface AllJobsSummaryStats {
  totalJobs: number;
  activeJobs: number;
  draftJobs: number;
  expiredJobs: number;
}

export interface ActiveJobsSummaryStats {
  totalActiveJobs: number;
  totalOpenPositions: number;
  totalApplicationsReceived: number;
  deadlinesApproaching: number;
}

export interface ExpiredJobsSummaryStats {
  totalExpiredJobs: number;
  companiesHiring: number;
  totalApplicationsReceived: number;
  recentlyExpiredJobs: number;
}

export type JobDeadlineFilter = 'All' | 'Approaching (7d)' | 'This Month' | 'Passed';
export type AllJobsSortOption = 'newest' | 'oldest' | 'deadline-asc' | 'deadline-desc';
export type ExpiredJobsSortOption = 'expiry-desc' | 'expiry-asc' | 'published-desc' | 'published-asc';

export interface AllJobsFilterCriteria {
  search: string;
  companyId: 'All' | string;
  employmentType: 'All' | JobEmploymentType;
  workMode: 'All' | JobWorkMode;
  status: 'All' | AdminJobStatus;
  experienceLevel: 'All' | JobExperienceLevel;
  deadlineFilter: JobDeadlineFilter;
  sortBy: AllJobsSortOption;
}

export interface ActiveJobsFilterCriteria {
  search: string;
  companyId: 'All' | string;
  course: 'All' | string;
  batch: 'All' | string;
  employmentType: 'All' | JobEmploymentType;
  workMode: 'All' | JobWorkMode;
  deadlineFilter: 'All' | 'Approaching (5d)' | 'Within 14 Days' | 'Later';
  sortBy: 'newest' | 'oldest' | 'deadline-asc';
}

export interface ExpiredJobsFilterCriteria {
  search: string;
  companyId: 'All' | string;
  employmentType: 'All' | JobEmploymentType;
  expiryWindow: 'All' | 'Last 7 Days' | 'Last 30 Days' | 'Older';
  sortBy: ExpiredJobsSortOption;
}

export interface JobFormValidationInput {
  title: string;
  companyId: string;
  openPositions: string;
  location: string;
  summary: string;
  description: string;
  salaryVisibility: JobSalaryVisibility;
  salaryMin: string;
  salaryMax: string;
  salaryPeriod: JobSalaryPeriod;
  eligibleCourses?: string[];
  eligibleBatches?: string[];
  minimumQualification: string;
  applicationStartDate: string;
  applicationDeadline: string;
  externalApplicationUrl: string;
}

/**
 * Single source of truth for effective job status.
 * Any Published job whose application deadline has passed is automatically treated as Expired
 * so it can never appear as an active opportunity to students.
 */
export function resolveEffectiveJobStatus(
  job: Pick<AdminJobRecord, 'status' | 'applicationDeadline'>,
  referenceDate = JOBS_REFERENCE_DATE
): AdminJobStatus {
  if (
    job.status === 'Published' &&
    job.applicationDeadline &&
    job.applicationDeadline < referenceDate
  ) {
    return 'Expired';
  }
  return job.status;
}

export function isJobActiveForStudents(
  job: AdminJobRecord,
  referenceDate = JOBS_REFERENCE_DATE
): boolean {
  return (
    !job.archived &&
    job.applicationsEnabled &&
    resolveEffectiveJobStatus(job, referenceDate) === 'Published'
  );
}

export function getDaysUntilDeadline(
  deadlineIso: string,
  referenceDate = JOBS_REFERENCE_DATE
): number | null {
  if (!deadlineIso) return null;
  const target = new Date(`${deadlineIso}T00:00:00Z`).getTime();
  const ref = new Date(`${referenceDate}T00:00:00Z`).getTime();
  if (Number.isNaN(target) || Number.isNaN(ref)) return null;
  return Math.round((target - ref) / (24 * 60 * 60 * 1000));
}

export function isDeadlineApproaching(
  job: AdminJobRecord,
  referenceDate = JOBS_REFERENCE_DATE,
  thresholdDays = 5
): boolean {
  if (resolveEffectiveJobStatus(job, referenceDate) !== 'Published') return false;
  const days = getDaysUntilDeadline(job.applicationDeadline, referenceDate);
  return days !== null && days >= 0 && days <= thresholdDays;
}

export function formatJobSalaryDisplay(
  job: Pick<AdminJobRecord, 'salaryVisibility' | 'salaryMin' | 'salaryMax' | 'salaryPeriod'>
): string {
  if (job.salaryVisibility === 'Hide Salary' || job.salaryVisibility === 'Not Disclosed') {
    return 'Not Disclosed';
  }
  if (job.salaryVisibility === 'Salary Negotiable') {
    if (job.salaryMin && job.salaryMax) {
      return job.salaryPeriod === 'Per Month (INR)'
        ? `₹${Number(job.salaryMin).toLocaleString('en-IN')}–${Number(job.salaryMax).toLocaleString('en-IN')}/mo (Neg.)`
        : `${job.salaryMin}–${job.salaryMax} LPA (Neg.)`;
    }
    return 'Negotiable';
  }
  const min = job.salaryMin.trim();
  const max = job.salaryMax.trim();
  if (!min && !max) return 'Not Disclosed';
  if (job.salaryPeriod === 'Per Month (INR)') {
    const minStr = min ? `₹${Number(min).toLocaleString('en-IN')}` : '';
    const maxStr = max ? `₹${Number(max).toLocaleString('en-IN')}` : '';
    if (minStr && maxStr && min !== max) return `${minStr} – ${maxStr} / mo`;
    return `${minStr || maxStr} / mo`;
  }
  if (min && max && min !== max) return `${min} – ${max} LPA`;
  return `${min || max} LPA`;
}

export function computeAllJobsStats(
  jobs: AdminJobRecord[],
  referenceDate = JOBS_REFERENCE_DATE
): AllJobsSummaryStats {
  const nonArchived = jobs.filter((j) => !j.archived);
  let activeJobs = 0;
  let draftJobs = 0;
  let expiredJobs = 0;

  for (const job of nonArchived) {
    const effective = resolveEffectiveJobStatus(job, referenceDate);
    if (effective === 'Published') activeJobs += 1;
    else if (effective === 'Draft') draftJobs += 1;
    else if (effective === 'Expired') expiredJobs += 1;
  }

  return {
    totalJobs: nonArchived.length,
    activeJobs,
    draftJobs,
    expiredJobs,
  };
}

export function computeActiveJobsStats(
  jobs: AdminJobRecord[],
  referenceDate = JOBS_REFERENCE_DATE
): ActiveJobsSummaryStats {
  const active = jobs.filter((j) => !j.archived && resolveEffectiveJobStatus(j, referenceDate) === 'Published');
  let totalOpenPositions = 0;
  let totalApplicationsReceived = 0;
  let deadlinesApproaching = 0;

  for (const job of active) {
    totalOpenPositions += job.openPositions;
    totalApplicationsReceived += job.applicationsCount;
    if (isDeadlineApproaching(job, referenceDate, 5)) {
      deadlinesApproaching += 1;
    }
  }

  return {
    totalActiveJobs: active.length,
    totalOpenPositions,
    totalApplicationsReceived,
    deadlinesApproaching,
  };
}

export function computeExpiredJobsStats(
  jobs: AdminJobRecord[],
  referenceDate = JOBS_REFERENCE_DATE
): ExpiredJobsSummaryStats {
  const expired = jobs.filter((j) => !j.archived && resolveEffectiveJobStatus(j, referenceDate) === 'Expired');
  const companiesSet = new Set<string>();
  let totalApplicationsReceived = 0;
  let recentlyExpiredJobs = 0;

  for (const job of expired) {
    companiesSet.add(job.companyId);
    totalApplicationsReceived += job.applicationsCount;
    const days = getDaysUntilDeadline(job.applicationDeadline, referenceDate);
    if (days !== null && days < 0 && days >= -14) {
      recentlyExpiredJobs += 1;
    }
  }

  return {
    totalExpiredJobs: expired.length,
    companiesHiring: companiesSet.size,
    totalApplicationsReceived,
    recentlyExpiredJobs,
  };
}

export function filterAndSortAllJobs(
  jobs: AdminJobRecord[],
  companies: CompanyRecord[],
  criteria: AllJobsFilterCriteria,
  referenceDate = JOBS_REFERENCE_DATE
): AdminJobRecord[] {
  const q = criteria.search.trim().toLowerCase();
  const companyMap = new Map(companies.map((c) => [c.id, c.name.toLowerCase()]));

  const filtered = jobs.filter((job) => {
    if (job.archived) return false;
    const effectiveStatus = resolveEffectiveJobStatus(job, referenceDate);

    if (criteria.companyId !== 'All' && job.companyId !== criteria.companyId) return false;
    if (criteria.employmentType !== 'All' && job.employmentType !== criteria.employmentType) return false;
    if (criteria.workMode !== 'All' && job.workMode !== criteria.workMode) return false;
    if (criteria.status !== 'All' && effectiveStatus !== criteria.status) return false;
    if (criteria.experienceLevel !== 'All' && job.experienceLevel !== criteria.experienceLevel) return false;

    if (criteria.deadlineFilter !== 'All') {
      const days = getDaysUntilDeadline(job.applicationDeadline, referenceDate);
      if (criteria.deadlineFilter === 'Approaching (7d)') {
        if (days === null || days < 0 || days > 7) return false;
      } else if (criteria.deadlineFilter === 'This Month') {
        if (!job.applicationDeadline.startsWith(referenceDate.slice(0, 7))) return false;
      } else if (criteria.deadlineFilter === 'Passed') {
        if (days === null || days >= 0) return false;
      }
    }

    if (q) {
      const companyName = companyMap.get(job.companyId) ?? '';
      const matches =
        job.title.toLowerCase().includes(q) ||
        job.jobCode.toLowerCase().includes(q) ||
        companyName.includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.category.toLowerCase().includes(q);
      if (!matches) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sortBy) {
      case 'oldest':
        return a.createdDate.localeCompare(b.createdDate);
      case 'deadline-asc':
        return (a.applicationDeadline || '9999-12-31').localeCompare(
          b.applicationDeadline || '9999-12-31'
        );
      case 'deadline-desc':
        return (b.applicationDeadline || '').localeCompare(a.applicationDeadline || '');
      case 'newest':
      default:
        return b.createdDate.localeCompare(a.createdDate);
    }
  });
}

export function filterAndSortActiveJobs(
  jobs: AdminJobRecord[],
  companies: CompanyRecord[],
  criteria: ActiveJobsFilterCriteria,
  referenceDate = JOBS_REFERENCE_DATE
): AdminJobRecord[] {
  const q = criteria.search.trim().toLowerCase();
  const companyMap = new Map(companies.map((c) => [c.id, c.name.toLowerCase()]));

  const activeOnly = jobs.filter(
    (job) => !job.archived && resolveEffectiveJobStatus(job, referenceDate) === 'Published'
  );

  const filtered = activeOnly.filter((job) => {
    if (criteria.companyId !== 'All' && job.companyId !== criteria.companyId) return false;
    if (criteria.course !== 'All' && !job.eligibleCourses.includes(criteria.course)) return false;
    if (criteria.batch !== 'All' && !job.eligibleBatches.includes(criteria.batch)) return false;
    if (criteria.employmentType !== 'All' && job.employmentType !== criteria.employmentType) return false;
    if (criteria.workMode !== 'All' && job.workMode !== criteria.workMode) return false;

    if (criteria.deadlineFilter !== 'All') {
      const days = getDaysUntilDeadline(job.applicationDeadline, referenceDate);
      if (criteria.deadlineFilter === 'Approaching (5d)') {
        if (days === null || days < 0 || days > 5) return false;
      } else if (criteria.deadlineFilter === 'Within 14 Days') {
        if (days === null || days < 0 || days > 14) return false;
      } else if (criteria.deadlineFilter === 'Later') {
        if (days === null || days <= 14) return false;
      }
    }

    if (q) {
      const companyName = companyMap.get(job.companyId) ?? '';
      if (
        !job.title.toLowerCase().includes(q) &&
        !companyName.includes(q) &&
        !job.location.toLowerCase().includes(q)
      ) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (criteria.sortBy === 'oldest') {
      return (a.publishedDate || a.createdDate).localeCompare(b.publishedDate || b.createdDate);
    }
    if (criteria.sortBy === 'deadline-asc') {
      return (a.applicationDeadline || '9999-12-31').localeCompare(
        b.applicationDeadline || '9999-12-31'
      );
    }
    return (b.publishedDate || b.createdDate).localeCompare(a.publishedDate || a.createdDate);
  });
}

export function filterAndSortExpiredJobs(
  jobs: AdminJobRecord[],
  companies: CompanyRecord[],
  criteria: ExpiredJobsFilterCriteria,
  referenceDate = JOBS_REFERENCE_DATE
): AdminJobRecord[] {
  const q = criteria.search.trim().toLowerCase();
  const companyMap = new Map(companies.map((c) => [c.id, c.name.toLowerCase()]));

  const expiredOnly = jobs.filter(
    (job) => !job.archived && resolveEffectiveJobStatus(job, referenceDate) === 'Expired'
  );

  const filtered = expiredOnly.filter((job) => {
    if (criteria.companyId !== 'All' && job.companyId !== criteria.companyId) return false;
    if (criteria.employmentType !== 'All' && job.employmentType !== criteria.employmentType) return false;

    if (criteria.expiryWindow !== 'All') {
      const days = getDaysUntilDeadline(job.applicationDeadline, referenceDate);
      if (days === null) return false;
      const daysAgo = -days;
      if (criteria.expiryWindow === 'Last 7 Days' && daysAgo > 7) return false;
      if (criteria.expiryWindow === 'Last 30 Days' && daysAgo > 30) return false;
      if (criteria.expiryWindow === 'Older' && daysAgo <= 30) return false;
    }

    if (q) {
      const companyName = companyMap.get(job.companyId) ?? '';
      if (
        !job.title.toLowerCase().includes(q) &&
        !companyName.includes(q) &&
        !job.location.toLowerCase().includes(q)
      ) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sortBy) {
      case 'expiry-asc':
        return a.applicationDeadline.localeCompare(b.applicationDeadline);
      case 'published-desc':
        return (b.publishedDate || b.createdDate).localeCompare(a.publishedDate || a.createdDate);
      case 'published-asc':
        return (a.publishedDate || a.createdDate).localeCompare(b.publishedDate || b.createdDate);
      case 'expiry-desc':
      default:
        return b.applicationDeadline.localeCompare(a.applicationDeadline);
    }
  });
}

export function validateJobForm(
  input: JobFormValidationInput,
  options?: { isDraft?: boolean }
): Record<string, string> {
  const errors: Record<string, string> = {};
  const isDraft = options?.isDraft ?? false;

  const titleErr = validateSafeTextField(input.title, {
    label: 'Job title',
    required: true,
    minLength: 3,
    maxLength: 100,
  });
  if (titleErr) errors.title = titleErr;

  if (!input.companyId.trim()) {
    errors.companyId = 'Please select a hiring partner company.';
  }

  const openingsNum = Number(input.openPositions);
  if (!input.openPositions.trim() || Number.isNaN(openingsNum) || openingsNum < 1 || openingsNum > 500) {
    errors.openPositions = 'Enter a valid number of open positions (1–500).';
  }

  const locationErr = validateSafeTextField(input.location, {
    label: 'Job location',
    required: !isDraft,
    maxLength: 80,
  });
  if (locationErr) errors.location = locationErr;

  const summaryErr = validateSafeTextField(input.summary, {
    label: 'Job summary',
    required: !isDraft,
    maxWords: 80,
    maxLines: 6,
  });
  if (summaryErr) errors.summary = summaryErr;

  const descErr = validateSafeTextField(input.description, {
    label: 'Job description',
    required: !isDraft,
    maxWords: 400,
    maxLines: 24,
  });
  if (descErr) errors.description = descErr;

  if (input.salaryVisibility === 'Show Salary' && (input.salaryMin.trim() || input.salaryMax.trim())) {
    const minVal = input.salaryMin.trim() ? Number(input.salaryMin) : NaN;
    const maxVal = input.salaryMax.trim() ? Number(input.salaryMax) : NaN;
    if (input.salaryMin.trim() && (Number.isNaN(minVal) || minVal <= 0)) {
      errors.salaryMin = 'Enter a valid positive minimum salary.';
    }
    if (input.salaryMax.trim() && (Number.isNaN(maxVal) || maxVal <= 0)) {
      errors.salaryMax = 'Enter a valid positive maximum salary.';
    }
    if (!Number.isNaN(minVal) && !Number.isNaN(maxVal) && maxVal < minVal) {
      errors.salaryMax = 'Maximum salary cannot be lower than minimum salary.';
    }
  }

  if (!isDraft) {
    if (!input.minimumQualification.trim()) {
      errors.minimumQualification = 'Minimum qualification is required.';
    }
    if (!input.applicationStartDate) {
      errors.applicationStartDate = 'Application start date is required.';
    }
    if (!input.applicationDeadline) {
      errors.applicationDeadline = 'Application deadline is required.';
    }
  }

  if (
    input.applicationStartDate &&
    input.applicationDeadline &&
    input.applicationDeadline < input.applicationStartDate
  ) {
    errors.applicationDeadline = 'Application deadline cannot be earlier than the start date.';
  }

  if (input.externalApplicationUrl.trim()) {
    const safe = getSafeExternalUrl(input.externalApplicationUrl.trim());
    if (!safe) {
      errors.externalApplicationUrl = 'Enter a valid http:// or https:// external application URL.';
    }
  }

  return errors;
}

export function validateReopenDeadline(
  newDeadline: string,
  referenceDate = JOBS_REFERENCE_DATE
): string | undefined {
  if (!newDeadline.trim()) {
    return 'Please select an updated future application deadline before reopening.';
  }
  if (newDeadline < referenceDate) {
    return `Updated deadline must be on or after ${referenceDate}.`;
  }
  return undefined;
}

export function exportJobsToCsv(
  jobs: AdminJobRecord[],
  companies: CompanyRecord[],
  referenceDate = JOBS_REFERENCE_DATE
): string {
  const companyMap = new Map(companies.map((c) => [c.id, c.name]));

  const header = [
    'Job Code',
    'Job Title',
    'Company',
    'Location',
    'Employment Type',
    'Work Mode',
    'Salary / CTC',
    'Open Positions',
    'Applications Received',
    'Application Deadline',
    'Job Status',
  ].join(',');

  const rows = jobs.map((job) =>
    [
      job.jobCode,
      job.title,
      companyMap.get(job.companyId) ?? 'Unknown Company',
      job.location,
      job.employmentType,
      job.workMode,
      formatJobSalaryDisplay(job),
      String(job.openPositions),
      String(job.applicationsCount),
      job.applicationDeadline || '—',
      resolveEffectiveJobStatus(job, referenceDate),
    ]
      .map(sanitizeCsvCell)
      .join(',')
  );

  return [header, ...rows].join('\n');
}
