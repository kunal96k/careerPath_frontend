import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluatePasswordStrength,
  formatCountdown,
  maskEmailAddress,
  validateChangePasswordFields,
  validateForgotPasswordEmail,
  validateLoginForm,
  validateOtpCode,
  validateResetPasswordForm,
  validateSignupForm,
} from './validation';

test('validateLoginForm catches empty and invalid inputs', () => {
  const empty = validateLoginForm({ email: '', password: '' });
  assert.ok(empty.email);
  assert.ok(empty.password);

  const badEmail = validateLoginForm({ email: 'not-an-email', password: '123' });
  assert.ok(badEmail.email);
  assert.ok(badEmail.password);

  const valid = validateLoginForm({
    email: 'kunal.patil11@gmail.com',
    password: 'Password@123',
  });
  assert.deepEqual(valid, {});
});

test('validateSignupForm enforces required fields, password match, and terms', () => {
  const invalid = validateSignupForm({
    fullName: '',
    email: 'bad',
    mobile: '123',
    isExistingTechnoKraftStudent: true,
    technoKraftCourse: '',
    technoKraftCompletionDate: '',
    password: 'short',
    confirmPassword: 'other',
    acceptTerms: false,
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.mobile);
  assert.ok(invalid.technoKraftCourse);
  assert.ok(invalid.technoKraftCompletionDate);
  assert.ok(invalid.password);
  assert.ok(invalid.confirmPassword);
  assert.ok(invalid.acceptTerms);

  const validNonTechnoKraft = validateSignupForm({
    fullName: 'Kunal Patil',
    email: 'kunal.patil11@gmail.com',
    mobile: '+91 98765 43210',
    isExistingTechnoKraftStudent: false,
    technoKraftCourse: '',
    technoKraftCompletionDate: '',
    password: 'StrongPassword@1',
    confirmPassword: 'StrongPassword@1',
    acceptTerms: true,
  });
  assert.deepEqual(validNonTechnoKraft, {});

  const validTechnoKraft = validateSignupForm({
    fullName: 'Kunal Patil',
    email: 'kunal.patil11@gmail.com',
    mobile: '+91 98765 43210',
    isExistingTechnoKraftStudent: true,
    technoKraftCourse: 'Full-Stack Software Engineering',
    technoKraftCompletionDate: '2026-10-31',
    password: 'StrongPassword@1',
    confirmPassword: 'StrongPassword@1',
    acceptTerms: true,
  });
  assert.deepEqual(validTechnoKraft, {});
});

test('evaluatePasswordStrength scores empty, weak, fair, good, and strong passwords', () => {
  assert.equal(evaluatePasswordStrength('').score, 0);
  assert.equal(evaluatePasswordStrength('abc').label, 'Weak');
  assert.equal(evaluatePasswordStrength('abcdefgh').label, 'Weak');
  assert.equal(evaluatePasswordStrength('Abcdefgh').label, 'Fair');
  assert.equal(evaluatePasswordStrength('Abcdefg1').label, 'Good');
  assert.equal(evaluatePasswordStrength('Abcdef1!').label, 'Strong');
  assert.equal(evaluatePasswordStrength('Abcdef1!').score, 4);
});

test('maskEmailAddress masks local part cleanly', () => {
  assert.equal(maskEmailAddress('kunal.patil11@gmail.com'), 'ku***1@gmail.com');
  assert.equal(maskEmailAddress('ab@edu.in'), 'a***@edu.in');
  assert.equal(maskEmailAddress('invalid'), 'ku***1@gmail.com');
});

test('validateOtpCode rejects incomplete or invalid code and accepts valid 6 digits', () => {
  assert.equal(validateOtpCode(['1', '2', '3', '', '', '']).valid, false);
  assert.equal(validateOtpCode(['0', '0', '0', '0', '0', '0']).valid, false);
  assert.equal(validateOtpCode(['4', '8', '2', '9', '1', '5']).valid, true);
});

test('formatCountdown formats 60-second resend timer properly', () => {
  assert.equal(formatCountdown(60), '01:00');
  assert.equal(formatCountdown(45), '00:45');
  assert.equal(formatCountdown(5), '00:05');
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(-5), '00:00');
});

test('forgot and reset password validators work', () => {
  assert.ok(validateForgotPasswordEmail(''));
  assert.ok(validateForgotPasswordEmail('wrong'));
  assert.equal(validateForgotPasswordEmail('kunal.patil11@gmail.com'), undefined);

  const mismatch = validateResetPasswordForm({
    password: 'Password@123',
    confirmPassword: 'Password@999',
  });
  assert.ok(mismatch.confirmPassword);

  const ok = validateResetPasswordForm({
    password: 'Password@123',
    confirmPassword: 'Password@123',
  });
  assert.deepEqual(ok, {});
});

test('validateChangePasswordFields checks old, new, strength, difference, and confirmation', () => {
  const empty = validateChangePasswordFields({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  assert.ok(empty.oldPassword);
  assert.ok(empty.newPassword);
  assert.ok(empty.confirmPassword);

  const sameAsOld = validateChangePasswordFields({
    oldPassword: 'Password@123',
    newPassword: 'Password@123',
    confirmPassword: 'Password@123',
  });
  assert.ok(sameAsOld.newPassword);

  const weakNoDigit = validateChangePasswordFields({
    oldPassword: 'Password@123',
    newPassword: 'OnlyLettersPassword',
    confirmPassword: 'OnlyLettersPassword',
  });
  assert.ok(weakNoDigit.newPassword);

  const mismatch = validateChangePasswordFields({
    oldPassword: 'Password@123',
    newPassword: 'UpdatedPass@123',
    confirmPassword: 'DifferentPass@123',
  });
  assert.ok(mismatch.confirmPassword);

  const valid = validateChangePasswordFields({
    oldPassword: 'Password@123',
    newPassword: 'UpdatedPass@123',
    confirmPassword: 'UpdatedPass@123',
  });
  assert.deepEqual(valid, {});
});
