import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createHmrSafeContext } from '../utils/hmrContext';
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  type NotificationSettingsState,
  type StudentNotification,
} from '../data/notificationsMockData';
import { studentNotificationsApi } from '../utils/notificationsApi';
import {
  computeNotificationStats,
  dismissNotificationById,
  markAllNotificationsRead,
  markNotificationReadState,
  type DerivedNotificationStats,
} from '../utils/notificationsFilter';
import { useAuth } from './AuthContext';

interface NotificationContextValue {
  notifications: StudentNotification[];
  stats: DerivedNotificationStats;
  settings: NotificationSettingsState;
  isLoading: boolean;
  refreshNotifications: () => Promise<void>;
  markAsRead: (id: string) => void;
  markAsUnread: (id: string) => void;
  toggleRead: (id: string) => void;
  markAllRead: () => void;
  dismissNotification: (id: string) => void;
  pushNotification: (notification: StudentNotification) => void;
  updateSettings: (next: NotificationSettingsState) => void;
}

const NotificationContext = createHmrSafeContext<NotificationContextValue | null>(
  'NotificationContext',
  null
);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, studentToken, isRestoringSession } = useAuth();
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [settings, setSettings] = useState<NotificationSettingsState>(
    DEFAULT_NOTIFICATION_SETTINGS
  );
  const [isLoading, setIsLoading] = useState(false);
  const tokenRef = useRef<string | null>(studentToken);
  tokenRef.current = studentToken;

  const refreshNotifications = useCallback(async () => {
    const token = tokenRef.current;
    if (!token || authenticatedUser?.role !== 'student') {
      setNotifications([]);
      return;
    }
    setIsLoading(true);
    try {
      const items = await studentNotificationsApi.list(token);
      setNotifications(items);
    } catch {
      // Leave current state intact on transient network failure
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser?.role]);

  useEffect(() => {
    if (isRestoringSession) return;
    void refreshNotifications();
  }, [isRestoringSession, studentToken, refreshNotifications]);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => markNotificationReadState(prev, id, true));
    const token = tokenRef.current;
    if (token) {
      void studentNotificationsApi.markRead(token, id).catch(() => {});
    }
  }, []);

  const markAsUnread = useCallback((id: string) => {
    setNotifications((prev) => markNotificationReadState(prev, id, false));
    const token = tokenRef.current;
    if (token) {
      void studentNotificationsApi.markUnread(token, id).catch(() => {});
    }
  }, []);

  const toggleRead = useCallback(
    (id: string) => {
      const target = notifications.find((item) => item.id === id);
      if (!target) return;
      if (target.read) {
        markAsUnread(id);
      } else {
        markAsRead(id);
      }
    },
    [notifications, markAsRead, markAsUnread]
  );

  const markAllRead = useCallback(() => {
    setNotifications((prev) => markAllNotificationsRead(prev));
    const token = tokenRef.current;
    if (token) {
      void studentNotificationsApi.markAllRead(token).catch(() => {});
    }
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => dismissNotificationById(prev, id));
    const token = tokenRef.current;
    if (token) {
      void studentNotificationsApi.dismiss(token, id).catch(() => {});
    }
  }, []);

  const pushNotification = useCallback((notification: StudentNotification) => {
    setNotifications((prev) => [notification, ...prev]);
  }, []);

  const updateSettings = useCallback((next: NotificationSettingsState) => {
    setSettings(next);
  }, []);

  const stats = useMemo(() => computeNotificationStats(notifications), [notifications]);

  const value = useMemo<NotificationContextValue>(
    () => ({
      notifications,
      stats,
      settings,
      isLoading,
      refreshNotifications,
      markAsRead,
      markAsUnread,
      toggleRead,
      markAllRead,
      dismissNotification,
      pushNotification,
      updateSettings,
    }),
    [
      notifications,
      stats,
      settings,
      isLoading,
      refreshNotifications,
      markAsRead,
      markAsUnread,
      toggleRead,
      markAllRead,
      dismissNotification,
      pushNotification,
      updateSettings,
    ]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return ctx;
}
