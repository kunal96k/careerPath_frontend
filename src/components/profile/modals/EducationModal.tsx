import type { EducationRecord } from '../../../data/studentProfileMockData';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { EducationForm } from '../forms/EducationForm';

interface EducationModalProps {
  isOpen: boolean;
  editingRecord: EducationRecord | null;
  onSave: (data: Omit<EducationRecord, 'id'>) => void;
  onClose: () => void;
}

export function EducationModal({
  isOpen,
  editingRecord,
  onSave,
  onClose,
}: EducationModalProps) {
  const formId = 'education-modal-form';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingRecord ? 'Edit Education' : 'Add Education'}
      subtitle="Keep your academic qualifications accurate for placement eligibility checks."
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
            Save Changes
          </PrimaryButton>
        </div>
      }
    >
      {isOpen && (
        <EducationForm
          key={editingRecord?.id ?? 'new-edu'}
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
