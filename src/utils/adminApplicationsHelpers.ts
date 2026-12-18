import type { CompanyRecord } from '../data/adminCompaniesMockData';
import type { AdminJobRecord } from '../data/adminJobsMockData';
import type { AdminStudentRecord } from '../data/adminStudentsMockData';
import type {
  AdminApplicationStatus,
  AdminManagedApplication,
  ApplicationEligibilityStatus,
  OfferResponseStatus,
  RejectionCategory,
} from '../data/adminApplicationsMockData';
import { sanitizeCsvCell, validateSafeTextField } from './inputSecurity';

export const APPLICATIONS_REFERENCE_DATE = '2026-12-06';

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthDateRange(referenceDate = getTodayIsoDate()): {
  dateFrom: string;
  dateTo: string;
} {
  const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(referenceDate.trim());
  const now = new Date();
  const year = match ? Number(match[1]) : now.getFullYear();
  const monthIndex = match ? Number(match[2]) - 1 : now.getMonth();
  const monthStr = String(monthIndex + 1).padStart(2, '0');
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return {
    dateFrom: `${year}-${monthStr}-01`,
    dateTo: `${year}-${monthStr}-${String(lastDay).padStart(2, '0')}`,
  };
}

export interface AllApplicationsSummaryStats {
  total: number;
  applied: number;
  underReview: number;
  shortlisted: number;
  selected: number;
  offered: number;
}

export interface AppliedSummaryStats {
  totalApplied: number;
  receivedToday: number;
  receivedThisWeek: number;
}

export interface UnderReviewSummaryStats {
  totalUnderReview: number;
  pendingReview: number;
  recentlyUpdated: number;
}

export interface StageCohortSummaryStats {
  total: number;
  companiesCount: number;
  jobsCount: number;
}

export interface OfferedSummaryStats {
  totalOffers: number;
  accepted: number;
  pendingResponse: number;
  declined: number;
}

export interface RejectedSummaryStats {
  totalRejected: number;
  rejectedThisMonth: number;
  companiesCount: number;
  jobsCount: number;
}

export type ApplicationDateFilter = 'All' | 'Today' | 'Last 7 Days' | 'Last 30 Days';
export type ApplicationSortOption = 'newest' | 'oldest' | 'student-asc' | 'student-desc';

export interface ApplicationsFilterCriteria {
  search: string;
  status: 'All' | AdminApplicationStatus;
  companyId: 'All' | string;
  jobId: 'All' | string;
  course: 'All' | string;
  batch: 'All' | string;
  dateRange: ApplicationDateFilter;
  dateFrom?: string;
  dateTo?: string;
  eligibility: 'All' | ApplicationEligibilityStatus;
  offerResponse?: 'All' | OfferResponseStatus;
  sortBy: ApplicationSortOption;
}

export interface ApplicationLookupMaps {
  studentsById: Map<string, AdminStudentRecord>;
  jobsById: Map<string, AdminJobRecord>;
  companiesById: Map<string, CompanyRecord>;
}

/**
 * Enforces the CareerPath recruitment lifecycle transitions:
 * - Applied -> Under Review or Rejected
 * - Under Review -> Shortlisted or Rejected
 * - Shortlisted -> Selected or Rejected
 * - Selected -> Offered or Rejected
 * - Offered -> retains Offered while Offer Response is tracked separately
 */
export function getAllowedNextStatuses(
  current: AdminApplicationStatus
): AdminApplicationStatus[] {
  switch (current) {
    case 'Applied':
      return ['Under Review', 'Rejected'];
    case 'Under Review':
      return ['Shortlisted', 'Rejected'];
    case 'Shortlisted':
      return ['Selected', 'Rejected'];
    case 'Selected':
      return ['Offered', 'Rejected'];
    case 'Offered':
    case 'Rejected':
    case 'Withdrawn':
    default:
      return [];
  }
}

export function canTransitionApplicationStatus(
  from: AdminApplicationStatus,
  to: AdminApplicationStatus,
  options?: { authorizedOverride?: boolean }
): boolean {
  if (from === to) return false;
  if (options?.authorizedOverride) return true;
  return getAllowedNextStatuses(from).includes(to);
}

function daysBetweenIso(earlierIso: string, laterIso: string): number | null {
  if (!earlierIso || !laterIso) return null;
  const a = new Date(`${earlierIso}T00:00:00Z`).getTime();
  const b = new Date(`${laterIso}T00:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

export function computeAllApplicationsStats(
  applications: AdminManagedApplication[]
): AllApplicationsSummaryStats {
  let applied = 0;
  let underReview = 0;
  let shortlisted = 0;
  let selected = 0;
  let offered = 0;

  for (const app of applications) {
    if (app.status === 'Applied') applied += 1;
    else if (app.status === 'Under Review') underReview += 1;
    else if (app.status === 'Shortlisted') shortlisted += 1;
    else if (app.status === 'Selected') selected += 1;
    else if (app.status === 'Offered') offered += 1;
  }

  return {
    total: applications.length,
    applied,
    underReview,
    shortlisted,
    selected,
    offered,
  };
}

export function computeAppliedStats(
  applications: AdminManagedApplication[],
  referenceDate = APPLICATIONS_REFERENCE_DATE
): AppliedSummaryStats {
  const appliedList = applications.filter((a) => a.status === 'Applied');
  let receivedToday = 0;
  let receivedThisWeek = 0;

  for (const app of appliedList) {
    const diff = daysBetweenIso(app.appliedDate, referenceDate);
    if (diff === 0) receivedToday += 1;
    if (diff !== null && diff >= 0 && diff <= 7) receivedThisWeek += 1;
  }

  return {
    totalApplied: appliedList.length,
    receivedToday,
    receivedThisWeek,
  };
}

export function computeUnderReviewStats(
  applications: AdminManagedApplication[],
  referenceDate = APPLICATIONS_REFERENCE_DATE
): UnderReviewSummaryStats {
  const list = applications.filter((a) => a.status === 'Under Review');
  let pendingReview = 0;
  let recentlyUpdated = 0;

  for (const app of list) {
    if (app.reviewSubStatus === 'Pending Review') pendingReview += 1;
    const diff = daysBetweenIso(app.lastUpdated, referenceDate);
    if (diff !== null && diff >= 0 && diff <= 3) recentlyUpdated += 1;
  }

  return {
    totalUnderReview: list.length,
    pendingReview,
    recentlyUpdated,
  };
}

export function computeStageCohortStats(
  applications: AdminManagedApplication[],
  stage: 'Shortlisted' | 'Selected'
): StageCohortSummaryStats {
  const list = applications.filter((a) => a.status === stage);
  const companies = new Set(list.map((a) => a.companyId));
  const jobs = new Set(list.map((a) => a.jobId));
  return {
    total: list.length,
    companiesCount: companies.size,
    jobsCount: jobs.size,
  };
}

export function computeOfferedStats(
  applications: AdminManagedApplication[]
): OfferedSummaryStats {
  const list = applications.filter((a) => a.status === 'Offered');
  let accepted = 0;
  let pendingResponse = 0;
  let declined = 0;

  for (const app of list) {
    const resp = app.offer?.offerResponseStatus ?? 'Pending';
    if (resp === 'Accepted') accepted += 1;
    else if (resp === 'Declined') declined += 1;
    else pendingResponse += 1;
  }

  return {
    totalOffers: list.length,
    accepted,
    pendingResponse,
    declined,
  };
}

export function computeRejectedStats(
  applications: AdminManagedApplication[],
  referenceDate = APPLICATIONS_REFERENCE_DATE
): RejectedSummaryStats {
  const list = applications.filter((a) => a.status === 'Rejected');
  const monthPrefix = referenceDate.slice(0, 7);
  const companies = new Set(list.map((a) => a.companyId));
  const jobs = new Set(list.map((a) => a.jobId));
  let rejectedThisMonth = 0;

  for (const app of list) {
    const rejDate = app.rejectedDate || app.lastUpdated;
    if (rejDate.startsWith(monthPrefix)) rejectedThisMonth += 1;
  }

  return {
    totalRejected: list.length,
    rejectedThisMonth,
    companiesCount: companies.size,
    jobsCount: jobs.size,
  };
}

export function filterAndSortApplications(
  applications: AdminManagedApplication[],
  lookups: ApplicationLookupMaps,
  criteria: ApplicationsFilterCriteria,
  referenceDate = APPLICATIONS_REFERENCE_DATE
): AdminManagedApplication[] {
  const q = criteria.search.trim().toLowerCase();

  const filtered = applications.filter((app) => {
    if (criteria.status !== 'All' && app.status !== criteria.status) return false;
    if (criteria.companyId !== 'All' && app.companyId !== criteria.companyId) return false;
    if (criteria.jobId !== 'All' && app.jobId !== criteria.jobId) return false;
    if (criteria.eligibility !== 'All' && app.eligibilityStatus !== criteria.eligibility) {
      return false;
    }
    if (
      criteria.offerResponse &&
      criteria.offerResponse !== 'All' &&
      (app.offer?.offerResponseStatus ?? 'Pending') !== criteria.offerResponse
    ) {
      return false;
    }

    const student = lookups.studentsById.get(app.studentRecordId);
    const job = lookups.jobsById.get(app.jobId);
    const company = lookups.companiesById.get(app.companyId);

    if (
      criteria.course !== 'All' &&
      (student?.course ?? '').trim().toLowerCase() !== criteria.course.trim().toLowerCase()
    ) {
      return false;
    }
    if (
      criteria.batch !== 'All' &&
      (student?.batch ?? '').trim().toLowerCase() !== criteria.batch.trim().toLowerCase()
    ) {
      return false;
    }

    const fromBound = (criteria.dateFrom ?? '').trim();
    const toBound = (criteria.dateTo ?? '').trim();
    if (fromBound && (!app.appliedDate || app.appliedDate < fromBound)) {
      return false;
    }
    if (toBound && (!app.appliedDate || app.appliedDate > toBound)) {
      return false;
    }

    if (criteria.dateRange !== 'All') {
      const diff = daysBetweenIso(app.appliedDate, referenceDate);
      if (diff === null || diff < 0) return false;
      if (criteria.dateRange === 'Today' && diff !== 0) return false;
      if (criteria.dateRange === 'Last 7 Days' && diff > 7) return false;
      if (criteria.dateRange === 'Last 30 Days' && diff > 30) return false;
    }

    if (q) {
      const haystack = [
        app.applicationCode,
        student?.fullName ?? '',
        student?.studentId ?? '',
        student?.email ?? '',
        job?.title ?? '',
        company?.name ?? '',
        app.rejectionReason ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (criteria.sortBy === 'oldest') {
      return a.appliedDate.localeCompare(b.appliedDate);
    }
    if (criteria.sortBy === 'student-asc') {
      const nameA = lookups.studentsById.get(a.studentRecordId)?.fullName ?? '';
      const nameB = lookups.studentsById.get(b.studentRecordId)?.fullName ?? '';
      return nameA.localeCompare(nameB);
    }
    if (criteria.sortBy === 'student-desc') {
      const nameA = lookups.studentsById.get(a.studentRecordId)?.fullName ?? '';
      const nameB = lookups.studentsById.get(b.studentRecordId)?.fullName ?? '';
      return nameB.localeCompare(nameA);
    }
    return b.appliedDate.localeCompare(a.appliedDate) || b.lastUpdated.localeCompare(a.lastUpdated);
  });
}

export function validateRejectionInput(input: {
  category: RejectionCategory | '';
  reason: string;
  internalRemark: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.category) {
    errors.category = 'Please select a rejection reason category.';
  }
  const reasonErr = validateSafeTextField(input.reason, {
    label: 'Rejection explanation',
    required: input.category === 'Other',
    maxWords: 80,
    maxLines: 6,
  });
  if (reasonErr) errors.reason = reasonErr;

  if (input.internalRemark.trim()) {
    const remarkErr = validateSafeTextField(input.internalRemark, {
      label: 'Internal remark',
      required: false,
      maxWords: 120,
      maxLines: 8,
    });
    if (remarkErr) errors.internalRemark = remarkErr;
  }

  return errors;
}

export function validateOfferInput(input: {
  offeredDesignation: string;
  offeredCtc: string;
  offerIssueDate: string;
  offerResponseDeadline: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const desigErr = validateSafeTextField(input.offeredDesignation, {
    label: 'Offered designation',
    required: true,
    minLength: 2,
    maxLength: 100,
  });
  if (desigErr) errors.offeredDesignation = desigErr;

  if (input.offeredCtc.trim()) {
    const ctcErr = validateSafeTextField(input.offeredCtc, {
      label: 'Offered CTC / salary',
      required: false,
      minLength: 2,
      maxLength: 60,
    });
    if (ctcErr) errors.offeredCtc = ctcErr;
  }

  if (
    input.offerIssueDate &&
    input.offerResponseDeadline &&
    input.offerResponseDeadline < input.offerIssueDate
  ) {
    errors.offerResponseDeadline = 'Response deadline cannot be earlier than offer issue date.';
  }

  return errors;
}

export function validateInternalRemark(text: string): string | undefined {
  return validateSafeTextField(text, {
    label: 'Internal remark',
    required: true,
    minLength: 3,
    maxWords: 150,
    maxLines: 10,
  });
}

export function buildSubmittedResumeDownloadText(
  app: AdminManagedApplication,
  student?: AdminStudentRecord,
  job?: AdminJobRecord,
  company?: CompanyRecord
): string {
  const snap = app.submittedResume;
  return [
    'CAREERPATH BY TECHNOKRAFT — SUBMITTED APPLICATION RESUME SNAPSHOT',
    '=================================================================',
    `Application Code: ${app.applicationCode}`,
    `Submitted Date:   ${snap.submittedDate}`,
    `Resume Version:   v${snap.version} (${snap.fileName})`,
    `Job Applied:      ${job?.title ?? 'Unknown Role'} at ${company?.name ?? 'Unknown Company'}`,
    '',
    'CANDIDATE DETAILS',
    `Name:       ${student?.fullName ?? 'Student'}`,
    `Student ID: ${student?.studentId ?? 'N/A'}`,
    `Email:      ${student?.email ?? 'N/A'} | Mobile: ${student?.mobile ?? 'N/A'}`,
    `Course:     ${student?.course ?? 'N/A'} (${student?.batch ?? 'N/A'})`,
    '',
    'SUBMITTED RESUME SUMMARY',
    snap.summary,
    '',
    'SKILLS SNAPSHOT AT APPLICATION TIME',
    snap.skillsSnapshot.join(', '),
    '',
    'NOTE: This archived resume snapshot was locked at the time of job application',
    'and is not overwritten when the student updates their main profile resume.',
  ].join('\n');
}

export function exportApplicationsToCsv(
  applications: AdminManagedApplication[],
  lookups: ApplicationLookupMaps
): string {
  const header = [
    'Application ID',
    'Student Name',
    'Student ID',
    'Email',
    'Course',
    'Batch',
    'Job Title',
    'Company',
    'Applied Date',
    'Application Status',
    'Offer Response',
    'Eligibility',
    'Submitted Resume',
    'Last Updated',
  ].join(',');

  const rows = applications.map((app) => {
    const student = lookups.studentsById.get(app.studentRecordId);
    const job = lookups.jobsById.get(app.jobId);
    const company = lookups.companiesById.get(app.companyId);
    return [
      app.applicationCode,
      student?.fullName ?? 'Unknown',
      student?.studentId ?? '—',
      student?.email ?? '—',
      student?.course ?? '—',
      student?.batch ?? '—',
      job?.title ?? 'Unknown Job',
      company?.name ?? 'Unknown Company',
      app.appliedDate,
      app.status,
      app.offer?.offerResponseStatus ?? '—',
      app.eligibilityStatus,
      app.submittedResume.fileName,
      app.lastUpdated,
    ]
      .map(sanitizeCsvCell)
      .join(',');
  });

  return [header, ...rows].join('\n');
}
