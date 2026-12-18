import type { ProfileProject } from '../../../data/studentProfileMockData';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { ProjectForm } from '../forms/ProjectForm';

interface ProjectModalProps {
  isOpen: boolean;
  editingRecord: ProfileProject | null;
  onSave: (data: Omit<ProfileProject, 'id'>) => void;
  onClose: () => void;
}

export function ProjectModal({
  isOpen,
  editingRecord,
  onSave,
  onClose,
}: ProjectModalProps) {
  const formId = 'project-modal-form';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingRecord ? 'Edit Project' : 'Add Project'}
      subtitle="Highlight academic, capstone, or personal projects built during training."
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
            {editingRecord ? 'Save Changes' : 'Add Project'}
          </PrimaryButton>
        </div>
      }
    >
      {isOpen && (
        <ProjectForm
          key={editingRecord?.id ?? 'new-proj'}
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
