import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createHmrSafeContext } from '../utils/hmrContext';
import type {
  AdminInterviewRecord,
  InterviewMode,
  InterviewPanelMember,
  InterviewResult,
  InterviewRound,
  InterviewType,
} from '../data/adminInterviewsMockData';
import { adminInterviewsApi } from '../utils/adminInterviewsApi';
import { runWithAdminToken } from '../utils/studentApi';
import { useAdminApplications } from './AdminApplicationsContext';
import { useAuth } from './AuthContext';

export interface ScheduleInterviewPayload {
  applicationId: string;
  studentRecordId: string;
  jobId: string;
  companyId: string;
  title: string;
  round: InterviewRound;
  interviewType: InterviewType;
  mode: InterviewMode;
  date: string;
  startTime: string;
  endTime: string;
  timeZone: string;
  meetingPlatform?: string;
  meetingUrl?: string;
  meetingInstructions?: string;
  venue?: string;
  address?: string;
  reportingInstructions?: string;
  phoneContactDetails?: string;
  callingInstructions?: string;
  panelName: string;
  panelMembers: InterviewPanelMember[];
  instructionsForStudent: string;
  documentsToBring: string;
  preparationGuidelines: string;
  internalAdminNotes: string;
  notifyStudent: boolean;
  notifyPanel: boolean;
  sendEmail: boolean;
  sendInApp: boolean;
  isDraft?: boolean;
  autoCompletePriorRound?: boolean;
  allowConflictOverride?: boolean;
  companyName?: string;
  jobTitle?: string;
}

export interface RescheduleInterviewPayload {
  date: string;
  startTime: string;
  endTime: string;
  mode?: InterviewMode;
  meetingPlatform?: string;
  meetingUrl?: string;
  venue?: string;
  address?: string;
  phoneContactDetails?: string;
  reason: string;
  allowConflictOverride?: boolean;
  companyName?: string;
  jobTitle?: string;
}

export interface SubmitFeedbackPayload {
  technicalKnowledge: number;
  communicationSkills: number;
  problemSolvingSkills: number;
  subjectKnowledge: number;
  confidence: number;
  overallPerformance: number;
  interviewerComments: string;
  strengths: string;
  areasForImprovement: string;
  internalFeedbackOnly: boolean;
  approvedForStudentView: boolean;
  result: InterviewResult;
  resultRemark?: string;
}

interface AdminInterviewsContextValue {
  interviews: AdminInterviewRecord[];
  isLoading: boolean;
  error: string | null;
  refreshInterviews: () => Promise<void>;
  getInterviewById: (id: string) => AdminInterviewRecord | undefined;
  scheduleInterview: (
    payload: ScheduleInterviewPayload
  ) => Promise<{ ok: boolean; record?: AdminInterviewRecord; error?: string }>;
  updateInterview: (
    id: string,
    payload: ScheduleInterviewPayload
  ) => Promise<{ ok: boolean; record?: AdminInterviewRecord; error?: string }>;
  rescheduleInterview: (
    id: string,
    payload: RescheduleInterviewPayload
  ) => Promise<{ ok: boolean; error?: string }>;
  cancelInterview: (
    id: string,
    reason: string,
    meta?: { companyName?: string; jobTitle?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  markInterviewCompleted: (id: string) => Promise<{ ok: boolean; error?: string }>;
  confirmInterviewAttendance: (id: string) => Promise<{ ok: boolean; error?: string }>;
  submitInterviewFeedback: (
    id: string,
    payload: SubmitFeedbackPayload
  ) => Promise<{ ok: boolean; error?: string }>;
  updateInterviewResult: (
    id: string,
    result: InterviewResult,
    remark?: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

const AdminInterviewsContext = createHmrSafeContext<AdminInterviewsContextValue | undefined>(
  'AdminInterviewsContext',
  undefined
);

export function AdminInterviewsProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const { applications, refreshApplications } = useAdminApplications();
  const [interviews, setInterviews] = useState<AdminInterviewRecord[]>([]);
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

  const upsertInterview = useCallback((record: AdminInterviewRecord) => {
    setInterviews((prev) => {
      const exists = prev.some((item) => item.id === record.id);
      if (exists) {
        return prev.map((item) => (item.id === record.id ? record : item));
      }
      return [record, ...prev];
    });
  }, []);

  const refreshInterviews = useCallback(async () => {
    if (authenticatedUser?.role !== 'admin' && !adminTokenRef.current) {
      setInterviews([]);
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
        async (token) => adminInterviewsApi.listInterviews(token)
      );
      setInterviews(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load interviews from server.');
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser, setAdminToken]);

  useEffect(() => {
    if (isRestoringSession) return;
    void refreshInterviews();
  }, [isRestoringSession, refreshInterviews, applications.length]);

  const getInterviewById = useCallback(
    (id: string) => interviews.find((item) => item.id === id),
    [interviews]
  );

  const scheduleInterview = useCallback(
    async (
      payload: ScheduleInterviewPayload
    ): Promise<{ ok: boolean; record?: AdminInterviewRecord; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const created = await adminInterviewsApi.scheduleInterview(token, payload);
        upsertInterview(created);
        await Promise.all([refreshInterviews(), refreshApplications()]);
        return { ok: true, record: created };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to schedule interview.',
        };
      }
    },
    [ensureAdminToken, upsertInterview, refreshInterviews, refreshApplications]
  );

  const updateInterview = useCallback(
    async (
      id: string,
      payload: ScheduleInterviewPayload
    ): Promise<{ ok: boolean; record?: AdminInterviewRecord; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminInterviewsApi.updateInterview(token, id, payload);
        upsertInterview(updated);
        await refreshApplications();
        return { ok: true, record: updated };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to update interview schedule.',
        };
      }
    },
    [ensureAdminToken, upsertInterview, refreshApplications]
  );

  const rescheduleInterview = useCallback(
    async (
      id: string,
      payload: RescheduleInterviewPayload
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminInterviewsApi.rescheduleInterview(token, id, payload);
        upsertInterview(updated);
        await refreshApplications();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to reschedule interview.',
        };
      }
    },
    [ensureAdminToken, upsertInterview, refreshApplications]
  );

  const cancelInterview = useCallback(
    async (
      id: string,
      reason: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminInterviewsApi.cancelInterview(token, id, reason);
        upsertInterview(updated);
        await refreshApplications();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to cancel interview.',
        };
      }
    },
    [ensureAdminToken, upsertInterview, refreshApplications]
  );

  const markInterviewCompleted = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminInterviewsApi.markCompleted(token, id);
        upsertInterview(updated);
        await refreshApplications();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to mark interview completed.',
        };
      }
    },
    [ensureAdminToken, upsertInterview, refreshApplications]
  );

  const confirmInterviewAttendance = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminInterviewsApi.confirmSlot(token, id);
        upsertInterview(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to confirm interview slot.',
        };
      }
    },
    [ensureAdminToken, upsertInterview]
  );

  const submitInterviewFeedback = useCallback(
    async (
      id: string,
      payload: SubmitFeedbackPayload
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminInterviewsApi.submitFeedback(token, id, payload);
        upsertInterview(updated);
        await refreshApplications();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to submit interview feedback.',
        };
      }
    },
    [ensureAdminToken, upsertInterview, refreshApplications]
  );

  const updateInterviewResult = useCallback(
    async (
      id: string,
      result: InterviewResult,
      remark?: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminInterviewsApi.updateResult(token, id, result, remark);
        upsertInterview(updated);
        await refreshApplications();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to update interview result.',
        };
      }
    },
    [ensureAdminToken, upsertInterview, refreshApplications]
  );

  return (
    <AdminInterviewsContext.Provider
      value={{
        interviews,
        isLoading,
        error,
        refreshInterviews,
        getInterviewById,
        scheduleInterview,
        updateInterview,
        rescheduleInterview,
        cancelInterview,
        markInterviewCompleted,
        confirmInterviewAttendance,
        submitInterviewFeedback,
        updateInterviewResult,
      }}
    >
      {children}
    </AdminInterviewsContext.Provider>
  );
}

export function useAdminInterviews() {
  const ctx = useContext(AdminInterviewsContext);
  if (!ctx) {
    throw new Error('useAdminInterviews must be used within AdminInterviewsProvider');
  }
  return ctx;
}
