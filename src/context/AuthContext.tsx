import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, type AuthSessionResponse } from '../utils/authApi';
import type { AuthenticatedUser } from '../utils/authService';
import { createHmrSafeContext } from '../utils/hmrContext';
import { ApiError, registerUnauthorizedHandler } from '../utils/studentApi';

export interface PendingStudentSignup {
  fullName: string;
  email: string;
  mobile: string;
  isExistingTechnoKraftStudent: boolean;
  technoKraftCourse: string;
  technoKraftCompletionDate: string;
}

interface StoredAuthState {
  pendingSignup: PendingStudentSignup | null;
  lastSignedInEmail: string | null;
  authenticatedUser: AuthenticatedUser | null;
  studentToken: string | null;
  adminToken: string | null;
  sessionId: string | null;
  activeSessionCount: number;
  maxSessionsPerUser: number;
  rememberMe: boolean;
}

const AUTH_STORAGE_KEY = 'careerpath_auth_session_v1';

const EMPTY_AUTH_STATE: StoredAuthState = {
  pendingSignup: null,
  lastSignedInEmail: null,
  authenticatedUser: null,
  studentToken: null,
  adminToken: null,
  sessionId: null,
  activeSessionCount: 0,
  maxSessionsPerUser: 10,
  rememberMe: true,
};

function readStoredAuth(): StoredAuthState {
  try {
    if (typeof window === 'undefined') {
      return EMPTY_AUTH_STATE;
    }
    const raw =
      window.localStorage?.getItem(AUTH_STORAGE_KEY) ??
      window.sessionStorage?.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return EMPTY_AUTH_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<StoredAuthState>;
    return {
      ...EMPTY_AUTH_STATE,
      pendingSignup: parsed.pendingSignup ?? null,
      lastSignedInEmail: parsed.lastSignedInEmail ?? null,
      authenticatedUser: parsed.authenticatedUser ?? null,
      studentToken: parsed.studentToken ?? null,
      adminToken: parsed.adminToken ?? null,
      sessionId: parsed.sessionId ?? null,
      activeSessionCount: parsed.activeSessionCount ?? 0,
      maxSessionsPerUser: parsed.maxSessionsPerUser ?? 10,
      rememberMe: parsed.rememberMe ?? true,
    };
  } catch {
    return EMPTY_AUTH_STATE;
  }
}

function writeStoredAuth(next: StoredAuthState): void {
  try {
    if (typeof window === 'undefined') return;
    if (next.rememberMe) {
      window.localStorage?.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      window.sessionStorage?.removeItem(AUTH_STORAGE_KEY);
    } else {
      window.sessionStorage?.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      window.localStorage?.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function clearAllStoredAuth(): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage?.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage?.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup errors
  }
}

interface AuthContextValue {
  pendingSignup: PendingStudentSignup | null;
  lastSignedInEmail: string | null;
  authenticatedUser: AuthenticatedUser | null;
  studentToken: string | null;
  adminToken: string | null;
  sessionId: string | null;
  activeSessionCount: number;
  maxSessionsPerUser: number;
  isRestoringSession: boolean;
  setPendingSignup: (data: PendingStudentSignup | null) => void;
  setLastSignedInEmail: (email: string | null) => void;
  setAuthenticatedUser: (user: AuthenticatedUser | null) => void;
  setStudentToken: (token: string | null) => void;
  setAdminToken: (token: string | null) => void;
  setActiveSessionCount: (count: number) => void;
  applyAuthSession: (session: AuthSessionResponse, rememberMe?: boolean) => void;
  signOut: () => Promise<void>;
  signOutAll: () => Promise<void>;
  defaultEmail: string;
}

const AuthContext = createHmrSafeContext<AuthContextValue | null>('AuthContext', null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredAuthState>(readStoredAuth);
  const [isRestoringSession, setIsRestoringSession] = useState<boolean>(() => {
    const initial = readStoredAuth();
    return Boolean(initial.studentToken || initial.adminToken);
  });

  const updateState = useCallback((updater: (prev: StoredAuthState) => StoredAuthState) => {
    setState((prev) => {
      const next = updater(prev);
      writeStoredAuth(next);
      return next;
    });
  }, []);

  const clearLocalSession = useCallback(() => {
    clearAllStoredAuth();
    setState((prev) => ({
      ...EMPTY_AUTH_STATE,
      lastSignedInEmail: prev.lastSignedInEmail,
    }));
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearLocalSession();
    });
    return () => registerUnauthorizedHandler(null);
  }, [clearLocalSession]);

  // Verify persisted session against backend on mount (detects logout, eviction after 10th device, or expiry)
  useEffect(() => {
    const token = state.adminToken || state.studentToken;
    if (!token) {
      setIsRestoringSession(false);
      return;
    }

    let cancelled = false;
    authApi
      .getMe(token)
      .then((me) => {
        if (cancelled) return;
        const normalizedRole = me.user.role === 'ADMIN' ? 'admin' : 'student';
        updateState((prev) => ({
          ...prev,
          authenticatedUser: {
            email: me.user.email,
            username: me.user.username,
            fullName: me.user.fullName,
            role: normalizedRole,
          },
          studentToken: normalizedRole === 'student' ? token : null,
          adminToken: normalizedRole === 'admin' ? token : null,
          sessionId: me.sessionId,
          activeSessionCount: me.activeSessionCount,
          maxSessionsPerUser: me.maxSessionsPerUser,
        }));
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          clearLocalSession();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsRestoringSession(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // Verify only on initial boot token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyAuthSession = useCallback(
    (session: AuthSessionResponse, rememberMe = true) => {
      const normalizedRole = session.user.role === 'ADMIN' ? 'admin' : 'student';
      const user: AuthenticatedUser = {
        email: session.user.email,
        username: session.user.username,
        fullName: session.user.fullName,
        role: normalizedRole,
      };
      const next: StoredAuthState = {
        pendingSignup: null,
        lastSignedInEmail: session.user.email,
        authenticatedUser: user,
        studentToken: normalizedRole === 'student' ? session.token : null,
        adminToken: normalizedRole === 'admin' ? session.token : null,
        sessionId: session.sessionId,
        activeSessionCount: session.activeSessionCount,
        maxSessionsPerUser: session.maxSessionsPerUser,
        rememberMe,
      };
      setState(next);
      writeStoredAuth(next);
      setIsRestoringSession(false);
    },
    []
  );

  const signOut = useCallback(async () => {
    const token = state.adminToken || state.studentToken;
    clearLocalSession();
    try {
      await authApi.logout(token);
    } catch {
      // Clear local session regardless of network outcome
    }
  }, [state.adminToken, state.studentToken, clearLocalSession]);

  const signOutAll = useCallback(async () => {
    const token = state.adminToken || state.studentToken;
    clearLocalSession();
    if (token) {
      try {
        await authApi.logoutAll(token);
      } catch {
        // Ignore cleanup failures after clearing local state
      }
    }
  }, [state.adminToken, state.studentToken, clearLocalSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      pendingSignup: state.pendingSignup,
      lastSignedInEmail: state.lastSignedInEmail,
      authenticatedUser: state.authenticatedUser,
      studentToken: state.studentToken,
      adminToken: state.adminToken,
      sessionId: state.sessionId,
      activeSessionCount: state.activeSessionCount,
      maxSessionsPerUser: state.maxSessionsPerUser,
      isRestoringSession,
      setPendingSignup: (pendingSignup) =>
        updateState((prev) => ({ ...prev, pendingSignup })),
      setLastSignedInEmail: (lastSignedInEmail) =>
        updateState((prev) => ({ ...prev, lastSignedInEmail })),
      setAuthenticatedUser: (authenticatedUser) =>
        updateState((prev) => ({ ...prev, authenticatedUser })),
      setStudentToken: (studentToken) =>
        updateState((prev) => ({ ...prev, studentToken })),
      setAdminToken: (adminToken) =>
        updateState((prev) => ({ ...prev, adminToken })),
      setActiveSessionCount: (activeSessionCount) =>
        updateState((prev) => ({ ...prev, activeSessionCount })),
      applyAuthSession,
      signOut,
      signOutAll,
      defaultEmail: state.lastSignedInEmail ?? '',
    }),
    [state, isRestoringSession, updateState, applyAuthSession, signOut, signOutAll]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
