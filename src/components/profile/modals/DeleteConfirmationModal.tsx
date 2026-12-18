import { AlertTriangle } from 'lucide-react';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  title?: string;
  itemName: string;
  description?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmationModal({
  isOpen,
  title = 'Delete Record?',
  itemName,
  description = 'Are you sure you want to delete this record? This action removes it from your student profile immediately.',
  onConfirm,
  onCancel,
}: DeleteConfirmationModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      subtitle="Please confirm before deleting."
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onCancel}
            className="w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <button
            type="button"
            onClick={onConfirm}
            className="w-full sm:w-auto inline-flex items-center justify-center min-h-[42px] rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Delete
          </button>
        </div>
      }
    >
      <div className="space-y-3.5">
        <div className="flex items-start gap-3 rounded-xl border border-rose-200/80 bg-rose-50/70 p-3.5">
          <AlertTriangle className="h-4.5 w-4.5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 break-words">{itemName}</p>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">{description}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
