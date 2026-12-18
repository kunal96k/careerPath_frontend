import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STUDENT_NOTIFICATIONS } from '../data/notificationsMockData';
import {
  computeNotificationStats,
  countActiveNotificationFilters,
  dismissNotificationById,
  filterAndSortNotifications,
  INITIAL_NOTIFICATION_DATE_RANGE,
  markAllNotificationsRead,
  markNotificationReadState,
} from './notificationsFilter';

test('computeNotificationStats derives total, unread, job, interview, and category counts accurately', () => {
  const stats = computeNotificationStats(INITIAL_STUDENT_NOTIFICATIONS);
  assert.equal(stats.total, 16);
  assert.equal(stats.unread, 7);
  assert.equal(stats.jobUpdates, 4);
  assert.equal(stats.interviewUpdates, 3);
  assert.equal(stats.categoryCounts.application, 4);
  assert.equal(stats.categoryCounts.placement, 2);
  assert.equal(stats.categoryCounts.announcement, 3);
});

test('filterAndSortNotifications filters by category tab, unread tab, search fields, and date ranges', () => {
  const unreadOnly = filterAndSortNotifications(
    INITIAL_STUDENT_NOTIFICATIONS,
    '',
    'unread',
    INITIAL_NOTIFICATION_DATE_RANGE,
    'newest'
  );
  assert.equal(unreadOnly.length, 7);
  assert.ok(unreadOnly.every((n) => !n.read));

  const interviews = filterAndSortNotifications(
    INITIAL_STUDENT_NOTIFICATIONS,
    '',
    'interview',
    INITIAL_NOTIFICATION_DATE_RANGE,
    'newest'
  );
  assert.equal(interviews.length, 3);

  const byCompany = filterAndSortNotifications(
    INITIAL_STUDENT_NOTIFICATIONS,
    'CodeBridge',
    'all',
    INITIAL_NOTIFICATION_DATE_RANGE,
    'newest'
  );
  assert.equal(byCompany.length, 2);

  const byDesignation = filterAndSortNotifications(
    INITIAL_STUDENT_NOTIFICATIONS,
    'QA Automation Engineer',
    'all',
    INITIAL_NOTIFICATION_DATE_RANGE,
    'newest'
  );
  assert.equal(byDesignation.length, 1);
  assert.equal(byDesignation[0].id, 'NTF-2026-001');

  const todayOnly = filterAndSortNotifications(
    INITIAL_STUDENT_NOTIFICATIONS,
    '',
    'all',
    { preset: 'today', fromDate: '', toDate: '' },
    'newest'
  );
  assert.equal(todayOnly.length, 2);

  const customRange = filterAndSortNotifications(
    INITIAL_STUDENT_NOTIFICATIONS,
    '',
    'all',
    { preset: 'custom', fromDate: '2026-12-01', toDate: '2026-12-02' },
    'newest'
  );
  assert.equal(customRange.length, 4);

  assert.equal(
    countActiveNotificationFilters('TechNova', 'job', {
      preset: 'last-7',
      fromDate: '',
      toDate: '',
    }),
    3
  );
});

test('filterAndSortNotifications sorts newest, oldest, and unread-first accurately', () => {
  const newest = filterAndSortNotifications(
    INITIAL_STUDENT_NOTIFICATIONS,
    '',
    'all',
    INITIAL_NOTIFICATION_DATE_RANGE,
    'newest'
  );
  assert.equal(newest[0].id, 'NTF-2026-016');

  const oldest = filterAndSortNotifications(
    INITIAL_STUDENT_NOTIFICATIONS,
    '',
    'all',
    INITIAL_NOTIFICATION_DATE_RANGE,
    'oldest'
  );
  assert.equal(oldest[0].id, 'NTF-2026-001');

  const toggled = markNotificationReadState(INITIAL_STUDENT_NOTIFICATIONS, 'NTF-2026-016', true);
  const unreadFirst = filterAndSortNotifications(
    toggled,
    '',
    'all',
    INITIAL_NOTIFICATION_DATE_RANGE,
    'unread-first'
  );
  assert.equal(unreadFirst[0].read, false);
  assert.equal(unreadFirst[0].id, 'NTF-2026-015');
});

test('read/unread toggling, markAllNotificationsRead, and dismissNotificationById update state immutably', () => {
  const oneRead = markNotificationReadState(INITIAL_STUDENT_NOTIFICATIONS, 'NTF-2026-016', true);
  assert.equal(computeNotificationStats(oneRead).unread, 6);

  const oneUnreadAgain = markNotificationReadState(oneRead, 'NTF-2026-016', false);
  assert.equal(computeNotificationStats(oneUnreadAgain).unread, 7);

  const allRead = markAllNotificationsRead(INITIAL_STUDENT_NOTIFICATIONS);
  assert.equal(computeNotificationStats(allRead).unread, 0);

  const dismissed = dismissNotificationById(INITIAL_STUDENT_NOTIFICATIONS, 'NTF-2026-016');
  assert.equal(dismissed.length, 15);
  assert.equal(computeNotificationStats(dismissed).unread, 6);
});
