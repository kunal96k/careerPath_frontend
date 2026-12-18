import type { AdminManagedApplication } from '../data/adminApplicationsMockData';
import type { CompanyRecord } from '../data/adminCompaniesMockData';
import type { AdminInterviewRecord } from '../data/adminInterviewsMockData';
import type { AdminJobRecord } from '../data/adminJobsMockData';
import type {
  AcademicYear,
  AdminPlacementRecord,
  JoiningStatus,
  PlacementEmploymentType,
  PlacementStatus,
  PlacementWorkMode,
  SalaryType,
} from '../data/adminPlacementsMockData';
import type { AdminStudentRecord } from '../data/adminStudentsMockData';
import { sanitizeCsvCell, validateSafeTextField } from './inputSecurity';

export const PLACEMENTS_REFERENCE_DATE = '2026-12-06';
export const CURRENT_ACADEMIC_YEAR: AcademicYear = '2026-27';

export interface PlacementLookupMaps {
  studentsById: Map<string, AdminStudentRecord>;
  companiesById: Map<string, CompanyRecord>;
  jobsById: Map<string, AdminJobRecord>;
  applicationsById: Map<string, AdminManagedApplication>;
  interviewsById: Map<string, AdminInterviewRecord>;
}

export interface PlacementOverviewFilter {
  academicYear: 'All' | AcademicYear;
  course: 'All' | string;
  batch: 'All' | string;
}

export interface PlacementOverviewStats {
  totalStudents: number;
  placedStudents: number;
  placementPercentage: number;
  companiesHiring: number;
  highestPackageLpa: number;
  averagePackageLpa: number;
}

export interface PlacementStatusDistributionItem {
  label: 'Placed' | 'Offer Accepted' | 'Offer Pending' | 'Seeking Placement' | 'Not Placed';
  count: number;
  barClass: string;
  caption: string;
}

export interface MonthlyPlacementPoint {
  monthKey: string; // '07'..'12'
  monthLabel: string;
  currentYearCount: number;
  previousYearCount: number;
}

export interface CoursePlacementMetric {
  course: string;
  eligibleStudents: number;
  placedStudents: number;
  percentage: number;
}

export interface SalaryPackageAnalysis {
  annualCtcCount: number;
  nonAnnualCount: number;
  averageCtcLpa: number;
  highestCtcLpa: number;
  lowestCtcLpa: number;
  bands: Array<{ label: string; count: number; percentage: number }>;
}

export interface CompanyHiringMetric {
  companyId: string;
  companyName: string;
  hiredCount: number;
  roles: string[];
  contributionPercent: number;
}

export interface PlacedStudentsSummaryStats {
  totalPlaced: number;
  placedThisMonth: number;
  companiesCount: number;
  averageCtcLpa: number;
}

export interface PlacementRecordsSummaryStats {
  totalRecords: number;
  currentAcademicYear: number;
  historicalRecords: number;
  cancelledOrNotJoined: number;
}

export type PlacementDateFilter = 'All' | 'This Month' | 'Last 90 Days' | 'This Year';
export type PlacementSortOption =
  | 'date-newest'
  | 'date-oldest'
  | 'ctc-highest'
  | 'ctc-lowest';

export interface PlacementsFilterCriteria {
  search: string;
  academicYear: 'All' | AcademicYear;
  course: 'All' | string;
  batch: 'All' | string;
  companyId: 'All' | string;
  employmentType: 'All' | PlacementEmploymentType;
  placementStatus: 'All' | PlacementStatus;
  joiningStatus: 'All' | JoiningStatus;
  dateRange: PlacementDateFilter;
  dateFrom?: string;
  dateTo?: string;
  sortBy: PlacementSortOption;
}

export interface DuplicatePlacementCheck {
  hasExactDuplicate: boolean;
  hasOtherActivePlacement: boolean;
  existingActiveRecords: AdminPlacementRecord[];
  message: string | null;
}

export function isVerifiedActivePlacement(record: AdminPlacementRecord): boolean {
  return (
    record.isVerifiedPlacement &&
    !record.isArchived &&
    !record.isHistorical &&
    !record.isDraft &&
    record.placementStatus !== 'Placement Cancelled' &&
    record.placementStatus !== 'Not Joined'
  );
}

export function isVerifiedForAnalytics(record: AdminPlacementRecord): boolean {
  return (
    record.isVerifiedPlacement &&
    !record.isDraft &&
    record.placementStatus !== 'Placement Cancelled' &&
    record.placementStatus !== 'Not Joined'
  );
}

export function formatCompensationDisplay(record: Pick<
  AdminPlacementRecord,
  'salaryType' | 'annualCtcLpa' | 'monthlyAmount' | 'currency'
>): string {
  const symbol = record.currency.includes('$')
    ? '$'
    : record.currency.includes('€')
      ? '€'
      : record.currency.includes('£')
        ? '£'
        : '₹';

  if (record.salaryType === 'Annual CTC' && typeof record.annualCtcLpa === 'number') {
    return `${symbol}${record.annualCtcLpa.toFixed(1)} LPA`;
  }
  if (typeof record.monthlyAmount === 'number' && record.monthlyAmount > 0) {
    const suffix = record.salaryType === 'Internship Stipend' ? '/mo stipend' : '/mo';
    return `${symbol}${record.monthlyAmount.toLocaleString('en-IN')} ${suffix}`;
  }
  return 'Undisclosed';
}

function matchesStudentScope(
  student: AdminStudentRecord | undefined,
  filter: PlacementOverviewFilter
): boolean {
  if (!student) return false;
  if (filter.course !== 'All' && student.course !== filter.course) return false;
  if (filter.batch !== 'All' && student.batch !== filter.batch) return false;
  return true;
}

function filterPlacementsForOverview(
  placements: AdminPlacementRecord[],
  studentsById: Map<string, AdminStudentRecord>,
  filter: PlacementOverviewFilter
): AdminPlacementRecord[] {
  return placements.filter((item) => {
    if (!isVerifiedForAnalytics(item)) return false;
    if (filter.academicYear !== 'All' && item.academicYear !== filter.academicYear) {
      return false;
    }
    const stu = studentsById.get(item.studentRecordId);
    return matchesStudentScope(stu, filter);
  });
}

export function computePlacementOverviewStats(
  placements: AdminPlacementRecord[],
  students: AdminStudentRecord[],
  filter: PlacementOverviewFilter
): PlacementOverviewStats {
  const studentsById = new Map(students.map((s) => [s.id, s]));
  const scopedStudents = students.filter((s) => matchesStudentScope(s, filter));
  const verifiedPlacements = filterPlacementsForOverview(placements, studentsById, filter);

  const uniquePlacedStudents = new Set(verifiedPlacements.map((p) => p.studentRecordId));
  const uniqueCompanies = new Set(verifiedPlacements.map((p) => p.companyId));
  const annualCtcs = verifiedPlacements
    .filter((p) => p.salaryType === 'Annual CTC' && typeof p.annualCtcLpa === 'number')
    .map((p) => p.annualCtcLpa as number);

  const totalStudents = scopedStudents.length;
  const placedStudents = uniquePlacedStudents.size;
  const placementPercentage =
    totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0;
  const highestPackageLpa = annualCtcs.length > 0 ? Math.max(...annualCtcs) : 0;
  const averagePackageLpa =
    annualCtcs.length > 0
      ? Math.round((annualCtcs.reduce((sum, v) => sum + v, 0) / annualCtcs.length) * 10) / 10
      : 0;

  return {
    totalStudents,
    placedStudents,
    placementPercentage,
    companiesHiring: uniqueCompanies.size,
    highestPackageLpa,
    averagePackageLpa,
  };
}

/**
 * Computes mutually clear status counts across scoped students, strictly distinguishing
 * confirmed placements from accepted offers and pending offers.
 */
export function computePlacementStatusDistribution(
  placements: AdminPlacementRecord[],
  students: AdminStudentRecord[],
  applications: AdminManagedApplication[],
  filter: PlacementOverviewFilter
): PlacementStatusDistributionItem[] {
  const studentsById = new Map(students.map((s) => [s.id, s]));
  const scopedStudents = students.filter((s) => matchesStudentScope(s, filter));
  const verifiedPlacements = filterPlacementsForOverview(placements, studentsById, filter);

  const confirmedPlacedIds = new Set<string>();
  const offerAcceptedPlacementIds = new Set<string>();

  for (const p of verifiedPlacements) {
    if (
      p.placementStatus === 'Joined' ||
      p.placementStatus === 'Placement Confirmed' ||
      p.placementStatus === 'Joining Pending'
    ) {
      confirmedPlacedIds.add(p.studentRecordId);
    } else if (p.placementStatus === 'Offer Accepted') {
      offerAcceptedPlacementIds.add(p.studentRecordId);
    }
  }

  // Offers from Applications module that have NOT yet been confirmed as Placements
  const offerPendingIds = new Set<string>();
  const activeSeekingIds = new Set<string>();

  for (const app of applications) {
    if (
      confirmedPlacedIds.has(app.studentRecordId) ||
      offerAcceptedPlacementIds.has(app.studentRecordId)
    ) {
      continue;
    }
    const stu = studentsById.get(app.studentRecordId);
    if (!matchesStudentScope(stu, filter)) continue;

    if (app.status === 'Offered' && app.offer?.offerResponseStatus === 'Pending') {
      offerPendingIds.add(app.studentRecordId);
    } else if (
      app.status === 'Applied' ||
      app.status === 'Under Review' ||
      app.status === 'Shortlisted' ||
      app.status === 'Selected'
    ) {
      activeSeekingIds.add(app.studentRecordId);
    }
  }

  let placed = 0;
  let offerAccepted = 0;
  let offerPending = 0;
  let seekingPlacement = 0;
  let notPlaced = 0;

  for (const stu of scopedStudents) {
    if (confirmedPlacedIds.has(stu.id)) {
      placed += 1;
    } else if (offerAcceptedPlacementIds.has(stu.id)) {
      offerAccepted += 1;
    } else if (offerPendingIds.has(stu.id)) {
      offerPending += 1;
    } else if (activeSeekingIds.has(stu.id)) {
      seekingPlacement += 1;
    } else {
      notPlaced += 1;
    }
  }

  return [
    {
      label: 'Placed',
      count: placed,
      barClass: 'bg-emerald-500',
      caption: 'Confirmed placements & joined students',
    },
    {
      label: 'Offer Accepted',
      count: offerAccepted,
      barClass: 'bg-[#2563EB]',
      caption: 'Accepted offer verified, onboarding next',
    },
    {
      label: 'Offer Pending',
      count: offerPending,
      barClass: 'bg-indigo-500',
      caption: 'Offer issued in Applications, awaiting response',
    },
    {
      label: 'Seeking Placement',
      count: seekingPlacement,
      barClass: 'bg-amber-500',
      caption: 'Actively in applications or interviews',
    },
    {
      label: 'Not Placed',
      count: notPlaced,
      barClass: 'bg-slate-400',
      caption: 'No active offer or confirmed placement yet',
    },
  ];
}

const CYCLE_MONTHS: Array<{ key: string; label: string }> = [
  { key: '07', label: 'Jul' },
  { key: '08', label: 'Aug' },
  { key: '09', label: 'Sep' },
  { key: '10', label: 'Oct' },
  { key: '11', label: 'Nov' },
  { key: '12', label: 'Dec' },
];

export function computeMonthlyPlacementTrends(
  placements: AdminPlacementRecord[],
  students: AdminStudentRecord[],
  filter: Pick<PlacementOverviewFilter, 'course' | 'batch'>
): MonthlyPlacementPoint[] {
  const studentsById = new Map(students.map((s) => [s.id, s]));

  return CYCLE_MONTHS.map(({ key, label }) => {
    let currentYearCount = 0;
    let previousYearCount = 0;
    for (const p of placements) {
      if (!isVerifiedForAnalytics(p)) continue;
      const stu = studentsById.get(p.studentRecordId);
      if (!matchesStudentScope(stu, { academicYear: 'All', ...filter })) continue;
      const monthPart = p.placementDate.slice(5, 7);
      if (monthPart !== key) continue;
      if (p.academicYear === '2026-27') currentYearCount += 1;
      else if (p.academicYear === '2025-26') previousYearCount += 1;
    }
    return {
      monthKey: key,
      monthLabel: label,
      currentYearCount,
      previousYearCount,
    };
  });
}

export function computeCourseWisePerformance(
  placements: AdminPlacementRecord[],
  students: AdminStudentRecord[],
  filter: PlacementOverviewFilter
): CoursePlacementMetric[] {
  const studentsById = new Map(students.map((s) => [s.id, s]));
  const scopedStudents = students.filter((s) => matchesStudentScope(s, filter));
  const verifiedPlacements = filterPlacementsForOverview(placements, studentsById, filter);
  const placedIds = new Set(verifiedPlacements.map((p) => p.studentRecordId));

  const courseBuckets = new Map<string, { eligible: number; placed: number }>();
  for (const stu of scopedStudents) {
    const existing = courseBuckets.get(stu.course) ?? { eligible: 0, placed: 0 };
    existing.eligible += 1;
    if (placedIds.has(stu.id)) existing.placed += 1;
    courseBuckets.set(stu.course, existing);
  }

  return Array.from(courseBuckets.entries())
    .map(([course, data]) => ({
      course,
      eligibleStudents: data.eligible,
      placedStudents: data.placed,
      percentage: data.eligible > 0 ? Math.round((data.placed / data.eligible) * 100) : 0,
    }))
    .sort((a, b) => b.percentage - a.percentage || b.placedStudents - a.placedStudents);
}

export function computeSalaryPackageAnalysis(
  placements: AdminPlacementRecord[],
  students: AdminStudentRecord[],
  filter: PlacementOverviewFilter
): SalaryPackageAnalysis {
  const studentsById = new Map(students.map((s) => [s.id, s]));
  const verified = filterPlacementsForOverview(placements, studentsById, filter);

  const annualValues = verified
    .filter((p) => p.salaryType === 'Annual CTC' && typeof p.annualCtcLpa === 'number')
    .map((p) => p.annualCtcLpa as number);
  const nonAnnualCount = verified.length - annualValues.length;

  const averageCtcLpa =
    annualValues.length > 0
      ? Math.round((annualValues.reduce((s, v) => s + v, 0) / annualValues.length) * 10) / 10
      : 0;
  const highestCtcLpa = annualValues.length > 0 ? Math.max(...annualValues) : 0;
  const lowestCtcLpa = annualValues.length > 0 ? Math.min(...annualValues) : 0;

  const rawBands = [
    { label: 'Under 6 LPA', count: annualValues.filter((v) => v < 6).length },
    { label: '6.0 – 7.9 LPA', count: annualValues.filter((v) => v >= 6 && v < 8).length },
    { label: '8.0 – 9.9 LPA', count: annualValues.filter((v) => v >= 8 && v < 10).length },
    { label: '10+ LPA', count: annualValues.filter((v) => v >= 10).length },
  ];

  const totalAnnual = annualValues.length || 1;
  return {
    annualCtcCount: annualValues.length,
    nonAnnualCount,
    averageCtcLpa,
    highestCtcLpa,
    lowestCtcLpa,
    bands: rawBands.map((b) => ({
      ...b,
      percentage: annualValues.length > 0 ? Math.round((b.count / totalAnnual) * 100) : 0,
    })),
  };
}

export function computeCompanyWiseHiring(
  placements: AdminPlacementRecord[],
  students: AdminStudentRecord[],
  companiesById: Map<string, CompanyRecord>,
  filter: PlacementOverviewFilter
): CompanyHiringMetric[] {
  const studentsById = new Map(students.map((s) => [s.id, s]));
  const verified = filterPlacementsForOverview(placements, studentsById, filter);
  const totalHires = verified.length;

  const byCompany = new Map<string, { count: number; roles: Set<string> }>();
  for (const p of verified) {
    const entry = byCompany.get(p.companyId) ?? { count: 0, roles: new Set<string>() };
    entry.count += 1;
    entry.roles.add(p.designation || p.jobTitle);
    byCompany.set(p.companyId, entry);
  }

  return Array.from(byCompany.entries())
    .map(([companyId, info]) => ({
      companyId,
      companyName: companiesById.get(companyId)?.name ?? 'Hiring Partner',
      hiredCount: info.count,
      roles: Array.from(info.roles),
      contributionPercent: totalHires > 0 ? Math.round((info.count / totalHires) * 100) : 0,
    }))
    .sort((a, b) => b.hiredCount - a.hiredCount || a.companyName.localeCompare(b.companyName));
}

export function computePlacedStudentsStats(
  placements: AdminPlacementRecord[],
  referenceDate = PLACEMENTS_REFERENCE_DATE
): PlacedStudentsSummaryStats {
  const active = placements.filter(isVerifiedActivePlacement);
  const monthPrefix = referenceDate.slice(0, 7);
  const placedThisMonth = active.filter((p) => p.placementDate.startsWith(monthPrefix)).length;
  const companies = new Set(active.map((p) => p.companyId));
  const annualCtcs = active
    .filter((p) => p.salaryType === 'Annual CTC' && typeof p.annualCtcLpa === 'number')
    .map((p) => p.annualCtcLpa as number);
  const averageCtcLpa =
    annualCtcs.length > 0
      ? Math.round((annualCtcs.reduce((s, v) => s + v, 0) / annualCtcs.length) * 10) / 10
      : 0;

  return {
    totalPlaced: active.length,
    placedThisMonth,
    companiesCount: companies.size,
    averageCtcLpa,
  };
}

export function computePlacementRecordsStats(
  placements: AdminPlacementRecord[]
): PlacementRecordsSummaryStats {
  let currentAcademicYear = 0;
  let historicalRecords = 0;
  let cancelledOrNotJoined = 0;

  for (const p of placements) {
    if (p.academicYear === CURRENT_ACADEMIC_YEAR) currentAcademicYear += 1;
    if (p.isHistorical || p.academicYear !== CURRENT_ACADEMIC_YEAR) historicalRecords += 1;
    if (p.placementStatus === 'Placement Cancelled' || p.placementStatus === 'Not Joined') {
      cancelledOrNotJoined += 1;
    }
  }

  return {
    totalRecords: placements.length,
    currentAcademicYear,
    historicalRecords,
    cancelledOrNotJoined,
  };
}

export function filterAndSortPlacements(
  placements: AdminPlacementRecord[],
  lookups: PlacementLookupMaps,
  criteria: PlacementsFilterCriteria,
  referenceDate = PLACEMENTS_REFERENCE_DATE
): AdminPlacementRecord[] {
  const q = criteria.search.trim().toLowerCase();
  const refMs = new Date(`${referenceDate}T00:00:00Z`).getTime();

  const filtered = placements.filter((item) => {
    if (criteria.academicYear !== 'All' && item.academicYear !== criteria.academicYear) {
      return false;
    }
    if (criteria.companyId !== 'All' && item.companyId !== criteria.companyId) return false;
    if (
      criteria.employmentType !== 'All' &&
      item.employmentType !== criteria.employmentType
    ) {
      return false;
    }
    if (
      criteria.placementStatus !== 'All' &&
      item.placementStatus !== criteria.placementStatus
    ) {
      return false;
    }
    if (criteria.joiningStatus !== 'All' && item.joiningStatus !== criteria.joiningStatus) {
      return false;
    }

    const student = lookups.studentsById.get(item.studentRecordId);
    if (criteria.course !== 'All' && student?.course !== criteria.course) return false;
    if (criteria.batch !== 'All' && student?.batch !== criteria.batch) return false;

    if (criteria.dateFrom && item.placementDate < criteria.dateFrom) {
      return false;
    }
    if (criteria.dateTo && item.placementDate > criteria.dateTo) {
      return false;
    }

    if (criteria.dateRange !== 'All') {
      const itemMs = new Date(`${item.placementDate}T00:00:00Z`).getTime();
      const diffDays = Number.isNaN(itemMs) ? 999 : Math.abs((refMs - itemMs) / 86400000);
      if (
        criteria.dateRange === 'This Month' &&
        !item.placementDate.startsWith(referenceDate.slice(0, 7))
      ) {
        return false;
      }
      if (criteria.dateRange === 'Last 90 Days' && diffDays > 90) return false;
      if (
        criteria.dateRange === 'This Year' &&
        !item.placementDate.startsWith(referenceDate.slice(0, 4))
      ) {
        return false;
      }
    }

    if (q) {
      const company = lookups.companiesById.get(item.companyId);
      const hay = [
        item.placementCode,
        item.designation,
        item.jobTitle,
        item.academicYear,
        student?.fullName ?? '',
        student?.studentId ?? '',
        student?.email ?? '',
        company?.name ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (criteria.sortBy === 'date-oldest') {
      return a.placementDate.localeCompare(b.placementDate);
    }
    if (criteria.sortBy === 'ctc-highest') {
      const valA = a.salaryType === 'Annual CTC' ? a.annualCtcLpa ?? -1 : -1;
      const valB = b.salaryType === 'Annual CTC' ? b.annualCtcLpa ?? -1 : -1;
      if (valB !== valA) return valB - valA;
      return b.placementDate.localeCompare(a.placementDate);
    }
    if (criteria.sortBy === 'ctc-lowest') {
      const valA = a.salaryType === 'Annual CTC' ? a.annualCtcLpa ?? 9999 : 9999;
      const valB = b.salaryType === 'Annual CTC' ? b.annualCtcLpa ?? 9999 : 9999;
      if (valA !== valB) return valA - valB;
      return b.placementDate.localeCompare(a.placementDate);
    }
    return b.placementDate.localeCompare(a.placementDate);
  });
}

/**
 * Checks whether a student already has an active verified placement (either exact same opportunity or another active placement).
 */
export function detectDuplicateActivePlacement(
  candidate: {
    excludePlacementId?: string;
    studentRecordId: string;
    companyId: string;
    designation: string;
    academicYear: AcademicYear;
  },
  existingPlacements: AdminPlacementRecord[]
): DuplicatePlacementCheck {
  if (!candidate.studentRecordId) {
    return {
      hasExactDuplicate: false,
      hasOtherActivePlacement: false,
      existingActiveRecords: [],
      message: null,
    };
  }

  const activeForStudent = existingPlacements.filter(
    (p) =>
      p.id !== candidate.excludePlacementId &&
      p.studentRecordId === candidate.studentRecordId &&
      isVerifiedActivePlacement(p) &&
      p.academicYear === candidate.academicYear
  );

  if (activeForStudent.length === 0) {
    return {
      hasExactDuplicate: false,
      hasOtherActivePlacement: false,
      existingActiveRecords: [],
      message: null,
    };
  }

  const normDesig = candidate.designation.trim().toLowerCase();
  const exact = activeForStudent.find(
    (p) =>
      p.companyId === candidate.companyId &&
      normDesig !== '' &&
      p.designation.trim().toLowerCase() === normDesig
  );

  if (exact) {
    return {
      hasExactDuplicate: true,
      hasOtherActivePlacement: true,
      existingActiveRecords: activeForStudent,
      message: `Duplicate active placement detected (${exact.placementCode}) for the same student, company, and designation in ${candidate.academicYear}.`,
    };
  }

  return {
    hasExactDuplicate: false,
    hasOtherActivePlacement: true,
    existingActiveRecords: activeForStudent,
    message: `Student already has an active verified placement (${activeForStudent[0].placementCode} — ${activeForStudent[0].designation}) in ${candidate.academicYear}. Confirm override to add an exceptional second placement.`,
  };
}

export interface PlacementFormInput {
  studentRecordId: string;
  companyId: string;
  designation: string;
  jobTitle: string;
  employmentType: PlacementEmploymentType;
  workMode: PlacementWorkMode;
  salaryType: SalaryType;
  annualCtcLpa: string;
  monthlyAmount: string;
  fixedComponentLpa: string;
  variableComponentLpa: string;
  offerDate: string;
  offerAcceptanceDate: string;
  placementDate: string;
  expectedJoiningDate: string;
  actualJoiningDate: string;
  internalRemarks: string;
  verificationNotes: string;
}

export function validatePlacementForm(input: PlacementFormInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.studentRecordId) {
    errors.studentRecordId = 'Please select a student.';
  }
  if (!input.companyId) {
    errors.companyId = 'Please select a hiring company.';
  }

  const desigErr = validateSafeTextField(input.designation, {
    label: 'Designation',
    required: true,
    minLength: 2,
    maxLength: 100,
  });
  if (desigErr) errors.designation = desigErr;

  if (input.salaryType === 'Annual CTC' && input.annualCtcLpa.trim() !== '') {
    const num = Number(input.annualCtcLpa);
    if (Number.isNaN(num) || num <= 0 || num > 150) {
      errors.annualCtcLpa = 'Enter a valid Annual CTC in LPA (e.g., 7.8).';
    }
  }
  if (input.salaryType !== 'Annual CTC' && input.monthlyAmount.trim() !== '') {
    const num = Number(input.monthlyAmount);
    if (Number.isNaN(num) || num <= 0 || num > 2000000) {
      errors.monthlyAmount = 'Enter a valid monthly salary or stipend amount.';
    }
  }
  if (input.fixedComponentLpa.trim() !== '') {
    const num = Number(input.fixedComponentLpa);
    if (Number.isNaN(num) || num < 0 || num > 150) {
      errors.fixedComponentLpa = 'Fixed component must be a valid positive number.';
    }
  }
  if (input.variableComponentLpa.trim() !== '') {
    const num = Number(input.variableComponentLpa);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      errors.variableComponentLpa = 'Variable component must be a valid non-negative number.';
    }
  }

  if (!input.offerDate) {
    errors.offerDate = 'Offer date is required.';
  }
  if (!input.placementDate) {
    errors.placementDate = 'Placement confirmation date is required.';
  }
  if (input.offerDate && input.offerAcceptanceDate && input.offerAcceptanceDate < input.offerDate) {
    errors.offerAcceptanceDate = 'Offer acceptance date cannot be earlier than offer date.';
  }
  if (input.offerDate && input.placementDate && input.placementDate < input.offerDate) {
    errors.placementDate = 'Placement confirmation date cannot be earlier than offer date.';
  }
  if (input.offerDate && input.expectedJoiningDate && input.expectedJoiningDate < input.offerDate) {
    errors.expectedJoiningDate = 'Expected joining date cannot be earlier than offer date.';
  }
  if (input.offerDate && input.actualJoiningDate && input.actualJoiningDate < input.offerDate) {
    errors.actualJoiningDate = 'Actual joining date cannot be earlier than offer date.';
  }

  if (input.internalRemarks.trim()) {
    const remErr = validateSafeTextField(input.internalRemarks, {
      label: 'Internal remarks',
      required: false,
      maxWords: 150,
      maxLines: 8,
    });
    if (remErr) errors.internalRemarks = remErr;
  }

  if (input.verificationNotes.trim()) {
    const verErr = validateSafeTextField(input.verificationNotes, {
      label: 'Verification notes',
      required: false,
      maxWords: 150,
      maxLines: 8,
    });
    if (verErr) errors.verificationNotes = verErr;
  }

  return errors;
}

export function validatePlacementDocumentFile(file: {
  name: string;
  size: number;
}): { ok: boolean; error?: string; fileType?: 'PDF' | 'DOC' | 'DOCX' | 'PNG' | 'JPG' } {
  const ext = file.name.split('.').pop()?.toUpperCase() ?? '';
  const allowed: Array<'PDF' | 'DOC' | 'DOCX' | 'PNG' | 'JPG'> = [
    'PDF',
    'DOC',
    'DOCX',
    'PNG',
    'JPG',
  ];
  const normalizedExt = ext === 'JPEG' ? 'JPG' : ext;
  if (!allowed.includes(normalizedExt as 'PDF')) {
    return {
      ok: false,
      error: 'Unsupported file type. Upload PDF, DOC, DOCX, PNG, or JPG files only.',
    };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: 'File size exceeds the 5 MB upload limit.' };
  }
  return { ok: true, fileType: normalizedExt as 'PDF' | 'DOC' | 'DOCX' | 'PNG' | 'JPG' };
}

export function exportPlacementsToCsv(
  placements: AdminPlacementRecord[],
  lookups: PlacementLookupMaps
): string {
  const header = [
    'Placement Code',
    'Student Name',
    'Student ID',
    'Course',
    'Batch',
    'Company',
    'Designation',
    'Academic Year',
    'Employment Type',
    'Salary Type',
    'Compensation',
    'Offer Date',
    'Placement Date',
    'Joining Date',
    'Placement Status',
    'Joining Status',
  ].join(',');

  const rows = placements.map((item) => {
    const stu = lookups.studentsById.get(item.studentRecordId);
    const comp = lookups.companiesById.get(item.companyId);
    return [
      item.placementCode,
      stu?.fullName ?? 'Unknown',
      stu?.studentId ?? '—',
      stu?.course ?? '—',
      stu?.batch ?? '—',
      comp?.name ?? 'Unknown',
      item.designation,
      item.academicYear,
      item.employmentType,
      item.salaryType,
      formatCompensationDisplay(item),
      item.offerDate,
      item.placementDate,
      item.actualJoiningDate || item.expectedJoiningDate || '—',
      item.placementStatus,
      item.joiningStatus,
    ]
      .map(sanitizeCsvCell)
      .join(',');
  });

  return [header, ...rows].join('\n');
}

export function buildPlacementDownloadSummary(
  record: AdminPlacementRecord,
  lookups: PlacementLookupMaps
): string {
  const stu = lookups.studentsById.get(record.studentRecordId);
  const comp = lookups.companiesById.get(record.companyId);
  return [
    `CAREERPATH VERIFIED PLACEMENT RECORD`,
    `====================================`,
    `Placement Code: ${record.placementCode}`,
    `Academic Year:  ${record.academicYear}`,
    ``,
    `STUDENT DETAILS`,
    `Name:           ${stu?.fullName ?? 'Unknown'}`,
    `Student ID:     ${stu?.studentId ?? '—'}`,
    `Email:          ${stu?.email ?? '—'}`,
    `Course / Batch: ${stu?.course ?? '—'} / ${stu?.batch ?? '—'}`,
    ``,
    `EMPLOYMENT & COMPENSATION`,
    `Company:        ${comp?.name ?? 'Unknown'}`,
    `Designation:    ${record.designation}`,
    `Department:     ${record.department || '—'}`,
    `Employment:     ${record.employmentType} (${record.workMode})`,
    `Location:       ${record.workLocation || '—'}`,
    `Salary Type:    ${record.salaryType}`,
    `Compensation:   ${formatCompensationDisplay(record)}`,
    ``,
    `DATES & STATUS`,
    `Offer Date:     ${record.offerDate}`,
    `Confirmed Date: ${record.placementDate}`,
    `Joining Date:   ${record.actualJoiningDate || record.expectedJoiningDate || 'Pending'}`,
    `Status:         ${record.placementStatus} | Joining: ${record.joiningStatus}`,
    `Updated By:     ${record.updatedBy} (${record.lastUpdated})`,
  ].join('\n');
}
