import type { AdminManagedApplication } from '../data/adminApplicationsMockData';
import type { CompanyRecord } from '../data/adminCompaniesMockData';
import type {
  AdminInterviewRecord,
  InterviewMode,
  InterviewPanelMember,
  InterviewResult,
  InterviewRound,
  InterviewStatus,
  InterviewType,
} from '../data/adminInterviewsMockData';
import type { AdminJobRecord } from '../data/adminJobsMockData';
import type { AdminStudentRecord } from '../data/adminStudentsMockData';
import { getSafeExternalUrl, sanitizeCsvCell, validateSafeTextField } from './inputSecurity';

export const INTERVIEWS_REFERENCE_DATE = '2026-12-06';

export function isVirtualInterviewMode(mode: InterviewMode): boolean {
  return mode === 'Virtual' || mode === 'Online';
}

export function isPhysicalInterviewMode(mode: InterviewMode): boolean {
  return (
    mode === 'On-Campus (Company)' ||
    mode === 'On Technokraft Office' ||
    mode === 'Other Venue' ||
    mode === 'Offline'
  );
}

export interface InterviewLookupMaps {
  studentsById: Map<string, AdminStudentRecord>;
  jobsById: Map<string, AdminJobRecord>;
  companiesById: Map<string, CompanyRecord>;
  applicationsById: Map<string, AdminManagedApplication>;
}

export interface AllInterviewsSummaryStats {
  totalInterviews: number;
  upcomingInterviews: number;
  completedInterviews: number;
  interviewsToday: number;
  studentsInterviewed: number;
  pendingFeedback: number;
}

export interface UpcomingInterviewsSummaryStats {
  totalUpcoming: number;
  scheduledToday: number;
  scheduledThisWeek: number;
  studentsParticipating: number;
  requiringConfirmation: number;
}

export interface CompletedInterviewsSummaryStats {
  totalCompleted: number;
  selected: number;
  rejected: number;
  onHold: number;
  pendingFeedback: number;
}

export type InterviewDateFilter = 'All' | 'Today' | 'This Week' | 'This Month';
export type InterviewSortOption = 'nearest' | 'newest' | 'oldest';
export type FeedbackStatusFilter = 'All' | 'Submitted' | 'Pending';

export interface InterviewsFilterCriteria {
  search: string;
  status: 'All' | InterviewStatus;
  companyId: 'All' | string;
  jobId: 'All' | string;
  round: 'All' | InterviewRound;
  mode: 'All' | InterviewMode;
  dateRange: InterviewDateFilter;
  result: 'All' | InterviewResult;
  interviewer?: string;
  feedbackStatus?: FeedbackStatusFilter;
  sortBy: InterviewSortOption;
}

export interface SchedulingConflict {
  type: 'student' | 'interviewer' | 'panel' | 'duplicate-round';
  severity: 'error' | 'warning';
  conflictingInterviewId: string;
  conflictingCode: string;
  message: string;
}

export function isUpcomingInterview(
  interview: AdminInterviewRecord,
  referenceDate = INTERVIEWS_REFERENCE_DATE
): boolean {
  return (
    (interview.status === 'Scheduled' || interview.status === 'Rescheduled') &&
    interview.date >= referenceDate
  );
}

export function parseTimeToMinutes(timeStr: string): number {
  const parts = timeStr.split(':').map(Number);
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return -1;
  return parts[0] * 60 + parts[1];
}

export function formatTime12h(timeStr: string): string {
  const mins = parseTimeToMinutes(timeStr);
  if (mins < 0) return timeStr;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatTimeRange(startTime: string, endTime: string): string {
  return `${formatTime12h(startTime)} – ${formatTime12h(endTime)}`;
}

function daysBetweenIso(earlierIso: string, laterIso: string): number | null {
  if (!earlierIso || !laterIso) return null;
  const a = new Date(`${earlierIso}T00:00:00Z`).getTime();
  const b = new Date(`${laterIso}T00:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

export function computeAllInterviewsStats(
  interviews: AdminInterviewRecord[],
  referenceDate = INTERVIEWS_REFERENCE_DATE
): AllInterviewsSummaryStats {
  let upcomingInterviews = 0;
  let completedInterviews = 0;
  let interviewsToday = 0;
  let pendingFeedback = 0;
  const interviewedStudents = new Set<string>();

  for (const item of interviews) {
    if (isUpcomingInterview(item, referenceDate)) upcomingInterviews += 1;
    if (item.status === 'Completed') {
      completedInterviews += 1;
      interviewedStudents.add(item.studentRecordId);
      if (!item.feedback) pendingFeedback += 1;
    }
    if (
      item.date === referenceDate &&
      (item.status === 'Scheduled' || item.status === 'Rescheduled')
    ) {
      interviewsToday += 1;
    }
  }

  return {
    totalInterviews: interviews.length,
    upcomingInterviews,
    completedInterviews,
    interviewsToday,
    studentsInterviewed: interviewedStudents.size,
    pendingFeedback,
  };
}

export function computeUpcomingInterviewsStats(
  interviews: AdminInterviewRecord[],
  referenceDate = INTERVIEWS_REFERENCE_DATE
): UpcomingInterviewsSummaryStats {
  const upcoming = interviews.filter((i) => isUpcomingInterview(i, referenceDate));
  let scheduledToday = 0;
  let scheduledThisWeek = 0;
  let requiringConfirmation = 0;
  const students = new Set<string>();

  for (const item of upcoming) {
    students.add(item.studentRecordId);
    const diff = daysBetweenIso(referenceDate, item.date);
    if (diff === 0) scheduledToday += 1;
    if (diff !== null && diff >= 0 && diff <= 7) scheduledThisWeek += 1;
    if (item.confirmationStatus === 'Pending Confirmation') requiringConfirmation += 1;
  }

  return {
    totalUpcoming: upcoming.length,
    scheduledToday,
    scheduledThisWeek,
    studentsParticipating: students.size,
    requiringConfirmation,
  };
}

export function computeCompletedInterviewsStats(
  interviews: AdminInterviewRecord[]
): CompletedInterviewsSummaryStats {
  const completed = interviews.filter((i) => i.status === 'Completed');
  let selected = 0;
  let rejected = 0;
  let onHold = 0;
  let pendingFeedback = 0;

  for (const item of completed) {
    if (item.result === 'Selected') selected += 1;
    else if (item.result === 'Rejected') rejected += 1;
    else if (item.result === 'On Hold') onHold += 1;
    if (!item.feedback) pendingFeedback += 1;
  }

  return {
    totalCompleted: completed.length,
    selected,
    rejected,
    onHold,
    pendingFeedback,
  };
}

export function filterAndSortInterviews(
  interviews: AdminInterviewRecord[],
  lookups: InterviewLookupMaps,
  criteria: InterviewsFilterCriteria,
  referenceDate = INTERVIEWS_REFERENCE_DATE
): AdminInterviewRecord[] {
  const q = criteria.search.trim().toLowerCase();
  const interviewerQ = (criteria.interviewer ?? '').trim().toLowerCase();

  const filtered = interviews.filter((item) => {
    if (criteria.status !== 'All' && item.status !== criteria.status) return false;
    if (criteria.companyId !== 'All' && item.companyId !== criteria.companyId) return false;
    if (criteria.jobId !== 'All' && item.jobId !== criteria.jobId) return false;
    if (criteria.round !== 'All' && !item.round.toLowerCase().includes(criteria.round.toLowerCase())) {
      return false;
    }
    if (criteria.mode !== 'All') {
      if (criteria.mode === 'Virtual') {
        if (!isVirtualInterviewMode(item.mode)) return false;
      } else if (item.mode !== criteria.mode) {
        return false;
      }
    }
    if (criteria.result !== 'All' && item.result !== criteria.result) return false;

    if (criteria.feedbackStatus && criteria.feedbackStatus !== 'All') {
      const hasFeedback = Boolean(item.feedback);
      if (criteria.feedbackStatus === 'Submitted' && !hasFeedback) return false;
      if (criteria.feedbackStatus === 'Pending' && hasFeedback) return false;
    }

    if (criteria.dateRange !== 'All') {
      const diff = Math.abs(daysBetweenIso(referenceDate, item.date) ?? 999);
      if (criteria.dateRange === 'Today' && item.date !== referenceDate) return false;
      if (criteria.dateRange === 'This Week' && diff > 7) return false;
      if (
        criteria.dateRange === 'This Month' &&
        !item.date.startsWith(referenceDate.slice(0, 7))
      ) {
        return false;
      }
    }

    if (interviewerQ && interviewerQ !== 'all') {
      const panelText = [
        item.panelName,
        ...item.panelMembers.map((p) => `${p.name} ${p.email}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!panelText.includes(interviewerQ)) return false;
    }

    if (q) {
      const student = lookups.studentsById.get(item.studentRecordId);
      const job = lookups.jobsById.get(item.jobId);
      const company = lookups.companiesById.get(item.companyId);
      const haystack = [
        item.interviewCode,
        item.title,
        item.round,
        item.panelName,
        student?.fullName ?? '',
        student?.studentId ?? '',
        job?.title ?? '',
        company?.name ?? '',
        ...item.panelMembers.map((p) => `${p.name} ${p.designation}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    const keyA = `${a.date}T${a.startTime}`;
    const keyB = `${b.date}T${b.startTime}`;
    if (criteria.sortBy === 'oldest') {
      return keyA.localeCompare(keyB);
    }
    if (criteria.sortBy === 'nearest') {
      const distA = Math.abs(daysBetweenIso(referenceDate, a.date) ?? 999);
      const distB = Math.abs(daysBetweenIso(referenceDate, b.date) ?? 999);
      if (distA !== distB) return distA - distB;
      return keyA.localeCompare(keyB);
    }
    return keyB.localeCompare(keyA);
  });
}

/**
 * Checks for scheduling conflicts against active (Scheduled / Rescheduled) interviews:
 * 1. Duplicate active interview for the same student + job + round
 * 2. Overlapping time slot for the same student
 * 3. Overlapping time slot for any assigned interviewer (by email or name)
 * 4. Overlapping time slot for the same interview panel name
 */
export function detectSchedulingConflicts(
  candidate: {
    excludeInterviewId?: string;
    studentRecordId: string;
    jobId: string;
    round: InterviewRound;
    date: string;
    startTime: string;
    endTime: string;
    panelName: string;
    panelMembers: Array<Pick<InterviewPanelMember, 'name' | 'email'>>;
  },
  existingInterviews: AdminInterviewRecord[]
): SchedulingConflict[] {
  const conflicts: SchedulingConflict[] = [];
  const candStart = parseTimeToMinutes(candidate.startTime);
  const candEnd = parseTimeToMinutes(candidate.endTime);

  const activeOthers = existingInterviews.filter(
    (item) =>
      item.id !== candidate.excludeInterviewId &&
      (item.status === 'Scheduled' || item.status === 'Rescheduled')
  );

  for (const item of activeOthers) {
    // 1. Duplicate active schedule for same student + job + round
    if (
      candidate.studentRecordId &&
      candidate.jobId &&
      item.studentRecordId === candidate.studentRecordId &&
      item.jobId === candidate.jobId &&
      item.round === candidate.round
    ) {
      conflicts.push({
        type: 'duplicate-round',
        severity: 'warning',
        conflictingInterviewId: item.id,
        conflictingCode: item.interviewCode,
        message: `An active "${candidate.round}" (${item.interviewCode}) already exists for this student and job on ${item.date}.`,
      });
    }

    // Time overlap checks (same calendar date)
    if (!candidate.date || item.date !== candidate.date || candStart < 0 || candEnd <= candStart) {
      continue;
    }

    const existStart = parseTimeToMinutes(item.startTime);
    const existEnd = parseTimeToMinutes(item.endTime);
    const overlaps = candStart < existEnd && existStart < candEnd;
    if (!overlaps) continue;

    // 2. Same student overlapping interview
    if (candidate.studentRecordId && item.studentRecordId === candidate.studentRecordId) {
      conflicts.push({
        type: 'student',
        severity: 'warning',
        conflictingInterviewId: item.id,
        conflictingCode: item.interviewCode,
        message: `Student already has ${item.interviewCode} (${item.round}) scheduled on ${item.date} from ${formatTimeRange(item.startTime, item.endTime)}.`,
      });
    }

    // 3. Same panel name overlapping interview
    if (
      candidate.panelName.trim() &&
      item.panelName.trim().toLowerCase() === candidate.panelName.trim().toLowerCase()
    ) {
      conflicts.push({
        type: 'panel',
        severity: 'warning',
        conflictingInterviewId: item.id,
        conflictingCode: item.interviewCode,
        message: `Panel "${item.panelName}" is already booked for ${item.interviewCode} on ${item.date} (${formatTimeRange(item.startTime, item.endTime)}).`,
      });
    }

    // 4. Same interviewer overlapping interview
    const existingEmails = new Set(
      item.panelMembers.map((m) => m.email.trim().toLowerCase()).filter(Boolean)
    );
    const existingNames = new Set(
      item.panelMembers.map((m) => m.name.trim().toLowerCase()).filter(Boolean)
    );
    for (const member of candidate.panelMembers) {
      const mEmail = member.email.trim().toLowerCase();
      const mName = member.name.trim().toLowerCase();
      if ((mEmail && existingEmails.has(mEmail)) || (mName && existingNames.has(mName))) {
        conflicts.push({
          type: 'interviewer',
          severity: 'warning',
          conflictingInterviewId: item.id,
          conflictingCode: item.interviewCode,
          message: `Interviewer "${member.name}" has an overlapping slot (${item.interviewCode}) on ${item.date} (${formatTimeRange(item.startTime, item.endTime)}).`,
        });
        break;
      }
    }
  }

  return conflicts;
}

export interface InterviewFormInput {
  applicationId: string;
  title: string;
  round: InterviewRound;
  interviewType: InterviewType;
  mode: InterviewMode;
  date: string;
  startTime: string;
  endTime: string;
  meetingPlatform: string;
  meetingUrl: string;
  venue: string;
  phoneContactDetails: string;
  panelName: string;
  panelMembers: InterviewPanelMember[];
  instructionsForStudent: string;
  internalAdminNotes: string;
}

export function validateInterviewForm(input: InterviewFormInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.applicationId) {
    errors.applicationId = 'Please select a student application.';
  }

  const titleErr = validateSafeTextField(input.title, {
    label: 'Interview title',
    required: true,
    minLength: 3,
    maxLength: 120,
  });
  if (titleErr) errors.title = titleErr;

  if (!input.date) {
    errors.date = 'Interview date is required.';
  }
  if (!input.startTime) {
    errors.startTime = 'Start time is required.';
  }
  if (!input.endTime) {
    errors.endTime = 'End time is required.';
  }
  if (input.startTime && input.endTime) {
    const startMins = parseTimeToMinutes(input.startTime);
    const endMins = parseTimeToMinutes(input.endTime);
    if (endMins <= startMins) {
      errors.endTime = 'End time must be after start time.';
    }
  }

  if (input.mode === 'Online') {
    if (!input.meetingUrl.trim()) {
      errors.meetingUrl = 'Meeting URL is required for online interviews.';
    } else if (!getSafeExternalUrl(input.meetingUrl.trim())) {
      errors.meetingUrl = 'Enter a valid https:// meeting URL.';
    }
  }

  if (input.mode === 'Virtual' && input.meetingUrl.trim()) {
    if (!getSafeExternalUrl(input.meetingUrl.trim())) {
      errors.meetingUrl = 'Enter a valid http:// or https:// meeting link (or leave it blank).';
    }
  }

  if (input.mode === 'Offline' || input.mode === 'Other Venue') {
    const venueErr = validateSafeTextField(input.venue, {
      label: 'Interview venue',
      required: true,
      minLength: 2,
      maxLength: 200,
    });
    if (venueErr) errors.venue = venueErr;
  }

  if (
    input.mode === 'On-Campus (Company)' ||
    input.mode === 'On Technokraft Office' ||
    input.mode === 'Other Venue'
  ) {
    if (!input.venue.trim() && input.mode === 'Other Venue') {
      errors.venue = 'Venue name is required for Other Venue interviews.';
    }
  }

  if (input.mode === 'Phone' && !input.phoneContactDetails.trim()) {
    errors.phoneContactDetails = 'Contact phone details are required for phone interviews.';
  }

  if (input.panelMembers.length === 0) {
    errors.panelMembers = 'Assign at least one interviewer to the panel.';
  }

  if (input.instructionsForStudent.trim()) {
    const instrErr = validateSafeTextField(input.instructionsForStudent, {
      label: 'Student instructions',
      required: false,
      maxWords: 160,
      maxLines: 10,
    });
    if (instrErr) errors.instructionsForStudent = instrErr;
  }

  if (input.internalAdminNotes.trim()) {
    const noteErr = validateSafeTextField(input.internalAdminNotes, {
      label: 'Internal notes',
      required: false,
      maxWords: 160,
      maxLines: 10,
    });
    if (noteErr) errors.internalAdminNotes = noteErr;
  }

  return errors;
}

export function validateRescheduleForm(input: {
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.date) errors.date = 'New interview date is required.';
  if (!input.startTime) errors.startTime = 'New start time is required.';
  if (!input.endTime) errors.endTime = 'New end time is required.';
  if (input.startTime && input.endTime) {
    if (parseTimeToMinutes(input.endTime) <= parseTimeToMinutes(input.startTime)) {
      errors.endTime = 'End time must be after start time.';
    }
  }
  const reasonErr = validateSafeTextField(input.reason, {
    label: 'Reschedule reason',
    required: true,
    minLength: 5,
    maxWords: 80,
    maxLines: 5,
  });
  if (reasonErr) errors.reason = reasonErr;
  return errors;
}

export function validateCancelReason(reason: string): string | undefined {
  return validateSafeTextField(reason, {
    label: 'Cancellation reason',
    required: true,
    minLength: 5,
    maxWords: 80,
    maxLines: 5,
  });
}

export function validateFeedbackForm(input: {
  interviewerComments: string;
  strengths: string;
  areasForImprovement: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const commentsErr = validateSafeTextField(input.interviewerComments, {
    label: 'Interviewer comments',
    required: true,
    minLength: 8,
    maxWords: 180,
    maxLines: 10,
  });
  if (commentsErr) errors.interviewerComments = commentsErr;

  if (input.strengths.trim()) {
    const sErr = validateSafeTextField(input.strengths, {
      label: 'Strengths',
      required: false,
      maxWords: 100,
      maxLines: 6,
    });
    if (sErr) errors.strengths = sErr;
  }

  if (input.areasForImprovement.trim()) {
    const aErr = validateSafeTextField(input.areasForImprovement, {
      label: 'Areas for improvement',
      required: false,
      maxWords: 100,
      maxLines: 6,
    });
    if (aErr) errors.areasForImprovement = aErr;
  }

  return errors;
}

export function calculateAverageFeedbackScore(feedback?: {
  technicalKnowledge: number;
  communicationSkills: number;
  problemSolvingSkills: number;
  subjectKnowledge: number;
  confidence: number;
  overallPerformance: number;
}): number {
  if (!feedback) return 0;
  const total =
    feedback.technicalKnowledge +
    feedback.communicationSkills +
    feedback.problemSolvingSkills +
    feedback.subjectKnowledge +
    feedback.confidence +
    feedback.overallPerformance;
  return Math.round((total / 6) * 10) / 10;
}

export function getMonthCalendarDays(year: number, monthIndex: number): Array<{
  iso: string;
  dayNum: number;
  inCurrentMonth: boolean;
}> {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const startWeekday = firstDay.getUTCDay(); // 0=Sun..6=Sat
  const startDate = new Date(Date.UTC(year, monthIndex, 1 - startWeekday));
  const cells: Array<{ iso: string; dayNum: number; inCurrentMonth: boolean }> = [];

  for (let i = 0; i < 42; i += 1) {
    const d = new Date(startDate.getTime() + i * 86400000);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    cells.push({
      iso: `${y}-${m}-${day}`,
      dayNum: d.getUTCDate(),
      inCurrentMonth: d.getUTCMonth() === monthIndex,
    });
  }
  return cells;
}

export function getWeekDatesFromIso(anchorIso: string): string[] {
  const d = new Date(`${anchorIso}T00:00:00Z`);
  const weekday = d.getUTCDay();
  const sunday = new Date(d.getTime() - weekday * 86400000);
  const result: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    const cur = new Date(sunday.getTime() + i * 86400000);
    result.push(cur.toISOString().slice(0, 10));
  }
  return result;
}

export function shiftIsoDate(iso: string, deltaDays: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Date(d.getTime() + deltaDays * 86400000).toISOString().slice(0, 10);
}

export function exportInterviewsToCsv(
  interviews: AdminInterviewRecord[],
  lookups: InterviewLookupMaps
): string {
  const header = [
    'Interview Code',
    'Student Name',
    'Student ID',
    'Company',
    'Job Title',
    'Round',
    'Type',
    'Mode',
    'Date',
    'Start Time',
    'End Time',
    'Panel',
    'Status',
    'Result',
    'Feedback Submitted',
  ].join(',');

  const rows = interviews.map((item) => {
    const student = lookups.studentsById.get(item.studentRecordId);
    const job = lookups.jobsById.get(item.jobId);
    const company = lookups.companiesById.get(item.companyId);
    return [
      item.interviewCode,
      student?.fullName ?? 'Unknown',
      student?.studentId ?? '—',
      company?.name ?? 'Unknown',
      job?.title ?? 'Unknown',
      item.round,
      item.interviewType,
      item.mode,
      item.date,
      item.startTime,
      item.endTime,
      item.panelName,
      item.status,
      item.result,
      item.feedback ? 'Yes' : 'Pending',
    ]
      .map(sanitizeCsvCell)
      .join(',');
  });

  return [header, ...rows].join('\n');
}
