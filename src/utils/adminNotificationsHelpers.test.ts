import test from 'node:test';
import assert from 'node:assert/strict';
import { SEEDED_ADMIN_NOTIFICATIONS } from '../data/adminNotificationsMockData';
import {
  INITIAL_ADMIN_NOTIFICATION_FILTERS,
  computeNotificationSummary,
  dismissAdminNotification,
  filterAdminNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  markNotificationUnread,
  toggleNotificationRead,
} from './adminNotificationsHelpers';

test('computeNotificationSummary computes total, unread, and read accurately', () => {
  const summary = computeNotificationSummary(SEEDED_ADMIN_NOTIFICATIONS);
  assert.equal(summary.total, SEEDED_ADMIN_NOTIFICATIONS.length);
  assert.equal(summary.unread, 5);
  assert.equal(summary.read, 3);
  assert.equal(summary.unread + summary.read, summary.total);
});

test('filterAdminNotifications filters by read/unread status and category', () => {
  const unreadOnly = filterAdminNotifications(SEEDED_ADMIN_NOTIFICATIONS, {
    ...INITIAL_ADMIN_NOTIFICATION_FILTERS,
    status: 'unread',
  });
  assert.equal(unreadOnly.length, 5);
  assert.ok(unreadOnly.every((n) => !n.read));

  const readOnly = filterAdminNotifications(SEEDED_ADMIN_NOTIFICATIONS, {
    ...INITIAL_ADMIN_NOTIFICATION_FILTERS,
    status: 'read',
  });
  assert.equal(readOnly.length, 3);
  assert.ok(readOnly.every((n) => n.read));

  const interviewsOnly = filterAdminNotifications(SEEDED_ADMIN_NOTIFICATIONS, {
    ...INITIAL_ADMIN_NOTIFICATION_FILTERS,
    category: 'Interviews',
  });
  assert.equal(interviewsOnly.length, 1);
  assert.equal(interviewsOnly[0].title, 'Interview Scheduled');
});

test('filterAdminNotifications searches notification titles and messages case-insensitively', () => {
  const byTitle = filterAdminNotifications(SEEDED_ADMIN_NOTIFICATIONS, {
    ...INITIAL_ADMIN_NOTIFICATION_FILTERS,
    search: 'placement updated',
  });
  assert.equal(byTitle.length, 1);
  assert.equal(byTitle[0].category, 'Placements');

  const byMessage = filterAdminNotifications(SEEDED_ADMIN_NOTIFICATIONS, {
    ...INITIAL_ADMIN_NOTIFICATION_FILTERS,
    search: 'Java Developer',
  });
  assert.equal(byMessage.length, 1);
  assert.equal(byMessage[0].title, 'New Application Received');
});

test('read/unread and markAllNotificationsRead updates are idempotent and preserve unread count sync', () => {
  const afterRead = markNotificationRead(SEEDED_ADMIN_NOTIFICATIONS, 'anotif-101');
  assert.equal(computeNotificationSummary(afterRead).unread, 4);

  // Idempotent when already read
  const secondRead = markNotificationRead(afterRead, 'anotif-101');
  assert.equal(secondRead, afterRead);

  const afterUnread = markNotificationUnread(afterRead, 'anotif-101');
  assert.equal(computeNotificationSummary(afterUnread).unread, 5);

  const toggled = toggleNotificationRead(afterUnread, 'anotif-101');
  assert.equal(computeNotificationSummary(toggled).unread, 4);

  const allRead = markAllNotificationsRead(toggled);
  assert.equal(computeNotificationSummary(allRead).unread, 0);
  assert.equal(markAllNotificationsRead(allRead), allRead);
});

test('dismissAdminNotification removes notification and updates summary counts', () => {
  const afterDismiss = dismissAdminNotification(SEEDED_ADMIN_NOTIFICATIONS, 'anotif-101');
  assert.equal(afterDismiss.length, SEEDED_ADMIN_NOTIFICATIONS.length - 1);
  assert.equal(computeNotificationSummary(afterDismiss).unread, 4);
  assert.equal(
    dismissAdminNotification(afterDismiss, 'non-existent-id'),
    afterDismiss
  );
});
