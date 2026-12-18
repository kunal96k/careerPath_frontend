import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../hooks/useNotification';
import { InterviewDetailsModal } from '../components/applications/InterviewDetailsModal';
import { StudentLayout } from '../components/layout/StudentLayout';
import { StudentPlacementDetailsModal } from '../components/modals/StudentPlacementDetailsModal';
import { DismissNotificationModal } from '../components/notifications/DismissNotificationModal';
import { NotificationDetailsModal } from '../components/notifications/NotificationDetailsModal';
import {
  NotificationEmptyState,
  type NotificationEmptyMode,
} from '../components/notifications/NotificationEmptyState';
import { NotificationFilters } from '../components/notifications/NotificationFilters';
import { NotificationHeader } from '../components/notifications/NotificationHeader';
import { NotificationList } from '../components/notifications/NotificationList';
import { NotificationSettingsModal } from '../components/notifications/NotificationSettingsModal';
import { NotificationStats } from '../components/notifications/NotificationStats';
import { useNotifications } from '../context/NotificationContext';
import { usePortal } from '../context/PortalContext';
import type { StudentApplication } from '../data/applicationsMockData';
import type {
  NotificationActionType,
  NotificationFilterTab,
  NotificationSettingsState,
  NotificationSortOption,
  StudentNotification,
} from '../data/notificationsMockData';
import {
  INITIAL_NOTIFICATION_DATE_RANGE,
  countActiveNotificationFilters,
  filterAndSortNotifications,
  type NotificationDateRange,
} from '../utils/notificationsFilter';

export function Notifications() {
  const navigate = useNavigate();
  const notify = useNotification();
  const { applications, placements } = usePortal();
  const {
    notifications,
    stats,
    settings,
    markAsRead,
    toggleRead,
    markAllRead,
    dismissNotification,
    updateSettings,
  } = useNotifications();

  const [activeTab, setActiveTab] = useState<NotificationFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<NotificationSortOption>('newest');
  const [dateRange, setDateRange] = useState<NotificationDateRange>(
    INITIAL_NOTIFICATION_DATE_RANGE
  );

  const [selectedNotificationId, setSelectedNotificationId] = useState<string | null>(null);
  const [dismissTarget, setDismissTarget] = useState<StudentNotification | null>(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [interviewModalApp, setInterviewModalApp] = useState<StudentApplication | null>(null);
  const [placementModalOpen, setPlacementModalOpen] = useState(false);

  const selectedNotification = useMemo(
    () => notifications.find((item) => item.id === selectedNotificationId) ?? null,
    [notifications, selectedNotificationId]
  );

  const filteredNotifications = useMemo(
    () => filterAndSortNotifications(notifications, searchQuery, activeTab, dateRange, sortBy),
    [notifications, searchQuery, activeTab, dateRange, sortBy]
  );

  const activeFilterCount = useMemo(
    () => countActiveNotificationFilters(searchQuery, activeTab, dateRange),
    [searchQuery, activeTab, dateRange]
  );

  const hasHeaderFilters = Boolean(searchQuery.trim()) || dateRange.preset !== 'all' || activeTab !== 'all';

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveTab('all');
    setDateRange(INITIAL_NOTIFICATION_DATE_RANGE);
    setSortBy('newest');
  };

  const handleOpenDetails = (notification: StudentNotification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    setSelectedNotificationId(notification.id);
  };

  const handleTriggerAction = (
    notification: StudentNotification,
    actionType: NotificationActionType
  ) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }

    switch (actionType) {
      case 'view-job':
        navigate('/jobs');
        break;
      case 'view-application':
      case 'view-timeline':
        navigate('/applications');
        break;
      case 'view-interview': {
        const matchedApp = notification.applicationId
          ? applications.find((app) => app.id === notification.applicationId && app.interview)
          : undefined;
        if (matchedApp) {
          setInterviewModalApp(matchedApp);
        } else {
          navigate('/applications');
        }
        break;
      }
      case 'view-placement':
        setPlacementModalOpen(true);
        break;
      case 'view-announcement':
        setSelectedNotificationId(notification.id);
        break;
    }
  };

  const handleMarkAllRead = () => {
    markAllRead();
    notify.success({
      title: 'All Caught Up',
      message: 'All notifications have been marked as read.',
    });
  };

  const handleConfirmDismiss = (id: string) => {
    dismissNotification(id);
    setDismissTarget(null);
    if (selectedNotificationId === id) {
      setSelectedNotificationId(null);
    }
    notify.info({
      title: 'Notification Dismissed',
      message: 'Notification removed from your activity feed.',
    });
  };

  const handleSaveSettings = (next: NotificationSettingsState) => {
    updateSettings(next);
    notify.success({
      title: 'Preferences Saved',
      message: 'Your notification preferences have been updated.',
    });
  };

  const emptyMode: NotificationEmptyMode = useMemo(() => {
    if (notifications.length === 0) return 'no-notifications';
    if (searchQuery.trim() || dateRange.preset !== 'all') return 'no-search';
    if (activeTab === 'unread') return 'no-unread';
    return 'empty-category';
  }, [notifications.length, searchQuery, dateRange.preset, activeTab]);

  return (
    <StudentLayout pageTitle="Notifications" breadcrumbLabel="Activity Center">
      <div className="space-y-5 sm:space-y-6">
        <NotificationHeader
          totalCount={stats.total}
          unreadCount={stats.unread}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchClear={() => setSearchQuery('')}
          sortBy={sortBy}
          onSortChange={setSortBy}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          hasActiveFilters={hasHeaderFilters}
          onClearFilters={handleClearFilters}
          onMarkAllRead={handleMarkAllRead}
          onOpenSettings={() => setSettingsModalOpen(true)}
        />

        <NotificationStats stats={stats} />

        <div className="space-y-3">
          <NotificationFilters
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            stats={stats}
          />

          {/* Result Count Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-xs text-slate-500">
            <p className="font-mono tabular-nums">
              Showing <span className="font-semibold text-slate-800">{filteredNotifications.length}</span>{' '}
              of <span className="font-semibold text-slate-800">{stats.total}</span> notifications
              {activeFilterCount > 0 && ` · ${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`}
            </p>
          </div>
        </div>

        {filteredNotifications.length > 0 ? (
          <NotificationList
            notifications={filteredNotifications}
            onOpenDetails={handleOpenDetails}
            onTriggerAction={handleTriggerAction}
            onToggleRead={toggleRead}
            onRequestDismiss={(item) => setDismissTarget(item)}
          />
        ) : (
          <NotificationEmptyState
            mode={emptyMode}
            searchQuery={searchQuery.trim() || undefined}
            onReset={handleClearFilters}
          />
        )}
      </div>

      {/* Modals */}
      <NotificationDetailsModal
        notification={selectedNotification}
        onClose={() => setSelectedNotificationId(null)}
        onTriggerAction={handleTriggerAction}
        onToggleRead={toggleRead}
        onRequestDismiss={(item) => setDismissTarget(item)}
      />

      <NotificationSettingsModal
        isOpen={settingsModalOpen}
        settings={settings}
        onSave={handleSaveSettings}
        onClose={() => setSettingsModalOpen(false)}
      />

      <DismissNotificationModal
        notification={dismissTarget}
        onCancel={() => setDismissTarget(null)}
        onConfirm={handleConfirmDismiss}
      />

      <InterviewDetailsModal
        application={interviewModalApp}
        onClose={() => setInterviewModalApp(null)}
      />

      <StudentPlacementDetailsModal
        isOpen={placementModalOpen}
        placements={placements}
        onClose={() => setPlacementModalOpen(false)}
      />
    </StudentLayout>
  );
}
