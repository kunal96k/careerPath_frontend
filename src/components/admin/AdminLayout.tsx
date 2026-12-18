import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Check,
  FileText,
  KeyRound,
  LayoutDashboard,
  Lock,
  Mail,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { useAdminNotifications } from '../../context/AdminNotificationsContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotification } from '../../hooks/useNotification';
import {
  ADMIN_SIDEBAR_NAV_ITEMS,
  type AdminNavId,
  type AdminNavItem,
  type AdminQuickActionId,
  type AdminSubmenuItem,
  type AdminUserProfile,
  type DistributionStatus,
} from '../../data/adminDashboardMockData';
import type { AdminNotificationRecord } from '../../data/adminNotificationsMockData';
import {
  isParentNavActive,
  toggleExpandedMenu,
} from '../../utils/adminDashboardHelpers';
import type { ThemeMode } from '../../utils/themeHelpers';
import { ActiveSessionsModal } from '../auth/ActiveSessionsModal';
import { ActiveSessionsPanel } from '../auth/ActiveSessionsPanel';
import { ChangePasswordModal } from '../auth/ChangePasswordModal';
import OtpEmailTemplatePreviewModal from '../auth/OtpEmailTemplatePreviewModal';
import { AppDownloadModal } from '../common/AppDownloadModal';
import { BrandLogo } from '../common/BrandLogo';
import { ComingSoonModal } from '../common/ComingSoonModal';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { Footer } from '../layout/Footer';
import {
  MobileAppDrawer,
  type MobileDrawerSectionItem,
} from '../layout/MobileAppDrawer';
import {
  MobileBottomNav,
  type MobileBottomNavSlot,
} from '../layout/MobileBottomNav';
import { HelpSupportModal } from '../settings/HelpSupportModal';
import { AdminHeader } from './AdminHeader';
import { ADMIN_NAV_ICONS, AdminSidebar } from './AdminSidebar';

interface AdminLayoutProps {
  pageTitle?: string;
  breadcrumbLabel?: string;
  onTriggerQuickAction?: (actionId: AdminQuickActionId) => void;
  onFilterApplicationsByStatus?: (status: 'All' | DistributionStatus) => void;
  children: React.ReactNode;
}

const ADMIN_SUBMENU_ROUTES: Record<string, string> = {
  'dashboard-overview': '/admin/dashboard',
  'students-all': '/admin/students',
  'students-add': '/admin/students/add',
  'students-verification': '/admin/students/verification',
  'students-profiles': '/admin/students/profiles',
  'students-resumes': '/admin/students/resumes',
  'companies-all': '/admin/companies',
  'companies-add': '/admin/companies/add',
  'companies-contacts': '/admin/companies/contacts',
  'jobs-all': '/admin/jobs',
  'jobs-create': '/admin/jobs/create',
  'jobs-active': '/admin/jobs/active',
  'jobs-expired': '/admin/jobs/expired',
  'applications-all': '/admin/applications',
  'applications-applied': '/admin/applications/applied',
  'applications-under-review': '/admin/applications/under-review',
  'applications-shortlisted': '/admin/applications/shortlisted',
  'applications-selected': '/admin/applications/selected',
  'applications-offered': '/admin/applications/offered',
  'applications-rejected': '/admin/applications/rejected',
  'interviews-all': '/admin/interviews',
  'interviews-schedule': '/admin/interviews/schedule',
  'interviews-upcoming': '/admin/interviews/upcoming',
  'interviews-completed': '/admin/interviews/completed',
  'placements-overview': '/admin/placements',
  'placements-students': '/admin/placements/students',
  'placements-records': '/admin/placements/records',
  'announcements-all': '/admin/announcements',
  'announcements-create': '/admin/announcements/create',
  'reports-students': '/admin/reports/students',
  'reports-applications': '/admin/reports/applications',
  'reports-placements': '/admin/reports/placements',
};

function resolveNavFromPathname(pathname: string): {
  navId: AdminNavId;
  submenuId: string | null;
} {
  if (pathname.startsWith('/admin/students/add')) {
    return { navId: 'students', submenuId: 'students-add' };
  }
  if (pathname.startsWith('/admin/students/verification')) {
    return { navId: 'students', submenuId: 'students-verification' };
  }
  if (pathname.startsWith('/admin/students/profiles')) {
    return { navId: 'students', submenuId: 'students-profiles' };
  }
  if (pathname.startsWith('/admin/students/resumes')) {
    return { navId: 'students', submenuId: 'students-resumes' };
  }
  if (pathname.startsWith('/admin/students')) {
    return { navId: 'students', submenuId: 'students-all' };
  }
  if (pathname.startsWith('/admin/companies/add')) {
    return { navId: 'companies', submenuId: 'companies-add' };
  }
  if (pathname.startsWith('/admin/companies/contacts')) {
    return { navId: 'companies', submenuId: 'companies-contacts' };
  }
  if (pathname.startsWith('/admin/companies')) {
    return { navId: 'companies', submenuId: 'companies-all' };
  }
  if (pathname.startsWith('/admin/jobs/create')) {
    return { navId: 'jobs', submenuId: 'jobs-create' };
  }
  if (pathname.startsWith('/admin/jobs/active')) {
    return { navId: 'jobs', submenuId: 'jobs-active' };
  }
  if (pathname.startsWith('/admin/jobs/expired')) {
    return { navId: 'jobs', submenuId: 'jobs-expired' };
  }
  if (pathname.startsWith('/admin/jobs')) {
    return { navId: 'jobs', submenuId: 'jobs-all' };
  }
  if (pathname.startsWith('/admin/applications/applied')) {
    return { navId: 'applications', submenuId: 'applications-applied' };
  }
  if (pathname.startsWith('/admin/applications/under-review')) {
    return { navId: 'applications', submenuId: 'applications-under-review' };
  }
  if (pathname.startsWith('/admin/applications/shortlisted')) {
    return { navId: 'applications', submenuId: 'applications-shortlisted' };
  }
  if (pathname.startsWith('/admin/applications/selected')) {
    return { navId: 'applications', submenuId: 'applications-selected' };
  }
  if (pathname.startsWith('/admin/applications/offered')) {
    return { navId: 'applications', submenuId: 'applications-offered' };
  }
  if (pathname.startsWith('/admin/applications/rejected')) {
    return { navId: 'applications', submenuId: 'applications-rejected' };
  }
  if (pathname.startsWith('/admin/applications')) {
    return { navId: 'applications', submenuId: 'applications-all' };
  }
  if (pathname.startsWith('/admin/interviews/schedule')) {
    return { navId: 'interviews', submenuId: 'interviews-schedule' };
  }
  if (pathname.startsWith('/admin/interviews/upcoming')) {
    return { navId: 'interviews', submenuId: 'interviews-upcoming' };
  }
  if (pathname.startsWith('/admin/interviews/completed')) {
    return { navId: 'interviews', submenuId: 'interviews-completed' };
  }
  if (pathname.startsWith('/admin/interviews')) {
    return { navId: 'interviews', submenuId: 'interviews-all' };
  }
  if (pathname.startsWith('/admin/placements/students') || pathname.startsWith('/admin/placements/add')) {
    return { navId: 'placements', submenuId: 'placements-students' };
  }
  if (pathname.startsWith('/admin/placements/records')) {
    return { navId: 'placements', submenuId: 'placements-records' };
  }
  if (pathname.startsWith('/admin/placements')) {
    return { navId: 'placements', submenuId: 'placements-overview' };
  }
  if (pathname.startsWith('/admin/announcements/create')) {
    return { navId: 'announcements', submenuId: 'announcements-create' };
  }
  if (pathname.startsWith('/admin/announcements')) {
    return { navId: 'announcements', submenuId: 'announcements-all' };
  }
  if (pathname.startsWith('/admin/reports/applications')) {
    return { navId: 'reports', submenuId: 'reports-applications' };
  }
  if (pathname.startsWith('/admin/reports/placements')) {
    return { navId: 'reports', submenuId: 'reports-placements' };
  }
  if (pathname.startsWith('/admin/reports')) {
    return { navId: 'reports', submenuId: 'reports-students' };
  }
  if (pathname.startsWith('/admin/notifications')) {
    return { navId: 'notifications', submenuId: null };
  }
  return { navId: 'dashboard', submenuId: 'dashboard-overview' };
}

export function AdminLayout({
  pageTitle = 'Admin Dashboard',
  breadcrumbLabel = 'Admin Panel',
  onTriggerQuickAction,
  onFilterApplicationsByStatus,
  children,
}: AdminLayoutProps) {
  const { mode: themeMode, resolvedTheme, systemTheme, setMode: setThemeMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const routeNav = resolveNavFromPathname(location.pathname);
  const [activeNavId, setActiveNavId] = useState<AdminNavId>(routeNav.navId);
  const [activeSubmenuId, setActiveSubmenuId] = useState<string | null>(routeNav.submenuId);
  const [expandedNavIds, setExpandedNavIds] = useState<AdminNavId[]>([routeNav.navId]);

  useEffect(() => {
    const resolved = resolveNavFromPathname(location.pathname);
    setActiveNavId(resolved.navId);
    setActiveSubmenuId(resolved.submenuId);
    setExpandedNavIds([resolved.navId]);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileAppDrawerOpen, setMobileAppDrawerOpen] = useState(false);
  const [appDownloadModalOpen, setAppDownloadModalOpen] = useState(false);
  const [sessionsModalOpen, setSessionsModalOpen] = useState(false);
  const [emailTemplateModalOpen, setEmailTemplateModalOpen] = useState(false);
  const [comingSoonFeature, setComingSoonFeature] = useState<string | null>(null);

  const { authenticatedUser } = useAuth();

  const adminProfile = useMemo<AdminUserProfile>(() => {
    const fullName =
      authenticatedUser?.role === 'admin' && authenticatedUser.fullName
        ? authenticatedUser.fullName
        : 'Placement Cell Admin';
    const email =
      authenticatedUser?.role === 'admin' && authenticatedUser.email
        ? authenticatedUser.email
        : '';
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : (parts[0]?.slice(0, 2).toUpperCase() || 'AD');
    return {
      fullName,
      firstName: parts[0] || 'Admin',
      roleTitle: 'Placement Coordinator',
      department: 'Training & Placement Cell',
      email,
      employeeId:
        authenticatedUser?.role === 'admin' && authenticatedUser.username
          ? `@${authenticatedUser.username}`
          : 'ADMIN',
      initials,
      instituteName: 'TechnoKraft',
      lastLogin: 'Active Session',
    };
  }, [authenticatedUser]);

  const {
    notifications: allAdminNotifications,
    unreadInboxCount: unreadCount,
    markAdminInboxRead,
    toggleAdminInboxRead,
    markAllAdminInboxRead,
    alertSettings,
    updateAlertSettings,
  } = useAdminNotifications();

  const headerNotifications = useMemo(
    () => allAdminNotifications.slice(0, 6),
    [allAdminNotifications]
  );

  const [previewModule, setPreviewModule] = useState<{
    title: string;
    subtitle: string;
    description: string;
  } | null>(null);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const notify = useNotification();

  const handleToggleExpand = (navId: AdminNavId) => {
    setExpandedNavIds((prev) => toggleExpandedMenu(prev, navId));
  };

  const handleSelectParentItem = (item: AdminNavItem) => {
    setActiveNavId(item.id);
    setActiveSubmenuId(null);

    if (item.id === 'notifications') {
      if (location.pathname !== '/admin/notifications') {
        navigate('/admin/notifications');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (item.id === 'settings') {
      setSettingsModalOpen(true);
      return;
    }
    if (item.id === 'help') {
      setHelpModalOpen(true);
      return;
    }
    setPreviewModule({
      title: item.label,
      subtitle: 'CareerPath Admin Panel · Module Preview',
      description: item.description,
    });
  };

  const handleSelectSubmenuItem = (parent: AdminNavItem, submenu: AdminSubmenuItem) => {
    setActiveNavId(parent.id);
    setActiveSubmenuId(submenu.id);
    setExpandedNavIds([parent.id]);

    const targetRoute = ADMIN_SUBMENU_ROUTES[submenu.id];
    if (targetRoute) {
      if (location.pathname !== targetRoute) {
        navigate(targetRoute);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (submenu.quickActionId && onTriggerQuickAction) {
      onTriggerQuickAction(submenu.quickActionId);
      return;
    }

    if (submenu.statusFilter && onFilterApplicationsByStatus) {
      onFilterApplicationsByStatus(submenu.statusFilter);
      if (submenu.scrollTargetId) {
        window.setTimeout(() => {
          document
            .getElementById(submenu.scrollTargetId!)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
      return;
    }

    if (submenu.scrollTargetId && location.pathname === '/admin/dashboard') {
      window.setTimeout(() => {
        document
          .getElementById(submenu.scrollTargetId!)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }

    setPreviewModule({
      title: `${parent.label} — ${submenu.label}`,
      subtitle: 'CareerPath Admin Panel · Module Preview',
      description: submenu.description,
    });
  };

  const handleSelectNotification = (item: AdminNotificationRecord) => {
    markAdminInboxRead(item.id);
    navigate(`/admin/notifications?view=${encodeURIComponent(item.id)}`);
  };

  const handleMarkAllRead = () => {
    if (unreadCount > 0) {
      markAllAdminInboxRead();
      notify.success({
        title: 'Notifications Updated',
        message: 'All admin inbox notifications have been marked as read.',
      });
    }
  };

  const handleSaveSettings = () => {
    notify.success({
      title: 'Preferences Saved',
      message: 'Admin appearance and alert trigger preferences have been updated.',
    });
  };

  const mobileDrawerItems: MobileDrawerSectionItem[] = useMemo(
    () =>
      ADMIN_SIDEBAR_NAV_ITEMS.map((item) => {
        const Icon = ADMIN_NAV_ICONS[item.id];
        const parentActive = isParentNavActive(item, activeNavId, activeSubmenuId);
        return {
          id: item.id,
          label: item.label,
          description: item.description,
          icon: Icon,
          section: item.section,
          active: parentActive,
          badgeCount: item.id === 'notifications' ? unreadCount : undefined,
          subItems: item.submenus?.map((submenu) => ({
            id: submenu.id,
            label: submenu.label,
            active: activeSubmenuId === submenu.id,
            onSelect: () => {
              setMobileAppDrawerOpen(false);
              handleSelectSubmenuItem(item, submenu);
            },
          })),
          onAction: () => {
            setMobileAppDrawerOpen(false);
            handleSelectParentItem(item);
          },
        };
      }),
    [activeNavId, activeSubmenuId, unreadCount]
  );

  const mobileBottomSlots: [
    MobileBottomNavSlot,
    MobileBottomNavSlot,
    MobileBottomNavSlot,
    MobileBottomNavSlot,
  ] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      active: activeNavId === 'dashboard',
      onClick: () => {
        if (location.pathname !== '/admin/dashboard') {
          navigate('/admin/dashboard');
        } else {
          setActiveNavId('dashboard');
          setActiveSubmenuId('dashboard-overview');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
    },
    {
      id: 'students',
      label: 'Students',
      icon: Users,
      active: activeNavId === 'students',
      onClick: () => {
        setExpandedNavIds(['students']);
        setMobileAppDrawerOpen(true);
      },
    },
    {
      id: 'jobs',
      label: 'Jobs',
      icon: Briefcase,
      active: activeNavId === 'jobs',
      onClick: () => {
        setExpandedNavIds(['jobs']);
        setMobileAppDrawerOpen(true);
      },
    },
    {
      id: 'applications',
      label: 'Applied',
      icon: FileText,
      active: activeNavId === 'applications',
      onClick: () => {
        if (location.pathname !== '/admin/dashboard') {
          navigate('/admin/dashboard');
          return;
        }
        setActiveNavId('applications');
        setActiveSubmenuId('applications-all');
        onFilterApplicationsByStatus?.('All');
        document
          .getElementById('admin-recent-applications')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Desktop Collapsible Sidebar (lg+) */}
      <AdminSidebar
        activeNavId={activeNavId}
        activeSubmenuId={activeSubmenuId}
        expandedNavIds={expandedNavIds}
        collapsed={sidebarCollapsed}
        unreadNotifications={unreadCount}
        adminProfile={adminProfile}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onToggleExpand={handleToggleExpand}
        onSelectParentItem={handleSelectParentItem}
        onSelectSubmenuItem={handleSelectSubmenuItem}
        onOpenAdminProfile={() => setProfileModalOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <AdminHeader
          pageTitle={pageTitle}
          breadcrumbLabel={breadcrumbLabel}
          notifications={headerNotifications}
          unreadCount={unreadCount}
          adminProfile={adminProfile}
          onOpenAppDownload={() => setAppDownloadModalOpen(true)}
          onSelectNotification={handleSelectNotification}
          onToggleNotificationRead={toggleAdminInboxRead}
          onMarkAllNotificationsRead={handleMarkAllRead}
          onViewAllNotifications={() => navigate('/admin/notifications')}
          onOpenProfile={() => setProfileModalOpen(true)}
          onOpenSettings={() => setSettingsModalOpen(true)}
          onOpenChangePassword={() => setChangePasswordModalOpen(true)}
          onOpenSessions={() => setSessionsModalOpen(true)}
          onOpenHelpSupport={() => setHelpModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {children}
        </main>

        {/* Reused Student Dashboard Footer */}
        <Footer
          onComingSoon={(label) => setComingSoonFeature(label)}
          onOpenHelpSupport={() => setHelpModalOpen(true)}
        />
      </div>

      {/* Reused Student Dashboard Mobile Bottom Bar + Elevated Center App Drawer Button */}
      <MobileBottomNav
        drawerOpen={mobileAppDrawerOpen}
        unreadNotificationCount={unreadCount}
        onToggleDrawer={() => setMobileAppDrawerOpen((prev) => !prev)}
        customSlots={mobileBottomSlots}
      />

      {/* Reused Student Dashboard Mobile App Drawer (Bottom Sheet with Admin Expandable Submenus) */}
      <MobileAppDrawer
        isOpen={mobileAppDrawerOpen}
        unreadNotificationCount={unreadCount}
        onClose={() => setMobileAppDrawerOpen(false)}
        onOpenAppDownload={() => setAppDownloadModalOpen(true)}
        onOpenAccountSettings={() => setSettingsModalOpen(true)}
        onOpenHelpSupport={() => setHelpModalOpen(true)}
        customSubtitle="Expand any admin module below to manage students, drives, or placements."
        customItems={mobileDrawerItems}
        expandedItemIds={expandedNavIds}
        onToggleExpandItem={(id) => handleToggleExpand(id as AdminNavId)}
      />

      {/* Shared Portal Modals */}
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

      {/* Module / Submenu Placeholder Modal */}
      <Modal
        isOpen={Boolean(previewModule)}
        onClose={() => setPreviewModule(null)}
        title={previewModule?.title ?? 'Admin Module'}
        subtitle={previewModule?.subtitle ?? 'CareerPath Admin Panel · Module Preview'}
        maxWidthClass="max-w-md"
        footer={
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            onClick={() => setPreviewModule(null)}
          >
            Back to Dashboard
          </PrimaryButton>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-700 leading-relaxed">{previewModule?.description}</p>
          <p className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-3 text-xs text-slate-600 leading-relaxed">
            This dedicated admin module view is scheduled for the next release phase. Core metrics,
            placement analytics, quick actions, and live application filters are available on the
            Admin Dashboard right now.
          </p>
        </div>
      </Modal>

      {/* Admin Profile Modal */}
      <Modal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="Admin Profile"
        subtitle="TechnoKraft Training & Placement Cell administrator details"
        maxWidthClass="max-w-lg"
        fullScreenMobile
        footer={
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={() => setProfileModalOpen(false)}
            className="w-full sm:w-auto"
          >
            Close
          </PrimaryButton>
        }
      >
        <div className="space-y-5">
          <div className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#172554] text-white font-mono text-sm font-bold">
              {adminProfile.initials}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900">{adminProfile.fullName}</p>
              <p className="text-xs text-slate-600">{adminProfile.roleTitle}</p>
              <p className="mt-0.5 text-[11px] font-medium text-indigo-700">
                {adminProfile.department}
              </p>
            </div>
          </div>

          <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 px-3.5 text-xs">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Official Email
              </dt>
              <dd className="font-medium text-slate-900 truncate">{adminProfile.email || 'Not signed in'}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium">Username / ID</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">
                {adminProfile.employeeId}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium">Institute</dt>
              <dd className="font-medium text-slate-900">{adminProfile.instituteName}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Access Scope
              </dt>
              <dd className="font-semibold text-emerald-700">Placement Cell Admin</dd>
            </div>
          </dl>

          <section className="border-t border-slate-100 pt-4">
            <ActiveSessionsPanel
              isActive={profileModalOpen}
              compact
              onAfterFullSignOut={() => setProfileModalOpen(false)}
            />
          </section>
        </div>
      </Modal>

      {/* Admin Settings Modal */}
      <Modal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        title="Account Settings"
        subtitle="Manage appearance theme and administrator alert preferences"
        maxWidthClass="max-w-lg"
        footer={
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => setSettingsModalOpen(false)}
              className="w-full sm:w-auto"
            >
              Close
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              onClick={handleSaveSettings}
              className="w-full sm:w-auto"
            >
              Save Preferences
            </PrimaryButton>
          </div>
        }
      >
        <div className="space-y-5">

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Appearance &amp; Theme
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Shared across CareerPath student and admin interfaces.
                </p>
              </div>
              <span className="font-mono text-[11px] font-semibold text-indigo-600 shrink-0">
                {themeMode === 'system'
                  ? `Device (${systemTheme === 'dark' ? 'Dark' : 'Light'})`
                  : resolvedTheme === 'dark'
                    ? 'Dark'
                    : 'Light'}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Admin theme mode selection"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
            >
              {(
                [
                  {
                    id: 'system' as ThemeMode,
                    label: 'Device Default',
                    caption: `Auto · ${systemTheme === 'dark' ? 'Dark' : 'Light'}`,
                    previewTheme: systemTheme,
                    Icon: Monitor,
                  },
                  {
                    id: 'light' as ThemeMode,
                    label: 'Light Mode',
                    caption: 'Clean light canvas',
                    previewTheme: 'light' as const,
                    Icon: Sun,
                  },
                  {
                    id: 'dark' as ThemeMode,
                    label: 'Dark Mode',
                    caption: 'Low-glare slate UI',
                    previewTheme: 'dark' as const,
                    Icon: Moon,
                  },
                ]
              ).map((option) => {
                const selected = themeMode === option.id;
                const Icon = option.Icon;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setThemeMode(option.id)}
                    className={`flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/30'
                        : 'border-slate-200/80 bg-slate-50/60 hover:border-indigo-300/80'
                    }`}
                  >
                    <div className="flex items-center justify-between sm:w-full gap-2">
                      <BrandLogo
                        sizeClass="h-8 w-8"
                        radiusClass="rounded-lg"
                        forceTheme={option.previewTheme}
                        alt={`${option.label} preview`}
                      />
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-300 bg-white text-slate-400'
                        }`}
                      >
                        {selected ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Icon className="h-3 w-3" aria-hidden="true" />
                        )}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{option.label}</p>
                      <p className="text-[11px] text-slate-500 truncate">{option.caption}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-2 pt-2 border-t border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Admin Alert Triggers
            </h3>
            <ul className="divide-y divide-slate-100">
              {(
                [
                  {
                    key: 'newDeviceLoginAlert' as const,
                    label: 'New Device Login Alert',
                    desc: 'Alert when someone logs into the Admin account from another device.',
                  },
                  {
                    key: 'newStudentApplicationAlert' as const,
                    label: 'New Student Applications',
                    desc: 'Notify immediately when a student submits a job application.',
                  },
                  {
                    key: 'newStudentRegistrationAlert' as const,
                    label: 'New Student Registrations',
                    desc: 'Notify immediately when a new student verifies their account.',
                  },
                ]
              ).map((row) => {
                const checked = alertSettings[row.key];
                return (
                  <li key={row.key} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">{row.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{row.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      aria-label={row.label}
                      onClick={() =>
                        void updateAlertSettings({
                          ...alertSettings,
                          [row.key]: !alertSettings[row.key],
                        })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        checked ? 'bg-indigo-600' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                          checked ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <Lock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Password &amp; Security
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Update your administrator password anytime and sign out other devices.
                  </p>
                </div>
              </div>
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={() => {
                  setSettingsModalOpen(false);
                  setChangePasswordModalOpen(true);
                }}
                className="w-full sm:w-auto shrink-0"
                leftIcon={<KeyRound className="w-3.5 h-3.5" />}
              >
                Change Password
              </PrimaryButton>
            </div>
          </section>

          <section className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Signup Verification Email Template
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Preview mobile &amp; desktop OTP verification emails (support: info@tts.net.in).
                </p>
              </div>
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={() => setEmailTemplateModalOpen(true)}
                className="w-full sm:w-auto shrink-0"
                leftIcon={<Mail className="w-3.5 h-3.5" />}
              >
                Preview Template
              </PrimaryButton>
            </div>
          </section>
        </div>
      </Modal>

      {/* Reused Student Help & Support Modal */}
      <HelpSupportModal isOpen={helpModalOpen} onClose={() => setHelpModalOpen(false)} />

      {/* Mobile-Responsive OTP Email Template Preview */}
      <OtpEmailTemplatePreviewModal
        isOpen={emailTemplateModalOpen}
        onClose={() => setEmailTemplateModalOpen(false)}
      />
    </div>
  );
}
