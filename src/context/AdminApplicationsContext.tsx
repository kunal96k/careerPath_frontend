import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createHmrSafeContext } from '../utils/hmrContext';
import type {
  AdminApplicationStatus,
  AdminManagedApplication,
  OfferResponseStatus,
  RejectionCategory,
} from '../data/adminApplicationsMockData';
import {
  adminApplicationsApi,
  type ScheduleInterviewRoundPayload,
  type UpdateInterviewRoundActionPayload,
} from '../utils/adminApplicationsApi';
import { canTransitionApplicationStatus } from '../utils/adminApplicationsHelpers';
import { sanitizePlainText } from '../utils/inputSecurity';
import { runWithAdminToken } from '../utils/studentApi';
import { useAuth } from './AuthContext';

export interface StatusUpdateOptions {
  reason?: string;
  internalRemark?: string;
  rejectionCategory?: RejectionCategory;
  authorizedOverride?: boolean;
  companyName?: string;
  jobTitle?: string;
  studentName?: string;
}

export interface IssueOfferPayload {
  offeredDesignation: string;
  offeredCtc: string;
  offerIssueDate: string;
  offerResponseDeadline: string;
  offerLetterFileName?: string;
  offerNotes?: string;
  companyName?: string;
  jobTitle?: string;
  studentName?: string;
}

interface AdminApplicationsContextValue {
  applications: AdminManagedApplication[];
  isLoading: boolean;
  error: string | null;
  refreshApplications: () => Promise<void>;
  getApplicationById: (id: string) => AdminManagedApplication | undefined;
  updateApplicationStatus: (
    applicationId: string,
    nextStatus: AdminApplicationStatus,
    options?: StatusUpdateOptions
  ) => Promise<{ ok: boolean; error?: string }>;
  issueOffer: (
    applicationId: string,
    payload: IssueOfferPayload
  ) => Promise<{ ok: boolean; error?: string }>;
  updateOfferResponse: (
    applicationId: string,
    responseStatus: OfferResponseStatus,
    note?: string
  ) => Promise<void>;
  uploadOfferLetter: (applicationId: string, fileName: string) => Promise<void>;
  uploadOfferLetterFile: (applicationId: string, file: File) => Promise<void>;
  downloadOfferLetterFile: (applicationId: string, fileName: string) => Promise<void>;
  addInternalNote: (applicationId: string, text: string) => Promise<void>;
  markReviewSubStatus: (
    applicationId: string,
    subStatus: 'Pending Review' | 'Reviewed'
  ) => Promise<void>;
  scheduleInterviewRound: (
    applicationId: string,
    payload: ScheduleInterviewRoundPayload
  ) => Promise<{ ok: boolean; error?: string }>;
  updateInterviewRound: (
    applicationId: string,
    roundId: string,
    payload: UpdateInterviewRoundActionPayload
  ) => Promise<{ ok: boolean; error?: string }>;
}

const AdminApplicationsContext = createHmrSafeContext<AdminApplicationsContextValue | undefined>(
  'AdminApplicationsContext',
  undefined
);

export function AdminApplicationsProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const [applications, setApplications] = useState<AdminManagedApplication[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;

  const ensureAdminToken = useCallback(async (): Promise<string> => {
    return runWithAdminToken(
      {
        authenticatedUser,
        currentToken: adminTokenRef.current,
        setAdminToken,
      },
      async (token) => token
    );
  }, [authenticatedUser, setAdminToken]);

  const upsertApplication = useCallback((updated: AdminManagedApplication) => {
    setApplications((prev) => {
      const exists = prev.some((a) => a.id === updated.id);
      if (exists) {
        return prev.map((a) => (a.id === updated.id ? updated : a));
      }
      return [updated, ...prev];
    });
  }, []);

  const refreshApplications = useCallback(async () => {
    if (authenticatedUser?.role !== 'admin' && !adminTokenRef.current) {
      setApplications([]);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const items = await runWithAdminToken(
        {
          authenticatedUser,
          currentToken: adminTokenRef.current,
          setAdminToken,
        },
        async (token) => adminApplicationsApi.listApplications(token)
      );
      setApplications(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load student applications from server.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser, setAdminToken]);

  useEffect(() => {
    if (isRestoringSession) return;
    void refreshApplications();
  }, [isRestoringSession, refreshApplications]);

  const getApplicationById = useCallback(
    (id: string) => applications.find((a) => a.id === id),
    [applications]
  );

  const updateApplicationStatus = useCallback(
    async (
      applicationId: string,
      nextStatus: AdminApplicationStatus,
      options?: StatusUpdateOptions
    ): Promise<{ ok: boolean; error?: string }> => {
      const existing = applications.find((a) => a.id === applicationId);
      if (!existing) return { ok: false, error: 'Application record not found.' };

      if (
        !canTransitionApplicationStatus(existing.status, nextStatus, {
          authorizedOverride: options?.authorizedOverride,
        })
      ) {
        return {
          ok: false,
          error: `Cannot transition directly from "${existing.status}" to "${nextStatus}". Follow the standard lifecycle stages.`,
        };
      }

      try {
        const token = await ensureAdminToken();
        const updated = await adminApplicationsApi.updateStatus(token, applicationId, {
          nextStatus,
          reason: options?.reason
            ? sanitizePlainText(options.reason, { multiline: true })
            : undefined,
          internalRemark: options?.internalRemark
            ? sanitizePlainText(options.internalRemark, { multiline: true })
            : undefined,
          rejectionCategory: options?.rejectionCategory,
          authorizedOverride: options?.authorizedOverride,
        });
        upsertApplication(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to update application status.',
        };
      }
    },
    [applications, ensureAdminToken, upsertApplication]
  );

  const issueOffer = useCallback(
    async (
      applicationId: string,
      payload: IssueOfferPayload
    ): Promise<{ ok: boolean; error?: string }> => {
      const existing = applications.find((a) => a.id === applicationId);
      if (!existing) return { ok: false, error: 'Application record not found.' };
      if (!canTransitionApplicationStatus(existing.status, 'Offered')) {
        return {
          ok: false,
          error: `Only Selected applications can be marked as Offered (current status: ${existing.status}).`,
        };
      }

      try {
        const token = await ensureAdminToken();
        const updated = await adminApplicationsApi.issueOffer(token, applicationId, {
          offeredDesignation: sanitizePlainText(payload.offeredDesignation),
          offeredCtc: sanitizePlainText(payload.offeredCtc),
          offerIssueDate: payload.offerIssueDate,
          offerResponseDeadline: payload.offerResponseDeadline,
          offerLetterFileName: payload.offerLetterFileName?.trim() || undefined,
          offerNotes: payload.offerNotes
            ? sanitizePlainText(payload.offerNotes, { multiline: true })
            : undefined,
        });
        upsertApplication(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to issue offer.',
        };
      }
    },
    [applications, ensureAdminToken, upsertApplication]
  );

  const updateOfferResponse = useCallback(
    async (applicationId: string, responseStatus: OfferResponseStatus, note?: string) => {
      const token = await ensureAdminToken();
      const updated = await adminApplicationsApi.updateOfferResponse(
        token,
        applicationId,
        responseStatus,
        note ? sanitizePlainText(note, { multiline: true }) : undefined
      );
      upsertApplication(updated);
    },
    [ensureAdminToken, upsertApplication]
  );

  const uploadOfferLetter = useCallback(
    async (applicationId: string, fileName: string) => {
      const cleanFile = sanitizePlainText(fileName);
      if (!cleanFile) return;
      const token = await ensureAdminToken();
      const updated = await adminApplicationsApi.uploadOfferLetter(token, applicationId, cleanFile);
      upsertApplication(updated);
    },
    [ensureAdminToken, upsertApplication]
  );

  const uploadOfferLetterFile = useCallback(
    async (applicationId: string, file: File) => {
      const token = await ensureAdminToken();
      const updated = await adminApplicationsApi.uploadOfferLetterFile(token, applicationId, file);
      upsertApplication(updated);
    },
    [ensureAdminToken, upsertApplication]
  );

  const downloadOfferLetterFile = useCallback(
    async (applicationId: string, fileName: string) => {
      const token = await ensureAdminToken();
      await adminApplicationsApi.downloadOfferLetterFile(token, applicationId, fileName);
    },
    [ensureAdminToken]
  );

  const addInternalNote = useCallback(
    async (applicationId: string, text: string) => {
      const clean = sanitizePlainText(text, { multiline: true });
      if (!clean) return;
      const token = await ensureAdminToken();
      const updated = await adminApplicationsApi.addInternalNote(token, applicationId, clean);
      upsertApplication(updated);
    },
    [ensureAdminToken, upsertApplication]
  );

  const markReviewSubStatus = useCallback(
    async (applicationId: string, subStatus: 'Pending Review' | 'Reviewed') => {
      const token = await ensureAdminToken();
      const updated = await adminApplicationsApi.updateReviewSubStatus(
        token,
        applicationId,
        subStatus
      );
      upsertApplication(updated);
    },
    [ensureAdminToken, upsertApplication]
  );

  const scheduleInterviewRound = useCallback(
    async (
      applicationId: string,
      payload: ScheduleInterviewRoundPayload
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminApplicationsApi.scheduleInterviewRound(
          token,
          applicationId,
          payload
        );
        upsertApplication(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to schedule interview round.',
        };
      }
    },
    [ensureAdminToken, upsertApplication]
  );

  const updateInterviewRound = useCallback(
    async (
      applicationId: string,
      roundId: string,
      payload: UpdateInterviewRoundActionPayload
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminApplicationsApi.updateInterviewRound(
          token,
          applicationId,
          roundId,
          payload
        );
        upsertApplication(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to update interview round.',
        };
      }
    },
    [ensureAdminToken, upsertApplication]
  );

  return (
    <AdminApplicationsContext.Provider
      value={{
        applications,
        isLoading,
        error,
        refreshApplications,
        getApplicationById,
        updateApplicationStatus,
        issueOffer,
        updateOfferResponse,
        uploadOfferLetter,
        uploadOfferLetterFile,
        downloadOfferLetterFile,
        addInternalNote,
        markReviewSubStatus,
        scheduleInterviewRound,
        updateInterviewRound,
      }}
    >
      {children}
    </AdminApplicationsContext.Provider>
  );
}

export function useAdminApplications() {
  const ctx = useContext(AdminApplicationsContext);
  if (!ctx) {
    throw new Error('useAdminApplications must be used within AdminApplicationsProvider');
  }
  return ctx;
}
