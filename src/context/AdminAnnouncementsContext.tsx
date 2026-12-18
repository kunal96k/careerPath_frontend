import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createHmrSafeContext } from '../utils/hmrContext';
import type {
  AdminAnnouncementRecord,
  AnnouncementAttachment,
  AnnouncementCategory,
  AnnouncementStatus,
  AudienceType,
} from '../data/adminAnnouncementsMockData';
import { adminAnnouncementsApi } from '../utils/adminAnnouncementsApi';
import { runWithAdminToken } from '../utils/studentApi';
import { useAuth } from './AuthContext';

export interface SaveAnnouncementPayload {
  title: string;
  category: AnnouncementCategory;
  shortDescription: string;
  content: string;
  featuredImageUrl?: string;
  attachments: AnnouncementAttachment[];
  audienceType: AudienceType;
  targetCourses: string[];
  targetBatches: string[];
  targetStudentIds: string[];
  status: AnnouncementStatus;
  publishMode: 'immediate' | 'scheduled';
  publishDateTime: string;
  expiryDateTime?: string;
  isPinned: boolean;
  commentsEnabled: boolean;
  sendInAppNotification: boolean;
  sendEmailNotification: boolean;
  notifyTargetAudience: boolean;
  resendNotificationOnEdit?: boolean;
}

interface AdminAnnouncementsContextValue {
  announcements: AdminAnnouncementRecord[];
  isLoading: boolean;
  error: string | null;
  refreshAnnouncements: () => Promise<void>;
  getAnnouncementById: (id: string) => AdminAnnouncementRecord | undefined;
  addAnnouncement: (
    payload: SaveAnnouncementPayload
  ) => Promise<{ ok: boolean; record?: AdminAnnouncementRecord; error?: string }>;
  updateAnnouncement: (
    id: string,
    payload: SaveAnnouncementPayload
  ) => Promise<{ ok: boolean; record?: AdminAnnouncementRecord; error?: string }>;
  publishAnnouncement: (id: string, notify?: boolean) => Promise<{ ok: boolean; error?: string }>;
  scheduleAnnouncement: (
    id: string,
    publishDateTime: string,
    expiryDateTime?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  unpublishAnnouncement: (id: string) => Promise<{ ok: boolean; error?: string }>;
  duplicateAnnouncement: (
    id: string
  ) => Promise<{ ok: boolean; record?: AdminAnnouncementRecord; error?: string }>;
  archiveAnnouncement: (id: string) => Promise<{ ok: boolean; error?: string }>;
  deleteAnnouncement: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

const AdminAnnouncementsContext = createHmrSafeContext<AdminAnnouncementsContextValue | undefined>(
  'AdminAnnouncementsContext',
  undefined
);

export function AdminAnnouncementsProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const [announcements, setAnnouncements] = useState<AdminAnnouncementRecord[]>([]);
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

  const upsertAnnouncement = useCallback((record: AdminAnnouncementRecord) => {
    setAnnouncements((prev) => {
      const exists = prev.some((item) => item.id === record.id);
      if (exists) {
        return prev.map((item) => (item.id === record.id ? record : item));
      }
      return [record, ...prev];
    });
  }, []);

  const refreshAnnouncements = useCallback(async () => {
    if (authenticatedUser?.role !== 'admin' && !adminTokenRef.current) {
      setAnnouncements([]);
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
        async (token) => adminAnnouncementsApi.listAnnouncements(token)
      );
      setAnnouncements(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load announcements from server.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser, setAdminToken]);

  useEffect(() => {
    if (isRestoringSession) return;
    void refreshAnnouncements();
  }, [isRestoringSession, refreshAnnouncements]);

  const getAnnouncementById = useCallback(
    (id: string) => announcements.find((a) => a.id === id),
    [announcements]
  );

  const addAnnouncement = useCallback(
    async (
      payload: SaveAnnouncementPayload
    ): Promise<{ ok: boolean; record?: AdminAnnouncementRecord; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const created = await adminAnnouncementsApi.createAnnouncement(token, payload);
        upsertAnnouncement(created);
        return { ok: true, record: created };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to create announcement.',
        };
      }
    },
    [ensureAdminToken, upsertAnnouncement]
  );

  const updateAnnouncement = useCallback(
    async (
      id: string,
      payload: SaveAnnouncementPayload
    ): Promise<{ ok: boolean; record?: AdminAnnouncementRecord; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminAnnouncementsApi.updateAnnouncement(token, id, payload);
        upsertAnnouncement(updated);
        return { ok: true, record: updated };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to update announcement.',
        };
      }
    },
    [ensureAdminToken, upsertAnnouncement]
  );

  const publishAnnouncement = useCallback(
    async (id: string, notify = true): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminAnnouncementsApi.publishAnnouncement(token, id, notify);
        upsertAnnouncement(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to publish announcement.',
        };
      }
    },
    [ensureAdminToken, upsertAnnouncement]
  );

  const scheduleAnnouncement = useCallback(
    async (
      id: string,
      publishDateTime: string,
      expiryDateTime?: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminAnnouncementsApi.scheduleAnnouncement(
          token,
          id,
          publishDateTime,
          expiryDateTime
        );
        upsertAnnouncement(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to schedule announcement.',
        };
      }
    },
    [ensureAdminToken, upsertAnnouncement]
  );

  const unpublishAnnouncement = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminAnnouncementsApi.unpublishAnnouncement(token, id);
        upsertAnnouncement(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to unpublish announcement.',
        };
      }
    },
    [ensureAdminToken, upsertAnnouncement]
  );

  const duplicateAnnouncement = useCallback(
    async (
      id: string
    ): Promise<{ ok: boolean; record?: AdminAnnouncementRecord; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const copy = await adminAnnouncementsApi.duplicateAnnouncement(token, id);
        upsertAnnouncement(copy);
        return { ok: true, record: copy };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to duplicate announcement.',
        };
      }
    },
    [ensureAdminToken, upsertAnnouncement]
  );

  const archiveAnnouncement = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminAnnouncementsApi.archiveAnnouncement(token, id);
        upsertAnnouncement(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to archive announcement.',
        };
      }
    },
    [ensureAdminToken, upsertAnnouncement]
  );

  const deleteAnnouncement = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        await adminAnnouncementsApi.deleteAnnouncement(token, id);
        setAnnouncements((prev) => prev.filter((item) => item.id !== id));
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to delete announcement.',
        };
      }
    },
    [ensureAdminToken]
  );

  return (
    <AdminAnnouncementsContext.Provider
      value={{
        announcements,
        isLoading,
        error,
        refreshAnnouncements,
        getAnnouncementById,
        addAnnouncement,
        updateAnnouncement,
        publishAnnouncement,
        scheduleAnnouncement,
        unpublishAnnouncement,
        duplicateAnnouncement,
        archiveAnnouncement,
        deleteAnnouncement,
      }}
    >
      {children}
    </AdminAnnouncementsContext.Provider>
  );
}

export function useAdminAnnouncements() {
  const ctx = useContext(AdminAnnouncementsContext);
  if (!ctx) {
    throw new Error('useAdminAnnouncements must be used within AdminAnnouncementsProvider');
  }
  return ctx;
}
