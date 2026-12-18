import type { ProfileCertification } from '../../../data/studentProfileMockData';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { CertificationForm } from '../forms/CertificationForm';

interface CertificationModalProps {
  isOpen: boolean;
  editingRecord: ProfileCertification | null;
  onSave: (data: Omit<ProfileCertification, 'id'> & { certificateFile?: File }) => void;
  onClose: () => void;
}

export function CertificationModal({
  isOpen,
  editingRecord,
  onSave,
  onClose,
}: CertificationModalProps) {
  const formId = 'certification-modal-form';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingRecord ? 'Edit Certification' : 'Add Certification'}
      subtitle="Add verified training institute or industry certifications."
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
            {editingRecord ? 'Save Changes' : 'Add Certification'}
          </PrimaryButton>
        </div>
      }
    >
      {isOpen && (
        <CertificationForm
          key={editingRecord?.id ?? 'new-cert'}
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
