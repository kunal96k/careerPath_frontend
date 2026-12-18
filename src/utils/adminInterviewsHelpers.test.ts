import assert from 'node:assert/strict';
import test from 'node:test';
import { SEEDED_ADMIN_APPLICATIONS } from '../data/adminApplicationsMockData';
import { SEEDED_ADMIN_COMPANIES } from '../data/adminCompaniesMockData';
import { SEEDED_ADMIN_INTERVIEWS } from '../data/adminInterviewsMockData';
import { SEEDED_ADMIN_JOBS } from '../data/adminJobsMockData';
import { INITIAL_ADMIN_STUDENTS } from '../data/adminStudentsMockData';
import {
  INTERVIEWS_REFERENCE_DATE,
  calculateAverageFeedbackScore,
  computeAllInterviewsStats,
  computeCompletedInterviewsStats,
  computeUpcomingInterviewsStats,
  detectSchedulingConflicts,
  exportInterviewsToCsv,
  filterAndSortInterviews,
  getMonthCalendarDays,
  getWeekDatesFromIso,
  validateCancelReason,
  validateFeedbackForm,
  validateInterviewForm,
  validateRescheduleForm,
  type InterviewLookupMaps,
} from './adminInterviewsHelpers';

const lookups: InterviewLookupMaps = {
  studentsById: new Map(INITIAL_ADMIN_STUDENTS.map((s) => [s.id, s])),
  jobsById: new Map(SEEDED_ADMIN_JOBS.map((j) => [j.id, j])),
  companiesById: new Map(SEEDED_ADMIN_COMPANIES.map((c) => [c.id, c])),
  applicationsById: new Map(SEEDED_ADMIN_APPLICATIONS.map((a) => [a.id, a])),
};

test('computeAllInterviewsStats, computeUpcomingInterviewsStats, and computeCompletedInterviewsStats derive accurate counts', () => {
  const allStats = computeAllInterviewsStats(SEEDED_ADMIN_INTERVIEWS, INTERVIEWS_REFERENCE_DATE);
  assert.equal(allStats.totalInterviews, 12);
  assert.equal(allStats.upcomingInterviews, 5);
  assert.equal(allStats.completedInterviews, 6);
  assert.equal(allStats.interviewsToday, 2);
  assert.equal(allStats.pendingFeedback, 1);
  assert.equal(allStats.studentsInterviewed, 5);

  const upcomingStats = computeUpcomingInterviewsStats(
    SEEDED_ADMIN_INTERVIEWS,
    INTERVIEWS_REFERENCE_DATE
  );
  assert.equal(upcomingStats.totalUpcoming, 5);
  assert.equal(upcomingStats.scheduledToday, 2);
  assert.equal(upcomingStats.scheduledThisWeek, 5);
  assert.equal(upcomingStats.requiringConfirmation, 2);

  const completedStats = computeCompletedInterviewsStats(SEEDED_ADMIN_INTERVIEWS);
  assert.equal(completedStats.totalCompleted, 6);
  assert.equal(completedStats.selected, 2);
  assert.equal(completedStats.rejected, 1);
  assert.equal(completedStats.onHold, 1);
  assert.equal(completedStats.pendingFeedback, 1);
});

test('filterAndSortInterviews searches across student, ID, company, job, and interviewer and sorts accurately', () => {
  const byInterviewer = filterAndSortInterviews(
    SEEDED_ADMIN_INTERVIEWS,
    lookups,
    {
      search: 'Vikramaditya',
      status: 'All',
      companyId: 'All',
      jobId: 'All',
      round: 'All',
      mode: 'All',
      dateRange: 'All',
      result: 'All',
      sortBy: 'nearest',
    },
    INTERVIEWS_REFERENCE_DATE
  );
  assert.equal(byInterviewer.length, 1);
  assert.equal(byInterviewer[0].id, 'int-601');

  const pendingFb = filterAndSortInterviews(
    SEEDED_ADMIN_INTERVIEWS.filter((i) => i.status === 'Completed'),
    lookups,
    {
      search: '',
      status: 'Completed',
      companyId: 'All',
      jobId: 'All',
      round: 'All',
      mode: 'All',
      dateRange: 'All',
      result: 'All',
      feedbackStatus: 'Pending',
      sortBy: 'newest',
    },
    INTERVIEWS_REFERENCE_DATE
  );
  assert.equal(pendingFb.length, 1);
  assert.equal(pendingFb[0].id, 'int-609');
});

test('detectSchedulingConflicts flags duplicate round, overlapping student, overlapping panel, and overlapping interviewer', () => {
  const conflicts = detectSchedulingConflicts(
    {
      studentRecordId: 'stu-003',
      jobId: 'job-304',
      round: 'Technical Round',
      date: '2026-12-06',
      startTime: '11:30',
      endTime: '12:30',
      panelName: 'Capgemini Analytics Panel A',
      panelMembers: [{ name: 'Vikramaditya Joshi', email: 'vikram.joshi@capgemini.example.com' }],
    },
    SEEDED_ADMIN_INTERVIEWS
  );

  const types = new Set(conflicts.map((c) => c.type));
  assert.equal(types.has('duplicate-round'), true);
  assert.equal(types.has('student'), true);
  assert.equal(types.has('panel'), true);
  assert.equal(types.has('interviewer'), true);

  // Non-overlapping time on different round & clean panel has zero conflicts
  const clean = detectSchedulingConflicts(
    {
      studentRecordId: 'stu-003',
      jobId: 'job-304',
      round: 'HR Interview',
      date: '2026-12-12',
      startTime: '10:00',
      endTime: '10:45',
      panelName: 'Capgemini HR Panel B',
      panelMembers: [{ name: 'New HR Lead', email: 'new.hr@capgemini.example.com' }],
    },
    SEEDED_ADMIN_INTERVIEWS
  );
  assert.equal(clean.length, 0);
});

test('validateInterviewForm enforces required fields, mode-specific rules, time order, and panel assignment', () => {
  const badOnline = validateInterviewForm({
    applicationId: '',
    title: 'A',
    round: 'Technical Round',
    interviewType: 'Technical',
    mode: 'Online',
    date: '',
    startTime: '14:00',
    endTime: '13:00',
    meetingPlatform: 'Google Meet',
    meetingUrl: 'javascript:alert(1)',
    venue: '',
    phoneContactDetails: '',
    panelName: '',
    panelMembers: [],
    instructionsForStudent: '',
    internalAdminNotes: '',
  });
  assert.ok(badOnline.applicationId);
  assert.ok(badOnline.title);
  assert.ok(badOnline.date);
  assert.ok(badOnline.endTime);
  assert.ok(badOnline.meetingUrl);
  assert.ok(badOnline.panelMembers);

  const badOffline = validateInterviewForm({
    applicationId: 'app-508',
    title: 'On-Campus Technical Round',
    round: 'Technical Round',
    interviewType: 'Technical',
    mode: 'Offline',
    date: '2026-12-12',
    startTime: '10:00',
    endTime: '11:00',
    meetingPlatform: '',
    meetingUrl: '',
    venue: '',
    phoneContactDetails: '',
    panelName: 'Panel 1',
    panelMembers: [
      {
        id: 'pm-x',
        name: 'A. Sharma',
        designation: 'Lead',
        company: 'Capgemini',
        email: 'a@example.com',
        contactNumber: '9876543210',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Bring ID card.',
    internalAdminNotes: '',
  });
  assert.ok(badOffline.venue);
  assert.equal(Object.keys(badOffline).length, 1);
});

test('validateRescheduleForm, validateCancelReason, validateFeedbackForm, and average score helpers work accurately', () => {
  const badResched = validateRescheduleForm({
    date: '2026-12-10',
    startTime: '15:00',
    endTime: '14:30',
    reason: 'no',
  });
  assert.ok(badResched.endTime);
  assert.ok(badResched.reason);

  assert.ok(validateCancelReason(''));
  assert.equal(validateCancelReason('Recruiter postponed hiring batch to next week.'), undefined);

  const badFb = validateFeedbackForm({
    interviewerComments: 'ok',
    strengths: '',
    areasForImprovement: '',
  });
  assert.ok(badFb.interviewerComments);

  assert.equal(
    calculateAverageFeedbackScore({
      technicalKnowledge: 5,
      communicationSkills: 4,
      problemSolvingSkills: 5,
      subjectKnowledge: 5,
      confidence: 4,
      overallPerformance: 5,
    }),
    4.7
  );
});

test('calendar date grids and CSV export produce accurate deterministic outputs', () => {
  const decGrid = getMonthCalendarDays(2026, 11);
  assert.equal(decGrid.length, 42);
  assert.equal(decGrid.some((c) => c.iso === '2026-12-06' && c.inCurrentMonth), true);

  const week = getWeekDatesFromIso('2026-12-06');
  assert.equal(week.length, 7);
  assert.equal(week[0], '2026-12-06');
  assert.equal(week[6], '2026-12-12');

  const csv = exportInterviewsToCsv(SEEDED_ADMIN_INTERVIEWS.slice(0, 2), lookups);
  assert.ok(csv.includes('INT-2026-301'));
  assert.ok(csv.includes('INT-2026-302'));
});
