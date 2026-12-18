import { useMemo, useState } from 'react';
import { Award, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { InterviewDetailsModal } from '../components/applications/InterviewDetailsModal';
import { ApplicationSummaryModal } from '../components/dashboard/ApplicationSummaryModal';
import { DashboardStats } from '../components/dashboard/DashboardStats';
import { PlacementAnnouncement } from '../components/dashboard/PlacementAnnouncement';
import { ProfileCompletionCard } from '../components/dashboard/ProfileCompletionCard';
import { QuickProfileModal } from '../components/dashboard/QuickProfileModal';
import { RecentApplications } from '../components/dashboard/RecentApplications';
import { RecommendedJobs } from '../components/dashboard/RecommendedJobs';
import { UpcomingInterviews } from '../components/dashboard/UpcomingInterviews';
import { WelcomeSection } from '../components/dashboard/WelcomeSection';
import { StudentLayout } from '../components/layout/StudentLayout';
import { StudentPlacementDetailsModal } from '../components/modals/StudentPlacementDetailsModal';
import { usePortal } from '../context/PortalContext';
import type { ApplicationRecord } from '../data/dashboardMockData';

export function StudentDashboard() {
  const navigate = useNavigate();
  const {
    student,
    stats,
    assignedJobs,
    recentApplications,
    upcomingInterviews,
    placementAnnouncement,
    placements,
    applications,
  } = usePortal();

  const assignedPreviews = useMemo(
    () =>
      assignedJobs.slice(0, 4).map((job) => ({
        id: job.id,
        company: job.company,
        companyInitials: job.companyInitials,
        companyTint: job.companyTint,
        companyLogoUrl: job.companyLogoUrl,
        designation: job.designation,
        location: `${job.location} · ${job.workMode}`,
        employmentType: (job.employmentType === 'Internship' ? 'Internship' : 'Full-time') as
          | 'Full-time'
          | 'Internship',
        packageRange: job.salaryPackage,
        skills: job.skills,
        deadline: job.deadline,
      })),
    [assignedJobs]
  );

  const [quickProfileOpen, setQuickProfileOpen] = useState(false);
  const [placementModalOpen, setPlacementModalOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] =
    useState<ApplicationRecord | null>(null);
  const [selectedInterviewAppId, setSelectedInterviewAppId] = useState<string | null>(null);
  const selectedInterviewApp = useMemo(
    () => applications.find((a) => a.id === selectedInterviewAppId) ?? null,
    [applications, selectedInterviewAppId]
  );

  return (
    <StudentLayout pageTitle="Dashboard" breadcrumbLabel="Student Portal">
      <div className="space-y-5 sm:space-y-6">
        <WelcomeSection
          student={student}
          onOpenQuickProfile={() => setQuickProfileOpen(true)}
        />

        <ProfileCompletionCard
          student={student}
          onCompleteProfile={() => navigate('/profile')}
        />

        <DashboardStats stats={stats} />

        {/* Organized Responsive Workspace Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Primary Column: Recent Activity & Recommended Opportunities */}
          <div className="xl:col-span-8 space-y-5 sm:space-y-6 min-w-0">
            <RecentApplications
              applications={recentApplications}
              onSelectApplication={setSelectedApplication}
              onViewAll={() => navigate('/applications')}
            />

            <RecommendedJobs
              jobs={assignedPreviews}
              onViewAllJobs={() => navigate('/jobs')}
              onSelectJob={() => navigate('/jobs')}
            />
          </div>

          {/* Secondary Column: Upcoming Interviews & Placement Announcement */}
          <div className="xl:col-span-4 space-y-5 sm:space-y-6 min-w-0">
            <UpcomingInterviews
              interviews={upcomingInterviews}
              onSelectInterview={(appId) => setSelectedInterviewAppId(appId)}
            />
            {placements.length > 0 && (
              <section
                aria-label="Verified Placement Summary"
                className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                    <Award className="h-4 w-4" aria-hidden="true" />
                    <span>Confirmed Placement{placements.length > 1 ? `s (${placements.length})` : ''}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setPlacementModalOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    <span>View Details</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="font-display text-sm font-semibold text-slate-900">
                  {placements[0].designation || placements[0].jobTitle} · {placements[0].companyName}
                </p>
                <p className="text-xs text-slate-600">
                  Status: <strong className="text-emerald-700">{placements[0].placementStatus}</strong>
                  {' · '}Joining: <strong className="text-slate-800">{placements[0].joiningStatus}</strong>
                </p>
              </section>
            )}
            <PlacementAnnouncement announcement={placementAnnouncement} />
          </div>
        </div>
      </div>

      {/* Dashboard-specific Modals */}
      <QuickProfileModal
        isOpen={quickProfileOpen}
        student={student}
        onClose={() => setQuickProfileOpen(false)}
      />

      <StudentPlacementDetailsModal
        isOpen={placementModalOpen}
        placements={placements}
        onClose={() => setPlacementModalOpen(false)}
      />

      <ApplicationSummaryModal
        application={selectedApplication}
        onClose={() => setSelectedApplication(null)}
      />

      <InterviewDetailsModal
        application={selectedInterviewApp}
        onClose={() => setSelectedInterviewAppId(null)}
      />
    </StudentLayout>
  );
}
