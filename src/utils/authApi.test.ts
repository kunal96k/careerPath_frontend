import test from 'node:test';
import assert from 'node:assert/strict';
import { authApi } from './authApi';
import { ApiError } from './studentApi';

test('authApi.signupStudent requests OTP verification and verifyOtp/resendOtp handle tokens', async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; body: string }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = String(init?.body || '');
    requests.push({ url, body });

    if (url === '/api/v1/auth/signup' || url === '/api/v1/auth/resend-otp') {
      return new Response(
        JSON.stringify({
          email: 'stu@example.com',
          fullName: 'Stu User',
          verificationRequired: true,
          otpExpiryMinutes: 10,
          resendCooldownSeconds: 60,
          message: 'Verification code sent.',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        token: 'tok-1',
        expiresInSeconds: 43200,
        sessionId: 'sess-1',
        activeSessionCount: 1,
        maxSessionsPerUser: 10,
        user: { id: 7, email: 'stu@example.com', fullName: 'Stu User', role: 'STUDENT' },
        redirectTo: '/dashboard',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const signupRes = await authApi.signupStudent({
      fullName: 'Stu User',
      email: 'stu@example.com',
      mobile: '9876543210',
      password: 'Password@123',
      isExistingTechnoKraftStudent: false,
      technoKraftCourse: '',
      technoKraftCompletionDate: '',
    });
    assert.equal(requests[0].url, '/api/v1/auth/signup');
    assert.equal(JSON.parse(requests[0].body).password, 'Password@123');
    assert.equal(signupRes.verificationRequired, true);
    assert.equal(signupRes.otpExpiryMinutes, 10);

    const resendRes = await authApi.resendOtp({ email: 'stu@example.com' });
    assert.equal(requests[1].url, '/api/v1/auth/resend-otp');
    assert.equal(resendRes.resendCooldownSeconds, 60);

    const verifyRes = await authApi.verifyOtp({ email: 'stu@example.com', otp: '482915' });
    assert.equal(requests[2].url, '/api/v1/auth/verify-otp');
    assert.equal(JSON.parse(requests[2].body).otp, '482915');
    assert.equal(verifyRes.maxSessionsPerUser, 10);
    assert.equal(verifyRes.user.role, 'STUDENT');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('authApi.login sends credentials and propagates 401/403 backend errors', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ message: 'Invalid administrator email or password.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

  try {
    await assert.rejects(
      () =>
        authApi.login({
          email: 'admin@technokraft.edu.in',
          password: 'wrong',
          selectedMode: 'admin',
        }),
      (err: unknown) =>
        err instanceof ApiError &&
        err.status === 401 &&
        err.message === 'Invalid administrator email or password.'
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('authApi session management endpoints send Bearer auth cleanly', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; auth: string | null }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    calls.push({
      url: String(input),
      method: init?.method || 'GET',
      auth: headers.get('Authorization'),
    });
    return new Response(JSON.stringify([]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    await authApi.listSessions('adm-tok');
    await authApi.revokeSession('sess-99', 'adm-tok');
    await authApi.logoutOtherSessions('adm-tok');
    await authApi.logout('adm-tok');

    assert.equal(calls.length, 4);
    assert.equal(calls[0].url, '/api/v1/auth/sessions');
    assert.equal(calls[0].auth, 'Bearer adm-tok');
    assert.equal(calls[1].url, '/api/v1/auth/sessions/sess-99');
    assert.equal(calls[1].method, 'DELETE');
    assert.equal(calls[2].url, '/api/v1/auth/logout-others');
    assert.equal(calls[2].method, 'POST');
    assert.equal(calls[3].url, '/api/v1/auth/logout');
    assert.equal(calls[3].method, 'POST');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('authApi.changePassword sends POST /api/v1/auth/change-password with payload and Bearer auth', async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = '';
  let capturedMethod = '';
  let capturedAuth: string | null = null;
  let capturedBody = '';

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedMethod = init?.method || 'GET';
    capturedAuth = new Headers(init?.headers).get('Authorization');
    capturedBody = typeof init?.body === 'string' ? init.body : '';
    return new Response(
      JSON.stringify({
        message: 'Password updated successfully.',
        revokedOtherSessions: 2,
        activeSessionCount: 1,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const res = await authApi.changePassword(
      {
        oldPassword: 'OldPassword@1',
        newPassword: 'NewPassword@2',
        confirmPassword: 'NewPassword@2',
      },
      'tok-user-1'
    );
    assert.equal(capturedUrl, '/api/v1/auth/change-password');
    assert.equal(capturedMethod, 'POST');
    assert.equal(capturedAuth, 'Bearer tok-user-1');
    assert.deepEqual(JSON.parse(capturedBody), {
      oldPassword: 'OldPassword@1',
      newPassword: 'NewPassword@2',
      confirmPassword: 'NewPassword@2',
    });
    assert.equal(res.revokedOtherSessions, 2);
    assert.equal(res.activeSessionCount, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
