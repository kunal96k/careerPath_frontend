import {
  containsUnsafeHtmlOrScript,
  validateNumericMobile,
  validateSafeTextField,
} from './inputSecurity';

export interface LoginValues {
  email: string;
  password: string;
}

export interface LoginErrors {
  email?: string;
  password?: string;
}

export interface SignupValues {
  fullName: string;
  email: string;
  mobile: string;
  isExistingTechnoKraftStudent: boolean;
  technoKraftCourse: string;
  technoKraftCompletionDate: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface SignupErrors {
  fullName?: string;
  email?: string;
  mobile?: string;
  technoKraftCourse?: string;
  technoKraftCompletionDate?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
}

export interface ResetPasswordValues {
  password: string;
  confirmPassword: string;
}

export interface ResetPasswordErrors {
  password?: string;
  confirmPassword?: string;
}

export interface ChangePasswordValues {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordErrors {
  oldPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Empty' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUppercase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (containsUnsafeHtmlOrScript(trimmed)) return false;
  return EMAIL_REGEX.test(trimmed);
}

export function isValidMobile(mobile: string): boolean {
  return !validateNumericMobile(mobile, true);
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  if (!password) {
    return { score: 0, label: 'Empty', checks };
  }

  let score = 0;
  if (checks.minLength) score += 1;
  if (checks.hasUppercase) score += 1;
  if (checks.hasNumber) score += 1;
  if (checks.hasSpecial) score += 1;

  const normalizedScore = Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;
  const labels: Record<1 | 2 | 3 | 4, PasswordStrength['label']> = {
    1: 'Weak',
    2: 'Fair',
    3: 'Good',
    4: 'Strong',
  };

  return {
    score: normalizedScore,
    label: labels[normalizedScore],
    checks,
  };
}

export function validateLoginForm(
  values: LoginValues,
  mode: 'student' | 'admin' = 'student'
): LoginErrors {
  const errors: LoginErrors = {};
  const trimmed = values.email.trim();

  if (!trimmed) {
    errors.email =
      mode === 'admin'
        ? 'Please enter your admin email or username.'
        : 'Please enter your registered email address.';
  } else if (mode === 'admin') {
    const validAdminIdentifier =
      isValidEmail(trimmed) ||
      (!containsUnsafeHtmlOrScript(trimmed) && /^[a-zA-Z0-9._-]{3,80}$/.test(trimmed));
    if (!validAdminIdentifier) {
      errors.email = 'Please enter a valid admin email or username.';
    }
  } else if (!isValidEmail(trimmed)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Please enter your password.';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  }

  return errors;
}

export function validateSignupForm(values: SignupValues): SignupErrors {
  const errors: SignupErrors = {};

  const nameErr = validateSafeTextField(values.fullName, {
    label: 'Full name',
    required: true,
    minLength: 2,
    maxLength: 80,
    maxWords: 8,
  });
  if (nameErr) {
    errors.fullName = nameErr;
  }

  if (!values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid student email address.';
  }

  const mobileErr = validateNumericMobile(values.mobile, true);
  if (mobileErr) {
    errors.mobile = mobileErr;
  }

  if (values.isExistingTechnoKraftStudent) {
    const courseErr = validateSafeTextField(values.technoKraftCourse, {
      label: 'Course',
      required: true,
      maxLength: 100,
      maxWords: 15,
    });
    if (courseErr) {
      errors.technoKraftCourse = courseErr;
    }

    if (!values.technoKraftCompletionDate.trim()) {
      errors.technoKraftCompletionDate = 'Completion date is required.';
    }
  }

  if (!values.password) {
    errors.password = 'Create a password to secure your account.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = 'Please accept the Terms and Conditions to create your account.';
  }

  return errors;
}

export function validateForgotPasswordEmail(email: string): string | undefined {
  if (!email.trim()) {
    return 'Please enter your registered email address.';
  }
  if (!isValidEmail(email)) {
    return 'Enter a valid email address.';
  }
  return undefined;
}

export function validateResetPasswordForm(values: ResetPasswordValues): ResetPasswordErrors {
  const errors: ResetPasswordErrors = {};

  if (!values.password) {
    errors.password = 'Please enter a new password.';
  } else if (values.password.length < 8) {
    errors.password = 'New password must be at least 8 characters long.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateChangePasswordFields(values: ChangePasswordValues): ChangePasswordErrors {
  const errors: ChangePasswordErrors = {};

  if (!values.oldPassword) {
    errors.oldPassword = 'Please enter your current password.';
  }

  if (!values.newPassword) {
    errors.newPassword = 'Please enter a new password.';
  } else if (values.newPassword.length < 8) {
    errors.newPassword = 'New password must be at least 8 characters long.';
  } else if (!/[A-Za-z]/.test(values.newPassword) || !/\d/.test(values.newPassword)) {
    errors.newPassword = 'New password must include both letters and numbers.';
  } else if (values.oldPassword && values.newPassword === values.oldPassword) {
    errors.newPassword = 'New password must be different from your current password.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (values.confirmPassword !== values.newPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function maskEmailAddress(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) {
    return 'ku***1@gmail.com';
  }

  const localPart = trimmed.slice(0, atIndex);
  const domainPart = trimmed.slice(atIndex + 1);

  if (localPart.length <= 2) {
    return `${localPart[0]}***@${domainPart}`;
  }

  const visiblePrefix = localPart.slice(0, 2);
  const visibleSuffix = localPart.length >= 5 ? localPart.slice(-1) : '';
  return `${visiblePrefix}***${visibleSuffix}@${domainPart}`;
}

export function validateOtpCode(digits: string[]): { valid: boolean; error?: string } {
  const code = digits.join('');
  if (code.length < 6 || !/^\d{6}$/.test(code)) {
    return { valid: false, error: 'Please enter all 6 digits of the verification code.' };
  }
  if (code === '000000') {
    return {
      valid: false,
      error: 'Invalid verification code. Please check your email and try again.',
    };
  }
  return { valid: true };
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
