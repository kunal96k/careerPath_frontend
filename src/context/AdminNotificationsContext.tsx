import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createHmrSafeContext } from '../utils/hmrContext';
import type { AdminNotificationRecord } from '../data/adminNotificationsMockData';
import {
  dismissAdminNotification,
  markAllNotificationsRead,
  markNotificationRead,
  markNotificationUnread,
} from '../utils/adminNotificationsHelpers';
import {
  adminNotificationsApi,
  type AdminAlertSettingsDto,
} from '../utils/notificationsApi';
import { runWithAdminToken } from '../utils/studentApi';
import { useAuth } from './AuthContext';

interface AdminNotificationsContextValue {
  notifications: AdminNotificationRecord[];
  alertSettings: AdminAlertSettingsDto;
  unreadInboxCount: number;
  isLoading: boolean;
  refreshNotifications: () => Promise<void>;
  updateAlertSettings: (next: AdminAlertSettingsDto) => Promise<void>;
  getNotificationById: (id: string) => AdminNotificationRecord | undefined;
  markAdminInboxRead: (id: string) => void;
  markAdminInboxUnread: (id: string) => void;
  toggleAdminInboxRead: (id: string) => void;
  markAllAdminInboxRead: () => void;
  dismissNotification: (id: string) => void;
}

const AdminNotificationsContext = createHmrSafeContext<AdminNotificationsContextValue | undefined>(
  'AdminNotificationsContext',
  undefined
);

const DEFAULT_ALERT_SETTINGS: AdminAlertSettingsDto = {
  newDeviceLoginAlert: true,
  newStudentApplicationAlert: true,
  newStudentRegistrationAlert: true,
};

export function AdminNotificationsProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const [notifications, setNotifications] = useState<AdminNotificationRecord[]>([]);
  const [alertSettings, setAlertSettings] =
    useState<AdminAlertSettingsDto>(DEFAULT_ALERT_SETTINGS);
  const [isLoading, setIsLoading] = useState(false);
  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;

  const ensureAdminToken = useCallback(async (): Promise<string> => {
    return runWithAdminToken(
      { authenticatedUser, currentToken: adminTokenRef.current, setAdminToken },
      async (token) => token
    );
  }, [authenticatedUser, setAdminToken]);

  const refreshNotifications = useCallback(async () => {
    if (authenticatedUser?.role !== 'admin' && !adminTokenRef.current) {
      setNotifications([]);
      return;
    }
    setIsLoading(true);
    try {
      const { items, settings } = await runWithAdminToken(
        { authenticatedUser, currentToken: adminTokenRef.current, setAdminToken },
        async (token) => {
          const [list, alertCfg] = await Promise.all([
            adminNotificationsApi.list(token),
            adminNotificationsApi.getAlertSettings(token).catch(() => DEFAULT_ALERT_SETTINGS),
          ]);
          return { items: list, settings: alertCfg };
        }
      );
      setNotifications(items);
      setAlertSettings(settings);
    } catch {
      // Leave current state intact on transient network failure
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser, setAdminToken]);

  useEffect(() => {
    if (isRestoringSession) return;
    void refreshNotifications();
  }, [isRestoringSession, refreshNotifications]);

  const unreadInboxCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const getNotificationById = useCallback(
    (id: string) => notifications.find((item) => item.id === id),
    [notifications]
  );

  const markAdminInboxRead = useCallback(
    (id: string) => {
      setNotifications((prev) => markNotificationRead(prev, id));
      void ensureAdminToken()
        .then((token) => adminNotificationsApi.markRead(token, id))
        .catch(() => {});
    },
    [ensureAdminToken]
  );

  const markAdminInboxUnread = useCallback(
    (id: string) => {
      setNotifications((prev) => markNotificationUnread(prev, id));
      void ensureAdminToken()
        .then((token) => adminNotificationsApi.markUnread(token, id))
        .catch(() => {});
    },
    [ensureAdminToken]
  );

  const toggleAdminInboxRead = useCallback(
    (id: string) => {
      const target = notifications.find((item) => item.id === id);
      if (!target) return;
      if (target.read) {
        markAdminInboxUnread(id);
      } else {
        markAdminInboxRead(id);
      }
    },
    [notifications, markAdminInboxRead, markAdminInboxUnread]
  );

  const markAllAdminInboxRead = useCallback(() => {
    setNotifications((prev) => markAllNotificationsRead(prev));
    void ensureAdminToken()
      .then((token) => adminNotificationsApi.markAllRead(token))
      .catch(() => {});
  }, [ensureAdminToken]);

  const dismissNotification = useCallback(
    (id: string) => {
      setNotifications((prev) => dismissAdminNotification(prev, id));
      void ensureAdminToken()
        .then((token) => adminNotificationsApi.dismiss(token, id))
        .catch(() => {});
    },
    [ensureAdminToken]
  );

  const updateAlertSettings = useCallback(
    async (next: AdminAlertSettingsDto) => {
      setAlertSettings(next);
      try {
        const token = await ensureAdminToken();
        const saved = await adminNotificationsApi.updateAlertSettings(token, next);
        setAlertSettings(saved);
      } catch {
        // Keep optimistic toggle visible; next refresh reconciles with backend
      }
    },
    [ensureAdminToken]
  );

  const value = useMemo<AdminNotificationsContextValue>(
    () => ({
      notifications,
      alertSettings,
      unreadInboxCount,
      isLoading,
      refreshNotifications,
      updateAlertSettings,
      getNotificationById,
      markAdminInboxRead,
      markAdminInboxUnread,
      toggleAdminInboxRead,
      markAllAdminInboxRead,
      dismissNotification,
    }),
    [
      notifications,
      alertSettings,
      unreadInboxCount,
      isLoading,
      refreshNotifications,
      updateAlertSettings,
      getNotificationById,
      markAdminInboxRead,
      markAdminInboxUnread,
      toggleAdminInboxRead,
      markAllAdminInboxRead,
      dismissNotification,
    ]
  );

  return (
    <AdminNotificationsContext.Provider value={value}>
      {children}
    </AdminNotificationsContext.Provider>
  );
}

export function useAdminNotifications() {
  const ctx = useContext(AdminNotificationsContext);
  if (!ctx) {
    throw new Error('useAdminNotifications must be used within AdminNotificationsProvider');
  }
  return ctx;
}
