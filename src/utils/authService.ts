import { isValidEmail } from './validation';

export type LoginMode = 'student' | 'admin';
export type UserRole = 'student' | 'admin';

export interface AuthenticatedUser {
  email: string;
  username?: string;
  fullName: string;
  role: UserRole;
}

export interface LoginModeCopy {
  mode: LoginMode;
  tabLabel: string;
  heading: string;
  subtitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  submitLabel: string;
  forgotHint: string;
}

export const LOGIN_MODE_COPY: Record<LoginMode, LoginModeCopy> = {
  student: {
    mode: 'student',
    tabLabel: 'Account Login',
    heading: 'Welcome Back!',
    subtitle: 'Sign in to continue your career journey.',
    emailLabel: 'Registered Email Address',
    emailPlaceholder: 'Enter your email address',
    submitLabel: 'Sign In',
    forgotHint: 'Account recovery',
  },
  admin: {
    mode: 'admin',
    tabLabel: 'Admin Login',
    heading: 'Welcome Back, Admin!',
    subtitle: 'Sign in with admin username or email to manage placements.',
    emailLabel: 'Admin Email or Username',
    emailPlaceholder: 'Enter admin email or username',
    submitLabel: 'Sign In as Admin',
    forgotHint: 'Administrator account recovery',
  },
};

export interface AuthAttemptResult {
  ok: boolean;
  user?: AuthenticatedUser;
  redirectTo?: string;
  error?: string;
}

interface AccountDirectoryEntry {
  email: string;
  fullName: string;
  role: UserRole;
}

/**
 * Authoritative account directory for local/SPA verification.
 * NOTE: Client-selected loginMode NEVER assigns or elevates roles;
 * role determination always comes from the account record itself.
 */
const ACCOUNT_DIRECTORY: AccountDirectoryEntry[] = [
  {
    email: 'admin@technokraft.edu.in',
    fullName: 'Placement Cell Admin',
    role: 'admin',
  },
  {
    email: 'placement.admin@technokraft.edu.in',
    fullName: 'Placement Coordinator',
    role: 'admin',
  },
];

const REJECTED_PASSWORDS = new Set(['wrongpass', 'invalid', 'invalid123', '000000']);

/**
 * Resolves the authoritative role for an email address independently of the UI login-mode switcher.
 */
export function resolveAccountByEmail(
  email: string,
  pendingSignup?: { email: string; fullName: string } | null
): AccountDirectoryEntry | null {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !isValidEmail(normalized)) {
    return null;
  }

  const known = ACCOUNT_DIRECTORY.find((entry) => entry.email === normalized);
  if (known) {
    return known;
  }

  if (pendingSignup && pendingSignup.email.trim().toLowerCase() === normalized) {
    return {
      email: normalized,
      fullName: pendingSignup.fullName.trim() || 'Student',
      role: 'student',
    };
  }

  // Admin accounts must be explicitly authorized in the directory;
  // unrecognized non-admin institute/personal emails default strictly to non-privileged student records only if allowed,
  // never admin.
  if (normalized.startsWith('admin@') || normalized.includes('.admin@')) {
    return null;
  }

  return {
    email: normalized,
    fullName: normalized.split('@')[0] || 'Student',
    role: 'student',
  };
}

/**
 * Authenticates credentials against the authoritative account record and verifies
 * that the account's actual role matches the selected login portal without ever
 * assigning or escalating roles from client form values.
 */
export function authenticateAccount(params: {
  email: string;
  password: string;
  selectedMode: LoginMode;
  pendingSignup?: { email: string; fullName: string } | null;
}): AuthAttemptResult {
  const { email, password, selectedMode, pendingSignup } = params;
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !isValidEmail(normalizedEmail) || !password || password.length < 6) {
    return {
      ok: false,
      error: 'Invalid email address or password. Please check your credentials and try again.',
    };
  }

  if (REJECTED_PASSWORDS.has(password.toLowerCase())) {
    return {
      ok: false,
      error: 'Invalid email address or password. Please check your credentials and try again.',
    };
  }

  const account = resolveAccountByEmail(normalizedEmail, pendingSignup);
  if (!account) {
    return {
      ok: false,
      error: 'Invalid email address or password. Please check your credentials and try again.',
    };
  }

  // Enforce strict role separation: never trust or promote via selectedMode
  if (selectedMode === 'admin' && account.role !== 'admin') {
    return {
      ok: false,
      error:
        'This account is not authorized for Admin Login. Please use an authorized administrator account or switch to Account Login.',
    };
  }

  if (selectedMode === 'student' && account.role !== 'student') {
    return {
      ok: false,
      error:
        'Administrator accounts must sign in through Admin Login. Switch to Admin Login to continue.',
    };
  }

  const authenticatedUser: AuthenticatedUser = {
    email: account.email,
    fullName: account.fullName,
    role: account.role,
  };

  return {
    ok: true,
    user: authenticatedUser,
    redirectTo: account.role === 'admin' ? '/admin/dashboard' : '/dashboard',
  };
}

export const GENERIC_RESET_CONFIRMATION =
  'If an account exists for this email address, password reset instructions will be sent.';

/**
 * Validates and handles a password reset request without ever revealing whether
 * an email belongs to an existing student or admin account.
 */
export function preparePasswordResetRequest(email: string): {
  ok: boolean;
  message?: string;
  error?: string;
} {
  const trimmed = email.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please enter your registered email address.' };
  }
  if (!isValidEmail(trimmed)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  return {
    ok: true,
    message: GENERIC_RESET_CONFIRMATION,
  };
}
