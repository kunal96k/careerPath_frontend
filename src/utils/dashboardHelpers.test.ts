import test from 'node:test';
import assert from 'node:assert/strict';
import type { DashboardNotification } from '../data/dashboardMockData';
import {
  clampPercentage,
  countUnreadNotifications,
  getInitials,
  getProfileReadinessDisplay,
  getStatusTone,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from './dashboardHelpers';

const SAMPLE_NOTIFICATIONS: DashboardNotification[] = [
  {
    id: 'notif-1',
    type: 'interview',
    title: 'Interview Scheduled',
    message: 'Round 1 scheduled',
    fullMessage: 'Round 1 scheduled tomorrow',
    timestamp: '2h ago',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'application',
    title: 'Offer Received',
    message: 'Offer issued',
    fullMessage: 'Offer issued by CodeBridge',
    timestamp: '1d ago',
    read: false,
  },
  {
    id: 'notif-3',
    type: 'job',
    title: 'New Drive',
    message: 'Apply before Dec 15',
    fullMessage: 'Apply before Dec 15',
    timestamp: '2d ago',
    read: false,
  },
  {
    id: 'notif-4',
    type: 'announcement',
    title: 'Resume Verified',
    message: 'Verified',
    fullMessage: 'Resume verified by Placement Cell',
    timestamp: '5d ago',
    read: true,
  },
];

test('countUnreadNotifications counts unread items accurately', () => {
  assert.equal(countUnreadNotifications(SAMPLE_NOTIFICATIONS), 3);
});

test('markNotificationAsRead marks only the selected item read', () => {
  const updated = markNotificationAsRead(SAMPLE_NOTIFICATIONS, 'notif-1');
  assert.equal(countUnreadNotifications(updated), 2);
});

test('markAllNotificationsAsRead clears all unread notifications', () => {
  const updated = markAllNotificationsAsRead(SAMPLE_NOTIFICATIONS);
  assert.equal(countUnreadNotifications(updated), 0);
});

test('clampPercentage bounds numeric percentages between 0 and 100', () => {
  assert.equal(clampPercentage(125), 100);
  assert.equal(clampPercentage(-10), 0);
  assert.equal(clampPercentage(80.4), 80);
});

test('getProfileReadinessDisplay updates CTA button text and message when profile is 100% complete', () => {
  const incomplete = getProfileReadinessDisplay(85);
  assert.equal(incomplete.isComplete, false);
  assert.equal(incomplete.buttonLabel, 'Complete Your Profile');

  const complete = getProfileReadinessDisplay(100);
  assert.equal(complete.isComplete, true);
  assert.equal(complete.percentage, 100);
  assert.equal(complete.buttonLabel, 'View My Profile');
});

test('getInitials derives two-letter monogram cleanly', () => {
  assert.equal(getInitials('Kunal Patil'), 'KP');
  assert.equal(getInitials('TechNova'), 'TE');
});

test('getStatusTone maps all 9 ATS statuses and Confirmed cleanly', () => {
  assert.ok(getStatusTone('Applied').badgeClass.includes('blue'));
  assert.ok(getStatusTone('Under Review').badgeClass.includes('amber'));
  assert.ok(getStatusTone('Shortlisted').badgeClass.includes('purple'));
  assert.ok(getStatusTone('Interview Scheduled').badgeClass.includes('indigo'));
  assert.ok(getStatusTone('Interview Completed').badgeClass.includes('slate'));
  assert.ok(getStatusTone('Selected').badgeClass.includes('emerald'));
  assert.ok(getStatusTone('Offered').badgeClass.includes('emerald'));
  assert.ok(getStatusTone('Rejected').badgeClass.includes('rose'));
  assert.ok(getStatusTone('Withdrawn').badgeClass.includes('slate'));
  assert.ok(getStatusTone('Confirmed').badgeClass.includes('indigo'));
});
