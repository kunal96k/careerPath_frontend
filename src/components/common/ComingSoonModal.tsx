import { Clock } from 'lucide-react';
import { Modal } from './Modal';
import { PrimaryButton } from './PrimaryButton';

interface ComingSoonModalProps {
  isOpen: boolean;
  featureName: string | null;
  onClose: () => void;
}

export function ComingSoonModal({ isOpen, featureName, onClose }: ComingSoonModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={featureName || 'Upcoming Module'}
      subtitle="Scheduled for a future stage of CareerPath by TechnoKraft"
      maxWidthClass="max-w-md"
      footer={
        <PrimaryButton type="button" fullWidth={false} onClick={onClose}>
          Got It
        </PrimaryButton>
      }
    >
      <div className="flex flex-col items-center text-center py-3 space-y-3">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-200/70 text-indigo-600">
          <Clock className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-slate-900">
            {featureName || 'This feature'} is coming soon
          </p>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Our placement engineering team is preparing this module for upcoming portal updates.
            You can continue using Dashboard, Jobs, and My Applications right now.
          </p>
        </div>
      </div>
    </Modal>
  );
}
