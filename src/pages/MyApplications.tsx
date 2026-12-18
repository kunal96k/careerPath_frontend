import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../hooks/useNotification';
import { ApplicationDetailsModal } from '../components/applications/ApplicationDetailsModal';
import {
  ApplicationEmptyState,
  type ApplicationEmptyMode,
} from '../components/applications/ApplicationEmptyState';
import { ApplicationFilters } from '../components/applications/ApplicationFilters';
import { ApplicationList } from '../components/applications/ApplicationList';
import { ApplicationsHeader } from '../components/applications/ApplicationsHeader';
import { ApplicationStats } from '../components/applications/ApplicationStats';
import { ApplicationTimelineModal } from '../components/applications/ApplicationTimeline';
import { InterviewDetailsModal } from '../components/applications/InterviewDetailsModal';
import { WithdrawApplicationModal } from '../components/applications/WithdrawApplicationModal';
import { StudentLayout } from '../components/layout/StudentLayout';
import { usePortal } from '../context/PortalContext';
import type {
  ApplicationSortOption,
  StudentApplication,
} from '../data/applicationsMockData';
import type { ApplicationStatus } from '../data/dashboardMockData';
import {
  computeApplicationStats,
  countActiveApplicationFilters,
  filterAndSortApplications,
  INITIAL_APPLICATION_FILTERS,
  type ApplicationAdvancedFilters,
} from '../utils/applicationsFilter';

export function MyApplications() {
  const navigate = useNavigate();
  const notify = useNotification();
  const { applications, withdrawApplication } = usePortal();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeStatusTab, setActiveStatusTab] = useState<ApplicationStatus | 'All'>('All');
  const [filters, setFilters] = useState<ApplicationAdvancedFilters>(INITIAL_APPLICATION_FILTERS);
  const [sortBy, setSortBy] = useState<ApplicationSortOption>('recent-applied');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const [detailsAppId, setDetailsAppId] = useState<string | null>(null);
  const [timelineAppId, setTimelineAppId] = useState<string | null>(null);
  const [interviewAppId, setInterviewAppId] = useState<string | null>(null);
  const [withdrawAppId, setWithdrawAppId] = useState<string | null>(null);

  const stats = useMemo(() => computeApplicationStats(applications), [applications]);
  const activeFilterCount = countActiveApplicationFilters(filters);

  const availableCompanies = useMemo(
    () => Array.from(new Set(applications.map((a) => a.company))).sort((a, b) => a.localeCompare(b)),
    [applications]
  );

  const lastUpdatedLabel = useMemo(() => {
    if (applications.length === 0) return 'Dec 04, 2026';
    const latest = [...applications].sort(
      (a, b) => Date.parse(b.lastUpdatedTimestamp) - Date.parse(a.lastUpdatedTimestamp)
    )[0];
    return latest?.lastUpdatedDate || 'Dec 04, 2026';
  }, [applications]);

  const filteredApplications = useMemo(
    () =>
      filterAndSortApplications(applications, searchQuery, activeStatusTab, filters, sortBy),
    [applications, searchQuery, activeStatusTab, filters, sortBy]
  );

  const detailsApp = useMemo(
    () => applications.find((a) => a.id === detailsAppId) || null,
    [applications, detailsAppId]
  );
  const timelineApp = useMemo(
    () => applications.find((a) => a.id === timelineAppId) || null,
    [applications, timelineAppId]
  );
  const interviewApp = useMemo(
    () => applications.find((a) => a.id === interviewAppId) || null,
    [applications, interviewAppId]
  );
  const withdrawApp = useMemo(
    () => applications.find((a) => a.id === withdrawAppId) || null,
    [applications, withdrawAppId]
  );

  const handleResetFiltersAndSearch = () => {
    setSearchQuery('');
    setActiveStatusTab('All');
    setFilters(INITIAL_APPLICATION_FILTERS);
  };

  const handleOpenTimelineFromDetails = (app: StudentApplication) => {
    setDetailsAppId(null);
    setTimelineAppId(app.id);
  };

  const handleOpenInterviewFromTimeline = (app: StudentApplication) => {
    setTimelineAppId(null);
    setInterviewAppId(app.id);
  };

  const handleConfirmWithdrawal = async (applicationId: string, reason: string): Promise<boolean> => {
    const target = applications.find((a) => a.id === applicationId);
    const ok = await withdrawApplication(applicationId, reason);
    if (ok && target) {
      notify.info({
        title: 'Application Withdrawn',
        message: `Application for ${target.designation} at ${target.company} has been withdrawn.`,
      });
    }
    return ok;
  };

  const emptyMode: ApplicationEmptyMode = useMemo(() => {
    if (applications.length === 0) return 'no-applications';
    if (searchQuery.trim()) return 'no-search';
    if (activeStatusTab === 'Interview Scheduled') return 'no-interviews';
    if (activeStatusTab === 'Offered' || activeStatusTab === 'Selected') return 'no-offers';
    return 'no-filters';
  }, [applications.length, searchQuery, activeStatusTab]);

  return (
    <StudentLayout pageTitle="My Applications" breadcrumbLabel="Application Tracking">
      <div className="space-y-5 sm:space-y-6 min-w-0">
        <ApplicationsHeader
          totalCount={applications.length}
          filteredCount={filteredApplications.length}
          lastUpdatedLabel={lastUpdatedLabel}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchClear={() => setSearchQuery('')}
          activeFilterCount={activeFilterCount}
          onOpenFilters={() => setFilterDrawerOpen(true)}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        <ApplicationStats stats={stats} />

        <ApplicationFilters
          activeStatusTab={activeStatusTab}
          onSelectStatusTab={setActiveStatusTab}
          totalCount={applications.length}
          statusCounts={stats.statusCounts}
          appliedFilters={filters}
          onApplyFilters={setFilters}
          onClearAllFilters={() => setFilters(INITIAL_APPLICATION_FILTERS)}
          availableCompanies={availableCompanies}
          drawerOpen={filterDrawerOpen}
          onCloseDrawer={() => setFilterDrawerOpen(false)}
        />

        {filteredApplications.length === 0 ? (
          <ApplicationEmptyState
            mode={emptyMode}
            searchQuery={searchQuery.trim()}
            activeStatusLabel={activeStatusTab === 'All' ? undefined : activeStatusTab}
            onExploreJobs={() => navigate('/jobs')}
            onReset={handleResetFiltersAndSearch}
          />
        ) : (
          <ApplicationList
            applications={filteredApplications}
            onViewDetails={(app) => setDetailsAppId(app.id)}
            onViewTimeline={(app) => setTimelineAppId(app.id)}
            onViewInterview={(app) => setInterviewAppId(app.id)}
            onWithdraw={(app) => setWithdrawAppId(app.id)}
          />
        )}
      </div>

      {/* Application Details Modal */}
      <ApplicationDetailsModal
        application={detailsApp}
        onClose={() => setDetailsAppId(null)}
        onViewTimeline={handleOpenTimelineFromDetails}
      />

      {/* Application Timeline Modal */}
      <ApplicationTimelineModal
        application={timelineApp}
        onClose={() => setTimelineAppId(null)}
        onOpenInterview={handleOpenInterviewFromTimeline}
      />

      {/* Interview Details Modal */}
      <InterviewDetailsModal
        application={interviewApp}
        onClose={() => setInterviewAppId(null)}
      />

      {/* Withdraw Application Confirmation Modal */}
      <WithdrawApplicationModal
        application={withdrawApp}
        onClose={() => setWithdrawAppId(null)}
        onConfirmWithdrawal={handleConfirmWithdrawal}
      />
    </StudentLayout>
  );
}
