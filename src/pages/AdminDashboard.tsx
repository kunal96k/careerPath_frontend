import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AdminLayout } from '../components/admin/AdminLayout';
import {
  AdminApplicationDetailsModal,
  AdminQuickActionModal,
} from '../components/admin/AdminModals';
import { AdminPlacementAnalytics } from '../components/admin/AdminPlacementAnalytics';
import { AdminQuickActions } from '../components/admin/AdminQuickActions';
import { AdminRecentApplications } from '../components/admin/AdminRecentApplications';
import { AdminStatsGrid } from '../components/admin/AdminStatsGrid';
import { AdminWelcomeBanner } from '../components/admin/AdminWelcomeBanner';
import { Modal } from '../components/common/Modal';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { useAdminApplications } from '../context/AdminApplicationsContext';
import { useAdminCompanies } from '../context/AdminCompaniesContext';
import { useAdminJobs } from '../context/AdminJobsContext';
import { useAdminStudents } from '../context/AdminStudentsContext';
import { useAuth } from '../context/AuthContext';
import {
  ADMIN_QUICK_ACTIONS,
  type AdminApplicationRecord,
  type AdminQuickAction,
  type AdminQuickActionId,
  type AdminStatCard,
  type ApplicationStatusCount,
  type DistributionStatus,
  type MonthlyPlacementTrend,
  type PlacementOverviewMetrics,
} from '../data/adminDashboardMockData';
import type { AdminApplicationStatus } from '../data/adminApplicationsMockData';
import {
  adminDashboardApi,
  buildDashboardStatCards,
  buildOverviewMetrics,
  mapStatusDistribution,
  toRecentAdminApplicationRecord,
  type AdminDashboardResponseDto,
} from '../utils/adminDashboardApi';
import { filterAdminApplications } from '../utils/adminDashboardHelpers';
import { formatIsoDateDisplay } from '../utils/adminStudentsHelpers';
import { runWithAdminToken } from '../utils/studentApi';

export function AdminDashboard() {
  const navigate = useNavigate();
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const { students } = useAdminStudents();
  const { companies } = useAdminCompanies();
  const { jobs } = useAdminJobs();
  const { applications: managedApps, updateApplicationStatus } = useAdminApplications();

  const [dashboardData, setDashboardData] = useState<AdminDashboardResponseDto | null>(null);
  const [appSearch, setAppSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);
  const [activeQuickAction, setActiveQuickAction] = useState<AdminQuickAction | null>(null);
  const [moduleInfoModal, setModuleInfoModal] = useState<{
    title: string;
    description: string;
  } | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (authenticatedUser?.role !== 'admin' && !adminToken) {
      return;
    }
    try {
      const data = await runWithAdminToken(
        { authenticatedUser, currentToken: adminToken, setAdminToken },
        (token) => adminDashboardApi.getDashboard(token)
      );
      setDashboardData(data);
    } catch {
      // Keep previously loaded dashboard summary intact on transient failure
    }
  }, [authenticatedUser, adminToken, setAdminToken]);

  useEffect(() => {
    if (isRestoringSession) return;
    void loadDashboard();
  }, [isRestoringSession, loadDashboard, managedApps.length, students.length, jobs.length, companies.length]);

  const studentsById = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const companiesById = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const jobsById = useMemo(() => new Map(jobs.map((j) => [j.id, j])), [jobs]);

  const applications = useMemo<AdminApplicationRecord[]>(() => {
    const source = dashboardData?.recentApplications?.length
      ? dashboardData.recentApplications
      : managedApps;
    return source.map((app) =>
      toRecentAdminApplicationRecord(
        app,
        { studentsById, companiesById, jobsById },
        formatIsoDateDisplay
      )
    );
  }, [dashboardData?.recentApplications, managedApps, studentsById, companiesById, jobsById]);

  const selectedApplication = useMemo(
    () =>
      selectedApplicationId
        ? applications.find((item) => item.id === selectedApplicationId) ?? null
        : null,
    [applications, selectedApplicationId]
  );

  const stats = useMemo<AdminStatCard[]>(() => {
    if (dashboardData?.metrics) {
      return buildDashboardStatCards(dashboardData.metrics);
    }
    const activeJobsCount = jobs.filter((j) => j.status === 'Published' && !j.archived).length;
    const shortlistedCount = managedApps.filter((a) => a.status === 'Shortlisted').length;
    const offeredCount = managedApps.filter((a) => a.status === 'Offered').length;
    const verifiedCount = students.filter((s) => s.verificationStatus === 'Verified').length;

    return [
      {
        id: 'total-students',
        label: 'Total Students',
        value: students.length,
        formattedValue: students.length.toLocaleString(),
        description: 'Registered on portal',
        trend: `${verifiedCount} verified`,
        trendPositive: true,
      },
      {
        id: 'active-jobs',
        label: 'Active Jobs',
        value: activeJobsCount,
        formattedValue: activeJobsCount.toLocaleString(),
        description: 'Open placement drives',
        trend: `${companies.length} partner companies`,
        trendPositive: true,
      },
      {
        id: 'total-applications',
        label: 'Total Applications',
        value: managedApps.length,
        formattedValue: managedApps.length.toLocaleString(),
        description: 'Submitted by students',
        trend: `${managedApps.filter((a) => a.status === 'Applied').length} awaiting review`,
        trendPositive: true,
      },
      {
        id: 'shortlisted-students',
        label: 'Shortlisted Students',
        value: shortlistedCount,
        formattedValue: shortlistedCount.toLocaleString(),
        description: 'Shortlisted for rounds',
        trend: `${managedApps.filter((a) => a.status === 'Under Review').length} under review`,
        trendPositive: true,
      },
      {
        id: 'upcoming-interviews',
        label: 'Selected Candidates',
        value: managedApps.filter((a) => a.status === 'Selected').length,
        formattedValue: managedApps.filter((a) => a.status === 'Selected').length.toLocaleString(),
        description: 'Cleared interview stages',
        trend: 'Ready for offer release',
        trendPositive: true,
      },
      {
        id: 'placed-students',
        label: 'Placed Students',
        value: offeredCount,
        formattedValue: offeredCount.toLocaleString(),
        description: 'Verified offers & placements',
        trend: `${managedApps.filter((a) => a.offer?.offerResponseStatus === 'Accepted').length} accepted`,
        trendPositive: true,
      },
    ];
  }, [dashboardData?.metrics, students, jobs, companies.length, managedApps]);

  const overviewMetrics = useMemo<PlacementOverviewMetrics>(() => {
    if (dashboardData?.metrics) {
      return buildOverviewMetrics(dashboardData.metrics);
    }
    const offered = managedApps.filter((a) => a.status === 'Offered').length;
    const activePartners = companies.filter((c) => c.companyStatus === 'Active').length;
    return {
      totalStudents: students.length,
      placedStudents: offered,
      seekingPlacement: Math.max(0, students.length - offered),
      activeHiringPartners: activePartners,
      averagePackageLpa: '—',
    };
  }, [dashboardData?.metrics, students.length, companies, managedApps]);

  const monthlyTrends = useMemo<MonthlyPlacementTrend[]>(
    () => dashboardData?.monthlyTrends ?? [],
    [dashboardData?.monthlyTrends]
  );

  const statusDistribution = useMemo<ApplicationStatusCount[]>(() => {
    if (dashboardData?.statusDistribution) {
      return mapStatusDistribution(dashboardData.statusDistribution);
    }
    return mapStatusDistribution(
      managedApps.map((a) => ({ status: a.status, count: 1 }))
    );
  }, [dashboardData?.statusDistribution, managedApps]);

  const filteredApplications = useMemo(
    () => filterAdminApplications(applications, appSearch, statusFilter),
    [applications, appSearch, statusFilter]
  );

  const triggerBanner = (message: string) => {
    setActionBanner(message);
    window.setTimeout(() => {
      setActionBanner((current) => (current === message ? null : current));
    }, 4000);
  };

  const openQuickActionById = (actionId: AdminQuickActionId) => {
    if (actionId === 'view-applications') {
      navigate('/admin/applications');
      return;
    }
    const found = ADMIN_QUICK_ACTIONS.find((item) => item.id === actionId);
    if (found) {
      setActiveQuickAction(found);
    }
  };

  const handleQuickActionSelect = (action: AdminQuickAction) => {
    openQuickActionById(action.id);
  };

  const handleToggleDistributionFilter = (status: DistributionStatus) => {
    setStatusFilter((prev) => (prev === status ? 'All' : status));
  };

  const handleResetFilters = () => {
    setAppSearch('');
    setStatusFilter('All');
  };

  const handleUpdateApplicationStatus = async (
    applicationId: string,
    nextStatus: DistributionStatus
  ) => {
    const mappedStatus: AdminApplicationStatus =
      nextStatus === 'Interview Scheduled' ? 'Shortlisted' : nextStatus;
    const res = await updateApplicationStatus(applicationId, mappedStatus, {
      authorizedOverride: true,
      reason: `Updated from Admin Dashboard overview to ${mappedStatus}.`,
    });
    const matched = applications.find((item) => item.id === applicationId);
    if (res.ok && matched) {
      triggerBanner(`Updated ${matched.studentName}'s status to ${mappedStatus}.`);
      void loadDashboard();
    } else if (!res.ok && res.error) {
      triggerBanner(res.error);
    }
  };

  const handleCreateDemoJob = () => {
    navigate('/admin/jobs/create');
  };

  const handleLogQuickAction = (action: AdminQuickAction, summary: string) => {
    triggerBanner(`${action.label} recorded: ${summary}.`);
  };

  return (
    <AdminLayout
      pageTitle="Admin Dashboard"
      breadcrumbLabel="Admin Panel"
      onTriggerQuickAction={openQuickActionById}
      onFilterApplicationsByStatus={(status) => setStatusFilter(status)}
    >
      <div className="space-y-5 sm:space-y-6">
        {actionBanner && (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>{actionBanner}</span>
          </div>
        )}

        {/* 1. Welcome Section */}
        <AdminWelcomeBanner onAddNewJob={() => navigate('/admin/jobs/create')} />

        {/* 2. Statistics Cards */}
        <AdminStatsGrid stats={stats} />

        {/* 3. Quick Actions */}
        <AdminQuickActions
          actions={ADMIN_QUICK_ACTIONS}
          onSelectAction={handleQuickActionSelect}
        />

        {/* 4. Placement Analytics & Application Status Distribution */}
        <AdminPlacementAnalytics
          overview={overviewMetrics}
          monthlyTrends={monthlyTrends}
          statusDistribution={statusDistribution}
          activeStatusFilter={statusFilter}
          onSelectStatusFilter={handleToggleDistributionFilter}
        />

        {/* 5. Recent Applications */}
        <AdminRecentApplications
          applications={filteredApplications.slice(0, 10)}
          totalCount={dashboardData?.metrics?.totalApplications ?? applications.length}
          searchQuery={appSearch}
          statusFilter={statusFilter}
          onSearchChange={setAppSearch}
          onStatusFilterChange={setStatusFilter}
          onResetFilters={handleResetFilters}
          onSelectApplication={(app) => setSelectedApplicationId(app.id)}
          onViewAll={() => navigate('/admin/applications')}
        />
      </div>

      {/* Interactive Modals */}
      <AdminApplicationDetailsModal
        application={selectedApplication}
        onClose={() => setSelectedApplicationId(null)}
        onUpdateStatus={(id, status) => void handleUpdateApplicationStatus(id, status)}
      />

      <AdminQuickActionModal
        action={activeQuickAction}
        onClose={() => setActiveQuickAction(null)}
        onCreateDemoJob={handleCreateDemoJob}
        onLogQuickAction={handleLogQuickAction}
      />

      <Modal
        isOpen={Boolean(moduleInfoModal)}
        onClose={() => setModuleInfoModal(null)}
        title={moduleInfoModal?.title ?? 'Admin Module'}
        subtitle="CareerPath Admin Panel · Module Preview"
        maxWidthClass="max-w-md"
        footer={
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            onClick={() => setModuleInfoModal(null)}
          >
            Got It
          </PrimaryButton>
        }
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          {moduleInfoModal?.description}
        </p>
      </Modal>
    </AdminLayout>
  );
}
