import {
  AVATAR_TINTS,
  type AdminStudentRecord,
  type RegistrationSource,
  type StudentAccountStatus,
  type StudentGender,
  type StudentVerificationStatus,
} from '../data/adminStudentsMockData';
import {
  containsUnsafeHtmlOrScript,
  sanitizeCsvCell,
  sanitizePlainText,
  validateNumericMobile,
} from './inputSecurity';

export interface StudentSummaryStats {
  total: number;
  active: number;
  pendingVerification: number;
  inactive: number;
  locked?: number;
}

export interface VerificationSummaryStats {
  pending: number;
  verified: number;
  rejected: number;
  underReview: number;
}

export interface ResumeSummaryStats {
  totalResumes: number;
  availableResumes: number;
  missingResumes: number;
  recentlyUpdated: number;
}

export type StudentSortOption =
  | 'date-desc'
  | 'date-asc'
  | 'name-asc'
  | 'name-desc'
  | 'id-asc'
  | 'id-desc';

export type DateRangeFilter = 'all' | 'today' | '7d' | '30d' | '90d';

export interface AllStudentsFilterState {
  search: string;
  accountStatus: 'All' | StudentAccountStatus;
  lockStatus?: 'All' | 'unlocked' | 'locked';
  verificationStatus: 'All' | StudentVerificationStatus;
  course: string;
  batch: string;
  registrationDate: DateRangeFilter;
  sortBy: StudentSortOption;
}

export type ProfileCompletionBand = 'all' | 'complete' | 'high' | 'medium' | 'low';
export type ProfileSortOption = 'completion-desc' | 'completion-asc' | 'name-asc' | 'id-asc';

export interface StudentProfileFilterState {
  search: string;
  course: string;
  batch: string;
  completionBand: ProfileCompletionBand;
  sortBy: ProfileSortOption;
}

export interface ResumeFilterState {
  search: string;
  course: string;
  batch: string;
  availability: 'all' | 'available' | 'missing';
  uploadDate: DateRangeFilter;
}

export interface StudentFormValues {
  firstName: string;
  middleName: string;
  lastName: string;
  dob: string;
  gender: StudentGender | '';
  email: string;
  alternateEmail: string;
  mobile: string;
  alternateMobile: string;
  avatarUrl: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  studentId: string;
  isExistingTechnoKraftStudent: boolean;
  course: string;
  batch: string;
  enrollmentDate: string;
  completionDate: string;
  qualification: string;
  college: string;
  careerObjective: string;
  preferredJobRole: string;
  preferredJobLocation: string;
  employmentPreference: '' | 'Full-time' | 'Internship' | 'Full-time & Internship';
  accountStatus: StudentAccountStatus;
  verificationStatus: StudentVerificationStatus;
  registrationSource: RegistrationSource;
  accountActivated: boolean;
}

export interface StudentFormValidationResult {
  errors: Partial<Record<keyof StudentFormValues, string>>;
  warnings: {
    duplicateEmail?: string;
    duplicateMobile?: string;
  };
  isValid: boolean;
}

const REFERENCE_NOW = new Date('2026-12-06T23:59:59Z');

function daysBetween(isoDate: string, refDate = REFERENCE_NOW): number {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return Number.POSITIVE_INFINITY;
  return Math.floor((refDate.getTime() - parsed.getTime()) / (1000 * 60 * 60 * 24));
}

export function matchesDateRange(
  isoDate: string | null | undefined,
  range: DateRangeFilter,
  refDate = REFERENCE_NOW
): boolean {
  if (range === 'all') return true;
  if (!isoDate) return false;
  const diff = daysBetween(isoDate, refDate);
  if (diff < 0) return true;
  if (range === 'today') return diff <= 0;
  if (range === '7d') return diff <= 7;
  if (range === '30d') return diff <= 30;
  if (range === '90d') return diff <= 90;
  return true;
}

export function formatIsoDateDisplay(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatFileSize(sizeKb: number): string {
  if (!Number.isFinite(sizeKb) || sizeKb <= 0) return '—';
  if (sizeKb >= 1024) {
    return `${(sizeKb / 1024).toFixed(2)} MB`;
  }
  return `${Math.round(sizeKb)} KB`;
}

export function deriveStudentInitials(firstName: string, lastName: string): string {
  const f = firstName.trim()[0] ?? '';
  const l = lastName.trim()[0] ?? '';
  const combined = `${f}${l}`.toUpperCase();
  return combined || 'ST';
}

export function pickAvatarTint(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_TINTS.length;
  }
  return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
}

/**
 * Calculates a student's profile completeness percentage (0 to 100) from core sections.
 */
export function calculateStudentProfileCompletion(student: AdminStudentRecord): number {
  let score = 0;

  // Personal & Contact (25%)
  if (student.firstName && student.lastName && student.email && student.mobile) score += 15;
  if (student.dob && student.address && student.city && student.pinCode) score += 10;

  // Education (20%)
  if (student.education.length > 0) score += 20;

  // Skills (15%)
  const totalSkills =
    student.skills.technical.length +
    student.skills.languages.length +
    student.skills.frameworksAndTools.length +
    student.skills.other.length;
  if (totalSkills >= 4) score += 15;
  else if (totalSkills > 0) score += 8;

  // Projects (15%)
  if (student.projects.length > 0) score += 15;

  // Certifications or Experience (10%)
  if (student.certifications.length > 0 || student.experience.length > 0) score += 10;

  // Resume (15%)
  if (student.resume !== null) score += 15;

  return Math.min(100, Math.max(0, score));
}

export function computeStudentSummaryStats(students: AdminStudentRecord[]): StudentSummaryStats {
  let active = 0;
  let pendingVerification = 0;
  let inactive = 0;
  let locked = 0;

  for (const student of students) {
    if (student.accountLocked) locked += 1;
    if (student.accountStatus === 'Active' && !student.accountLocked) active += 1;
    else if (student.accountStatus !== 'Active') inactive += 1;

    if (student.verificationStatus === 'Pending') pendingVerification += 1;
  }

  return {
    total: students.length,
    active,
    pendingVerification,
    inactive,
    locked,
  };
}

export function computeVerificationStats(students: AdminStudentRecord[]): VerificationSummaryStats {
  let pending = 0;
  let verified = 0;
  let rejected = 0;
  let underReview = 0;

  for (const student of students) {
    if (student.verificationStatus === 'Pending') pending += 1;
    else if (student.verificationStatus === 'Verified') verified += 1;
    else if (student.verificationStatus === 'Rejected') rejected += 1;
    else if (student.verificationStatus === 'Under Review') underReview += 1;
  }

  return { pending, verified, rejected, underReview };
}

export function computeResumeStats(
  students: AdminStudentRecord[],
  refDate = REFERENCE_NOW
): ResumeSummaryStats {
  let availableResumes = 0;
  let missingResumes = 0;
  let recentlyUpdated = 0;

  for (const student of students) {
    if (student.resume) {
      availableResumes += 1;
      if (matchesDateRange(student.resume.lastUpdated, '7d', refDate)) {
        recentlyUpdated += 1;
      }
    } else {
      missingResumes += 1;
    }
  }

  return {
    totalResumes: students.length,
    availableResumes,
    missingResumes,
    recentlyUpdated,
  };
}

export function filterAndSortStudents(
  students: AdminStudentRecord[],
  filters: AllStudentsFilterState,
  refDate = REFERENCE_NOW
): AdminStudentRecord[] {
  const q = filters.search.trim().toLowerCase();

  const filtered = students.filter((student) => {
    if (filters.accountStatus !== 'All' && student.accountStatus !== filters.accountStatus) {
      return false;
    }
    if (filters.lockStatus === 'locked' && !student.accountLocked) {
      return false;
    }
    if (filters.lockStatus === 'unlocked' && Boolean(student.accountLocked)) {
      return false;
    }
    if (
      filters.verificationStatus !== 'All' &&
      student.verificationStatus !== filters.verificationStatus
    ) {
      return false;
    }
    if (filters.course !== 'All' && student.course !== filters.course) {
      return false;
    }
    if (filters.batch !== 'All' && student.batch !== filters.batch) {
      return false;
    }
    if (!matchesDateRange(student.registrationDate, filters.registrationDate, refDate)) {
      return false;
    }
    if (!q) return true;

    return (
      student.fullName.toLowerCase().includes(q) ||
      student.studentId.toLowerCase().includes(q) ||
      student.email.toLowerCase().includes(q) ||
      student.mobile.toLowerCase().includes(q)
    );
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'name-asc':
        return a.fullName.localeCompare(b.fullName);
      case 'name-desc':
        return b.fullName.localeCompare(a.fullName);
      case 'id-asc':
        return a.studentId.localeCompare(b.studentId);
      case 'id-desc':
        return b.studentId.localeCompare(a.studentId);
      case 'date-asc':
        return a.registrationDate.localeCompare(b.registrationDate);
      case 'date-desc':
      default:
        return b.registrationDate.localeCompare(a.registrationDate);
    }
  });
}

export function filterAndSortStudentProfiles(
  students: AdminStudentRecord[],
  filters: StudentProfileFilterState
): AdminStudentRecord[] {
  const q = filters.search.trim().toLowerCase();

  const filtered = students.filter((student) => {
    if (filters.course !== 'All' && student.course !== filters.course) return false;
    if (filters.batch !== 'All' && student.batch !== filters.batch) return false;

    const pct = calculateStudentProfileCompletion(student);
    if (filters.completionBand === 'complete' && pct < 100) return false;
    if (filters.completionBand === 'high' && (pct < 75 || pct >= 100)) return false;
    if (filters.completionBand === 'medium' && (pct < 50 || pct >= 75)) return false;
    if (filters.completionBand === 'low' && pct >= 50) return false;

    if (!q) return true;
    return (
      student.fullName.toLowerCase().includes(q) ||
      student.studentId.toLowerCase().includes(q) ||
      student.email.toLowerCase().includes(q) ||
      student.course.toLowerCase().includes(q)
    );
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'completion-asc':
        return calculateStudentProfileCompletion(a) - calculateStudentProfileCompletion(b);
      case 'name-asc':
        return a.fullName.localeCompare(b.fullName);
      case 'id-asc':
        return a.studentId.localeCompare(b.studentId);
      case 'completion-desc':
      default:
        return calculateStudentProfileCompletion(b) - calculateStudentProfileCompletion(a);
    }
  });
}

export function filterResumes(
  students: AdminStudentRecord[],
  filters: ResumeFilterState,
  refDate = REFERENCE_NOW
): AdminStudentRecord[] {
  const q = filters.search.trim().toLowerCase();

  return students.filter((student) => {
    if (filters.course !== 'All' && student.course !== filters.course) return false;
    if (filters.batch !== 'All' && student.batch !== filters.batch) return false;

    if (filters.availability === 'available' && !student.resume) return false;
    if (filters.availability === 'missing' && student.resume) return false;

    if (filters.uploadDate !== 'all') {
      if (!student.resume) return false;
      if (!matchesDateRange(student.resume.lastUpdated, filters.uploadDate, refDate)) return false;
    }

    if (!q) return true;
    return (
      student.fullName.toLowerCase().includes(q) ||
      student.studentId.toLowerCase().includes(q) ||
      (student.resume?.fileName.toLowerCase().includes(q) ?? false)
    );
  });
}

export interface PaginatedResult<T> {
  pageItems: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  startIndex: number;
  endIndex: number;
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): PaginatedResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;
  const pageItems = items.slice(start, start + safePageSize);

  return {
    pageItems,
    totalItems,
    totalPages,
    currentPage,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: Math.min(start + pageItems.length, totalItems),
  };
}

export function generateNextStudentId(students: AdminStudentRecord[]): string {
  let maxNum = 522;
  for (const student of students) {
    const match = student.studentId.match(/(\d+)$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `TK-2026-${String(maxNum + 1).padStart(4, '0')}`;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateStudentForm(
  values: StudentFormValues,
  existingStudents: AdminStudentRecord[],
  editingStudentId?: string
): StudentFormValidationResult {
  const errors: Partial<Record<keyof StudentFormValues, string>> = {};
  const warnings: StudentFormValidationResult['warnings'] = {};

  const checkSafeRequired = (
    key: keyof StudentFormValues,
    label: string,
    maxLen = 100
  ) => {
    const raw = String(values[key] ?? '');
    const trimmed = raw.trim();
    if (!trimmed) {
      errors[key] = `${label} is required.`;
      return;
    }
    if (containsUnsafeHtmlOrScript(raw)) {
      errors[key] = `${label} contains disallowed HTML or script characters.`;
      return;
    }
    if (trimmed.length > maxLen) {
      errors[key] = `${label} cannot exceed ${maxLen} characters.`;
    }
  };

  const checkSafeOptional = (
    key: keyof StudentFormValues,
    label: string,
    maxLen = 100
  ) => {
    const raw = String(values[key] ?? '');
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (containsUnsafeHtmlOrScript(raw)) {
      errors[key] = `${label} contains disallowed HTML or script characters.`;
      return;
    }
    if (trimmed.length > maxLen) {
      errors[key] = `${label} cannot exceed ${maxLen} characters.`;
    }
  };

  // Required fields matching Student Signup
  checkSafeRequired('firstName', 'First name', 60);
  checkSafeRequired('lastName', 'Last name', 60);
  checkSafeOptional('middleName', 'Middle name', 60);

  const emailTrimmed = values.email.trim().toLowerCase();
  if (!emailTrimmed) {
    errors.email = 'Email address is required.';
  } else if (containsUnsafeHtmlOrScript(values.email) || !EMAIL_PATTERN.test(emailTrimmed)) {
    errors.email = 'Enter a valid email address.';
  } else {
    const dupEmail = existingStudents.find(
      (s) => s.id !== editingStudentId && s.email.toLowerCase() === emailTrimmed
    );
    if (dupEmail) {
      warnings.duplicateEmail = `Email already belongs to ${dupEmail.fullName} (${dupEmail.studentId}).`;
    }
  }

  const altEmailTrimmed = values.alternateEmail.trim().toLowerCase();
  if (altEmailTrimmed) {
    if (
      containsUnsafeHtmlOrScript(values.alternateEmail) ||
      !EMAIL_PATTERN.test(altEmailTrimmed)
    ) {
      errors.alternateEmail = 'Enter a valid alternative email address.';
    }
  }

  const mobileError = validateNumericMobile(values.mobile, true);
  if (mobileError) {
    errors.mobile = mobileError;
  } else {
    const cleanDigits = values.mobile.replace(/\D/g, '');
    const dupMobile = existingStudents.find(
      (s) => s.id !== editingStudentId && s.mobile.replace(/\D/g, '') === cleanDigits
    );
    if (dupMobile) {
      warnings.duplicateMobile = `Mobile number is already registered to ${dupMobile.fullName} (${dupMobile.studentId}).`;
    }
  }

  if (values.alternateMobile.trim()) {
    const altErr = validateNumericMobile(values.alternateMobile, false);
    if (altErr) {
      errors.alternateMobile = altErr;
    }
  }

  // Conditional TechnoKraft Institute fields (required only if existing TechnoKraft student)
  if (values.isExistingTechnoKraftStudent) {
    checkSafeRequired('course', 'Course', 100);
    if (!values.completionDate.trim()) {
      errors.completionDate = 'Completion date is required.';
    } else if (values.enrollmentDate && values.completionDate < values.enrollmentDate) {
      errors.completionDate = 'Completion date must be after enrollment date.';
    }
  }

  // Optional student profile fields (filled by admin or later by student after login)
  checkSafeOptional('address', 'Address', 220);
  checkSafeOptional('city', 'City', 60);
  checkSafeOptional('state', 'State', 60);
  checkSafeOptional('country', 'Country', 60);

  const pinTrimmed = values.pinCode.trim();
  if (pinTrimmed && !/^\d{5,6}$/.test(pinTrimmed)) {
    errors.pinCode = 'Enter a valid 5 or 6-digit numeric PIN code.';
  }

  checkSafeOptional('studentId', 'Student ID', 32);
  checkSafeOptional('batch', 'Batch', 60);
  checkSafeOptional('qualification', 'Education qualification', 100);
  checkSafeOptional('college', 'College / University', 120);
  checkSafeOptional('careerObjective', 'Career objective', 600);
  checkSafeOptional('preferredJobRole', 'Preferred job role', 80);
  checkSafeOptional('preferredJobLocation', 'Preferred job location', 100);

  return {
    errors,
    warnings,
    isValid: Object.keys(errors).length === 0,
  };
}

export interface ResumeValidationResult {
  valid: boolean;
  fileType?: 'PDF' | 'DOC' | 'DOCX';
  error?: string;
}

const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateAdminResumeFile(file: {
  name: string;
  size: number;
}): ResumeValidationResult {
  const cleanName = sanitizePlainText(file.name);
  const lower = cleanName.toLowerCase();

  let fileType: 'PDF' | 'DOC' | 'DOCX' | undefined;
  if (lower.endsWith('.pdf')) fileType = 'PDF';
  else if (lower.endsWith('.docx')) fileType = 'DOCX';
  else if (lower.endsWith('.doc')) fileType = 'DOC';

  if (!fileType) {
    return {
      valid: false,
      error: 'Unsupported format. Please upload a PDF, DOC, or DOCX resume file.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'Selected file appears to be empty.',
    };
  }

  if (file.size > MAX_RESUME_BYTES) {
    return {
      valid: false,
      error: 'Resume file size exceeds the 5 MB limit.',
    };
  }

  return {
    valid: true,
    fileType,
  };
}

export function exportStudentsToCsv(students: AdminStudentRecord[]): string {
  const headers = [
    'Student ID',
    'Full Name',
    'Email',
    'Mobile Number',
    'Course',
    'Batch',
    'Registration Date',
    'Verification Status',
    'Account Status',
    'Resume File',
  ];

  const rows = students.map((s) =>
    [
      s.studentId,
      s.fullName,
      s.email,
      s.mobile,
      s.course,
      s.batch,
      s.registrationDate,
      s.verificationStatus,
      s.accountStatus,
      s.resume?.fileName ?? 'Missing Resume',
    ]
      .map(sanitizeCsvCell)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
