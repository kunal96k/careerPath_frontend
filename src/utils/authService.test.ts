import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authenticateAccount,
  GENERIC_RESET_CONFIRMATION,
  LOGIN_MODE_COPY,
  preparePasswordResetRequest,
} from './authService';

test('Student login authenticates student account and routes to student dashboard', () => {
  const result = authenticateAccount({
    email: 'kunal.patil11@gmail.com',
    password: 'Password@123',
    selectedMode: 'student',
  });

  assert.equal(result.ok, true);
  assert.equal(result.user?.role, 'student');
  assert.equal(result.user?.email, 'kunal.patil11@gmail.com');
  assert.equal(result.redirectTo, '/dashboard');
});

test('Admin login authenticates authorized admin account and routes to admin dashboard', () => {
  const result = authenticateAccount({
    email: 'admin@technokraft.edu.in',
    password: 'AdminPassword@123',
    selectedMode: 'admin',
  });

  assert.equal(result.ok, true);
  assert.equal(result.user?.role, 'admin');
  assert.equal(result.user?.email, 'admin@technokraft.edu.in');
  assert.equal(result.redirectTo, '/admin/dashboard');
});

test('Role separation prevents student accounts from signing in through Admin Login', () => {
  const result = authenticateAccount({
    email: 'kunal.patil11@gmail.com',
    password: 'Password@123',
    selectedMode: 'admin',
  });

  assert.equal(result.ok, false);
  assert.equal(result.user, undefined);
  assert.ok(result.error && result.error.includes('not authorized'));
});

test('Role separation prevents admin accounts from entering Student Login portal', () => {
  const result = authenticateAccount({
    email: 'admin@technokraft.edu.in',
    password: 'AdminPassword@123',
    selectedMode: 'student',
  });

  assert.equal(result.ok, false);
  assert.equal(result.user, undefined);
  assert.ok(result.error && result.error.includes('Admin Login'));
});

test('Invalid credentials are rejected cleanly for both login modes', () => {
  const badPassword = authenticateAccount({
    email: 'kunal.patil11@gmail.com',
    password: 'wrongpass',
    selectedMode: 'student',
  });
  assert.equal(badPassword.ok, false);
  assert.ok(badPassword.error);

  const unknownAdmin = authenticateAccount({
    email: 'admin@unknown-domain.example',
    password: 'Password@123',
    selectedMode: 'admin',
  });
  assert.equal(unknownAdmin.ok, false);
  assert.ok(unknownAdmin.error);
});

test('Password reset returns non-enumerating confirmation regardless of email existence', () => {
  const invalid = preparePasswordResetRequest('not-an-email');
  assert.equal(invalid.ok, false);
  assert.ok(invalid.error);

  const known = preparePasswordResetRequest('kunal.patil11@gmail.com');
  const unknown = preparePasswordResetRequest('does.not.exist@example.com');

  assert.equal(known.ok, true);
  assert.equal(unknown.ok, true);
  assert.equal(known.message, GENERIC_RESET_CONFIRMATION);
  assert.equal(unknown.message, GENERIC_RESET_CONFIRMATION);
});

test('LOGIN_MODE_COPY defines distinct copy for account and admin login modes', () => {
  assert.equal(LOGIN_MODE_COPY.student.tabLabel, 'Account Login');
  assert.equal(LOGIN_MODE_COPY.student.submitLabel, 'Sign In');
  assert.equal(LOGIN_MODE_COPY.admin.submitLabel, 'Sign In as Admin');
  assert.equal(LOGIN_MODE_COPY.student.emailLabel, 'Registered Email Address');
  assert.equal(LOGIN_MODE_COPY.admin.emailLabel, 'Admin Email or Username');
});
