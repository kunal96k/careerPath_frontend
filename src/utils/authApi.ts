import { requestJson } from './studentApi';

export interface AuthUserDto {
  id: number;
  email: string;
  username?: string;
  fullName: string;
  role: 'STUDENT' | 'ADMIN' | string;
}

export interface AuthSessionResponse {
  token: string;
  expiresInSeconds: number;
  sessionId: string;
  activeSessionCount: number;
  maxSessionsPerUser: number;
  user: AuthUserDto;
  redirectTo: string;
}

export interface SignupOtpResponse {
  email: string;
  fullName: string;
  verificationRequired: boolean;
  otpExpiryMinutes: number;
  resendCooldownSeconds: number;
  message: string;
}

export interface AuthMeResponse {
  user: AuthUserDto;
  sessionId: string;
  activeSessionCount: number;
  maxSessionsPerUser: number;
}

export interface ActiveSessionDto {
  sessionId: string;
  deviceInfo: string;
  ipAddress: string;
  createdAt: string;
  lastAccessedAt: string;
  expiresAt: string;
  current: boolean;
}

export interface BackendCaptchaResponse {
  captchaId: string;
  imageDataUrl: string;
  codeLength: number;
  expiresInSeconds: number;
}

export interface CsrfTokenResponse {
  token: string;
  headerName: string;
  cookieName: string;
}

export interface StudentSignupPayload {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  isExistingTechnoKraftStudent: boolean;
  technoKraftCourse: string;
  technoKraftCompletionDate: string;
  captchaId?: string;
  captchaCode?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  selectedMode: 'student' | 'admin';
  deviceLabel?: string;
  captchaId?: string;
  captchaCode?: string;
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
  revokedOtherSessions: number;
  activeSessionCount: number;
}

export const authApi = {
  getCsrfToken() {
    return requestJson<CsrfTokenResponse>('/api/v1/auth/csrf');
  },

  getCaptchaChallenge() {
    return requestJson<BackendCaptchaResponse>('/api/v1/auth/captcha');
  },

  signupStudent(payload: StudentSignupPayload) {
    return requestJson<SignupOtpResponse>('/api/v1/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  verifyOtp(payload: { email: string; otp: string }) {
    return requestJson<AuthSessionResponse>('/api/v1/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  resendOtp(payload: { email: string }) {
    return requestJson<SignupOtpResponse>('/api/v1/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: LoginPayload) {
    return requestJson<AuthSessionResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getMe(token?: string | null) {
    return requestJson<AuthMeResponse>('/api/v1/auth/me', {
      token: token ?? undefined,
    });
  },

  listSessions(token?: string | null) {
    return requestJson<ActiveSessionDto[]>('/api/v1/auth/sessions', {
      token: token ?? undefined,
    });
  },

  revokeSession(sessionId: string, token?: string | null) {
    return requestJson<ActiveSessionDto[]>(
      `/api/v1/auth/sessions/${encodeURIComponent(sessionId)}`,
      {
        method: 'DELETE',
        token: token ?? undefined,
      }
    );
  },

  logout(token?: string | null) {
    return requestJson<{ message: string }>('/api/v1/auth/logout', {
      method: 'POST',
      token: token ?? undefined,
    });
  },

  logoutOtherSessions(token?: string | null) {
    return requestJson<ActiveSessionDto[]>('/api/v1/auth/logout-others', {
      method: 'POST',
      token: token ?? undefined,
    });
  },

  logoutAll(token?: string | null) {
    return requestJson<{ message: string }>('/api/v1/auth/logout-all', {
      method: 'POST',
      token: token ?? undefined,
    });
  },

  resetPassword(email: string, newPassword: string) {
    return requestJson<{ message: string }>('/api/v1/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, newPassword }),
    });
  },

  changePassword(payload: ChangePasswordPayload, token?: string | null) {
    return requestJson<ChangePasswordResponse>('/api/v1/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
      token: token ?? undefined,
    });
  },
};
