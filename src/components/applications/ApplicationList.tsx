import type { StudentApplication } from '../../data/applicationsMockData';
import { ApplicationCard } from './ApplicationCard';

interface ApplicationListProps {
  applications: StudentApplication[];
  onViewDetails: (application: StudentApplication) => void;
  onViewTimeline: (application: StudentApplication) => void;
  onViewInterview: (application: StudentApplication) => void;
  onWithdraw: (application: StudentApplication) => void;
}

export function ApplicationList({
  applications,
  onViewDetails,
  onViewTimeline,
  onViewInterview,
  onWithdraw,
}: ApplicationListProps) {
  return (
    <section aria-label="Tracked job applications" className="space-y-3.5">
      {applications.map((application) => (
        <ApplicationCard
          key={application.id}
          application={application}
          onViewDetails={onViewDetails}
          onViewTimeline={onViewTimeline}
          onViewInterview={onViewInterview}
          onWithdraw={onWithdraw}
        />
      ))}
    </section>
  );
}
