import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_INITIAL_NOTIFICATIONS,
  ADMIN_RECENT_APPLICATIONS,
  ADMIN_SIDEBAR_NAV_ITEMS,
  APPLICATION_STATUS_DISTRIBUTION,
} from '../data/adminDashboardMockData';
import {
  calculatePlacementPercentage,
  calculateStatusShare,
  countAdminUnreadNotifications,
  filterAdminApplications,
  isParentNavActive,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
  sumStatusCounts,
  toggleExpandedMenu,
} from './adminDashboardHelpers';

test('calculatePlacementPercentage computes rounded 1-decimal percentage safely', () => {
  assert.equal(calculatePlacementPercentage(185, 1250), 14.8);
  assert.equal(calculatePlacementPercentage(0, 1250), 0);
  assert.equal(calculatePlacementPercentage(50, 0), 0);
  assert.equal(calculatePlacementPercentage(1500, 1000), 100);
});

test('sumStatusCounts and calculateStatusShare compute distribution shares accurately', () => {
  const total = sumStatusCounts(APPLICATION_STATUS_DISTRIBUTION);
  assert.equal(total, 2840);
  assert.equal(calculateStatusShare(320, total), 11.3);
  assert.equal(calculateStatusShare(0, total), 0);
});

test('filterAdminApplications filters by search text and status cleanly', () => {
  const all = filterAdminApplications(ADMIN_RECENT_APPLICATIONS, '', 'All');
  assert.equal(all.length, ADMIN_RECENT_APPLICATIONS.length);

  const shortlisted = filterAdminApplications(ADMIN_RECENT_APPLICATIONS, '', 'Shortlisted');
  assert.equal(shortlisted.length, 2);
  assert.ok(shortlisted.every((item) => item.status === 'Shortlisted'));

  const byId = filterAdminApplications(ADMIN_RECENT_APPLICATIONS, 'TK-2026-0412', 'All');
  assert.equal(byId.length, 1);
  assert.equal(byId[0].studentName, 'Aarav Kulkarni');

  const combined = filterAdminApplications(ADMIN_RECENT_APPLICATIONS, 'persistent', 'Offered');
  assert.equal(combined.length, 1);
  assert.equal(combined[0].studentName, 'Sneha Patil');

  const empty = filterAdminApplications(ADMIN_RECENT_APPLICATIONS, 'nonexistent-xyz', 'All');
  assert.equal(empty.length, 0);
});

test('toggleExpandedMenu enforces single-open accordion behavior across sidebar parent modules', () => {
  // Opening Students auto-closes Dashboard
  const step1 = toggleExpandedMenu(['dashboard'], 'students');
  assert.deepEqual(step1, ['students']);

  // Opening Companies auto-closes Students
  const step2 = toggleExpandedMenu(step1, 'companies');
  assert.deepEqual(step2, ['companies']);

  // Opening Job Management auto-closes Companies
  const step3 = toggleExpandedMenu(step2, 'jobs');
  assert.deepEqual(step3, ['jobs']);

  // Clicking currently expanded Job Management collapses it
  const step4 = toggleExpandedMenu(step3, 'jobs');
  assert.deepEqual(step4, []);
});

test('isParentNavActive keeps parent highlighted when one of its submenus is active', () => {
  const studentsNav = ADMIN_SIDEBAR_NAV_ITEMS.find((item) => item.id === 'students');
  const companiesNav = ADMIN_SIDEBAR_NAV_ITEMS.find((item) => item.id === 'companies');
  assert.ok(studentsNav && companiesNav);

  assert.equal(isParentNavActive(studentsNav, 'students', 'students-resumes'), true);
  assert.equal(isParentNavActive(studentsNav, 'dashboard', 'students-resumes'), true);
  assert.equal(isParentNavActive(companiesNav, 'students', 'students-resumes'), false);
});

test('admin sidebar defines all 9 main modules with expected submenu counts, separated Companies items, and 3 system items', () => {
  const mainItems = ADMIN_SIDEBAR_NAV_ITEMS.filter((item) => item.section === 'main');
  const systemItems = ADMIN_SIDEBAR_NAV_ITEMS.filter((item) => item.section === 'system');
  assert.equal(mainItems.length, 9);
  assert.equal(systemItems.length, 3);

  const countMap = Object.fromEntries(
    mainItems.map((item) => [item.id, item.submenus?.length ?? 0])
  );
  assert.deepEqual(countMap, {
    dashboard: 1,
    students: 5,
    companies: 3,
    jobs: 4,
    applications: 7,
    interviews: 4,
    placements: 3,
    announcements: 2,
    reports: 3,
  });

  const companies = mainItems.find((item) => item.id === 'companies');
  assert.deepEqual(
    companies?.submenus?.map((sub) => sub.label),
    ['All Companies', 'Add Company', 'Company Contacts']
  );
});

test('admin notification read helpers update unread count accurately', () => {
  const initialUnread = countAdminUnreadNotifications(ADMIN_INITIAL_NOTIFICATIONS);
  assert.equal(initialUnread, 4);

  const afterOne = markAdminNotificationRead(ADMIN_INITIAL_NOTIFICATIONS, 'adm-notif-1');
  assert.equal(countAdminUnreadNotifications(afterOne), 3);

  const afterAll = markAllAdminNotificationsRead(ADMIN_INITIAL_NOTIFICATIONS);
  assert.equal(countAdminUnreadNotifications(afterAll), 0);
});
