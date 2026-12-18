import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { ActiveSessionsPanel } from './ActiveSessionsPanel';

interface ActiveSessionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ActiveSessionsModal({ isOpen, onClose }: ActiveSessionsModalProps) {
  const { maxSessionsPerUser } = useAuth();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Active Device Sessions"
      subtitle={`Up to ${maxSessionsPerUser} concurrent device sessions allowed per account.`}
      maxWidthClass="max-w-xl"
      footer={
        <div className="w-full flex justify-end">
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            onClick={onClose}
            className="text-xs"
          >
            Done
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/70 px-3.5 py-2.5 text-blue-900">
          <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Signing in beyond <strong>{maxSessionsPerUser} devices</strong> automatically signs out your oldest inactive session.
          </span>
        </div>

        <ActiveSessionsPanel
          isActive={isOpen}
          onAfterFullSignOut={onClose}
        />
      </div>
    </Modal>
  );
}
