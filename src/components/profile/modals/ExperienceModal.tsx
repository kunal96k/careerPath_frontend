import type { ProfileExperience } from '../../../data/studentProfileMockData';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { ExperienceForm } from '../forms/ExperienceForm';

interface ExperienceModalProps {
  isOpen: boolean;
  editingRecord: ProfileExperience | null;
  onSave: (data: Omit<ProfileExperience, 'id'>) => void;
  onClose: () => void;
}

export function ExperienceModal({
  isOpen,
  editingRecord,
  onSave,
  onClose,
}: ExperienceModalProps) {
  const formId = 'experience-modal-form';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingRecord ? 'Edit Experience' : 'Add Experience'}
      subtitle="Record internships, part-time roles, full-time work, or freelance engagements."
      maxWidthClass="max-w-xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton type="submit" form={formId} fullWidth={false} className="w-full sm:w-auto">
            {editingRecord ? 'Save Changes' : 'Add Experience'}
          </PrimaryButton>
        </div>
      }
    >
      {isOpen && (
        <ExperienceForm
          key={editingRecord?.id ?? 'new-exp'}
          formId={formId}
          initialValue={editingRecord}
          onSubmit={(data) => {
            onSave(data);
            onClose();
          }}
        />
      )}
    </Modal>
  );
}
