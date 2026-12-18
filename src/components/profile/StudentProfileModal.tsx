import { Pencil } from 'lucide-react';
import type { StudentFullProfile } from '../../data/studentMockData';
import { clampPercentage } from '../../utils/dashboardHelpers';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { EducationInformation } from './EducationInformation';
import { ProfessionalInformation } from './ProfessionalInformation';
import { ProfileInformation } from './ProfileInformation';
import { ResumeInformation } from './ResumeInformation';

interface StudentProfileModalProps {
  isOpen: boolean;
  profile: StudentFullProfile;
  onClose: () => void;
  onEditProfilePlaceholder: () => void;
}

export function StudentProfileModal({
  isOpen,
  profile,
  onClose,
  onEditProfilePlaceholder,
}: StudentProfileModalProps) {
  const completion = clampPercentage(profile.profileCompletion);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Student Profile"
      subtitle="Read-only academic, professional, and resume summary"
      maxWidthClass="max-w-2xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Close
          </PrimaryButton>
          <PrimaryButton
            type="button"
            fullWidth={false}
            onClick={() => {
              onClose();
              onEditProfilePlaceholder();
            }}
            leftIcon={<Pencil className="h-4 w-4" />}
            className="w-full sm:w-auto"
          >
            Edit Profile
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Profile Completion Indicator */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">Profile Completion</span>
            <span className="font-mono font-semibold tabular-nums text-indigo-700">
              {completion}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Profile completion"
            aria-valuenow={completion}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
          >
            <div
              className="h-full rounded-full bg-indigo-600"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>

        <ProfileInformation personal={profile.personal} />
        <EducationInformation education={profile.education} />
        <ProfessionalInformation professional={profile.professional} />
        <ResumeInformation profile={profile} />
      </div>
    </Modal>
  );
}
