import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { usePortal } from '../../context/PortalContext';
import type { StudentApplication } from '../../data/applicationsMockData';
import type {
  NotificationActionType,
  StudentNotification,
} from '../../data/notificationsMockData';
import { InterviewDetailsModal } from '../applications/InterviewDetailsModal';
import { ActiveSessionsModal } from '../auth/ActiveSessionsModal';
import { ChangePasswordModal } from '../auth/ChangePasswordModal';
import { AppDownloadModal } from '../common/AppDownloadModal';
import { ComingSoonModal } from '../common/ComingSoonModal';
import { DismissNotificationModal } from '../notifications/DismissNotificationModal';
import { NotificationDetailsModal } from '../notifications/NotificationDetailsModal';
import { AccountSettingsModal } from '../settings/AccountSettingsModal';
import { HelpSupportModal } from '../settings/HelpSupportModal';
import { StudentPlacementDetailsModal } from '../modals/StudentPlacementDetailsModal';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileAppDrawer } from './MobileAppDrawer';
import { MobileBottomNav } from './MobileBottomNav';
import { Sidebar } from './Sidebar';

interface StudentLayoutProps {
  pageTitle?: string;
  breadcrumbLabel?: string;
  children: React.ReactNode;
}

export function StudentLayout({
  pageTitle = 'Dashboard',
  breadcrumbLabel = 'Student Portal',
  children,
}: StudentLayoutProps) {
  const navigate = useNavigate();
  const { student, fullProfile, applications, placements, preferences, updatePreferences } =
    usePortal();
  const {
    notifications,
    stats: notificationStats,
    markAsRead,
    toggleRead,
    markAllRead,
    dismissNotification,
  } = useNotifications();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileAppDrawerOpen, setMobileAppDrawerOpen] = useState(false);
  const [appDownloadModalOpen, setAppDownloadModalOpen] = useState(false);

  const [comingSoonFeature, setComingSoonFeature] = useState<string | null>(null);
  const [placementModalOpen, setPlacementModalOpen] = useState(false);
  const [selectedNotificationId, setSelectedNotificationId] = useState<string | null>(null);
  const [dismissTarget, setDismissTarget] = useState<StudentNotification | null>(null);
  const [interviewModalApp, setInterviewModalApp] = useState<StudentApplication | null>(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [sessionsModalOpen, setSessionsModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);

  const selectedNotification = useMemo(
    () => notifications.find((item) => item.id === selectedNotificationId) ?? null,
    [notifications, selectedNotificationId]
  );

  const handleSelectNotification = (notification: StudentNotification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    setSelectedNotificationId(notification.id);
  };

  const handleNotificationAction = (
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Desktop Sidebar Only (lg+) */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onComingSoon={(label) => setComingSoonFeature(label)}
        onOpenHelpSupport={() => setHelpModalOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <Header
          pageTitle={pageTitle}
          breadcrumbLabel={breadcrumbLabel}
          student={student}
          notifications={notifications}
          unreadNotificationCount={notificationStats.unread}
          onOpenAppDownload={() => setAppDownloadModalOpen(true)}
          onSelectNotification={handleSelectNotification}
          onMarkAllNotificationsRead={markAllRead}
          onViewAllNotifications={() => navigate('/notifications')}
          onOpenViewProfile={() => navigate('/profile')}
          onOpenAccountSettings={() => setSettingsModalOpen(true)}
          onOpenChangePassword={() => setChangePasswordModalOpen(true)}
          onOpenSessions={() => setSessionsModalOpen(true)}
          onOpenHelpSupport={() => setHelpModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {children}
        </main>

        <Footer
          onComingSoon={(label) => setComingSoonFeature(label)}
          onOpenHelpSupport={() => setHelpModalOpen(true)}
        />
      </div>

      {/* Mobile & Tablet Fixed Bottom Navigation Bar + Center Main App Drawer Button */}
      <MobileBottomNav
        drawerOpen={mobileAppDrawerOpen}
        unreadNotificationCount={notificationStats.unread}
        onToggleDrawer={() => setMobileAppDrawerOpen((prev) => !prev)}
      />

      {/* Mobile & Tablet Bottom Sheet App Drawer */}
      <MobileAppDrawer
        isOpen={mobileAppDrawerOpen}
        unreadNotificationCount={notificationStats.unread}
        onClose={() => setMobileAppDrawerOpen(false)}
        onOpenAppDownload={() => setAppDownloadModalOpen(true)}
        onOpenAccountSettings={() => setSettingsModalOpen(true)}
        onOpenHelpSupport={() => setHelpModalOpen(true)}
      />

      {/* Shared Portal Shell Modals */}
      <ActiveSessionsModal
        isOpen={sessionsModalOpen}
        onClose={() => setSessionsModalOpen(false)}
      />

      <ChangePasswordModal
        isOpen={changePasswordModalOpen}
        onClose={() => setChangePasswordModalOpen(false)}
      />

      <AppDownloadModal
        isOpen={appDownloadModalOpen}
        onClose={() => setAppDownloadModalOpen(false)}
      />

      <ComingSoonModal
        isOpen={Boolean(comingSoonFeature)}
        featureName={comingSoonFeature}
        onClose={() => setComingSoonFeature(null)}
      />

      <NotificationDetailsModal
        notification={selectedNotification}
        onClose={() => setSelectedNotificationId(null)}
        onTriggerAction={handleNotificationAction}
        onToggleRead={toggleRead}
        onRequestDismiss={(item) => setDismissTarget(item)}
      />

      <DismissNotificationModal
        notification={dismissTarget}
        onCancel={() => setDismissTarget(null)}
        onConfirm={(id) => {
          dismissNotification(id);
          setDismissTarget(null);
          if (selectedNotificationId === id) {
            setSelectedNotificationId(null);
          }
        }}
      />

      <InterviewDetailsModal
        application={interviewModalApp}
        onClose={() => setInterviewModalApp(null)}
      />

      <AccountSettingsModal
        isOpen={settingsModalOpen}
        profile={fullProfile}
        preferences={preferences}
        onSavePreferences={updatePreferences}
        onClose={() => setSettingsModalOpen(false)}
        onOpenChangePassword={() => {
          setSettingsModalOpen(false);
          setChangePasswordModalOpen(true);
        }}
      />

      <HelpSupportModal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
      />

      <StudentPlacementDetailsModal
        isOpen={placementModalOpen}
        placements={placements}
        onClose={() => setPlacementModalOpen(false)}
      />
    </div>
  );
}
