import React, { useEffect, useId, useState } from 'react';
import { AlertCircle, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../hooks/useNotification';
import { authApi } from '../../utils/authApi';
import {
  validateChangePasswordFields,
  type ChangePasswordErrors,
} from '../../utils/validation';
import { Modal } from '../common/Modal';
import { PasswordInput } from '../common/PasswordInput';
import { PasswordStrengthMeter } from '../common/PasswordStrengthMeter';
import { PrimaryButton } from '../common/PrimaryButton';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const formId = useId();
  const notify = useNotification();
  const { authenticatedUser, studentToken, adminToken, setActiveSessionCount } = useAuth();
  const activeToken = authenticatedUser?.role === 'admin' ? adminToken : studentToken;

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ChangePasswordErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFieldErrors({});
      setServerError(null);
      setSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validateChangePasswordFields({
      oldPassword,
      newPassword,
      confirmPassword,
    });
    setFieldErrors(validationErrors);
    setServerError(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.changePassword(
        {
          oldPassword,
          newPassword,
          confirmPassword,
        },
        activeToken
      );
      if (typeof response.activeSessionCount === 'number') {
        setActiveSessionCount(response.activeSessionCount);
      }
      notify.success({
        title: 'Password Updated',
        message: response.message,
      });
      onClose();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to update your password. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const accountRoleLabel =
    authenticatedUser?.role === 'admin' ? 'Placement Cell Admin Account' : 'CareerPath Account';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Password"
      subtitle={`Update the password for your ${accountRoleLabel}`}
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            disabled={submitting}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="submit"
            form={formId}
            variant="brand"
            fullWidth={false}
            isLoading={submitting}
            leftIcon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
            className="w-full sm:w-auto"
          >
            {submitting ? 'Updating...' : 'Update Password'}
          </PrimaryButton>
        </div>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/70 px-3.5 py-2.5 text-xs text-blue-900">
          <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Updating your password keeps this device signed in and automatically signs out any other
            active sessions.
          </span>
        </div>

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
          >
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <PasswordInput
          label="Old Password"
          requiredField
          autoComplete="current-password"
          placeholder="Enter your current password"
          value={oldPassword}
          disabled={submitting}
          onChange={(e) => {
            setOldPassword(e.target.value);
            if (fieldErrors.oldPassword) {
              setFieldErrors((prev) => ({ ...prev, oldPassword: undefined }));
            }
            if (serverError) setServerError(null);
          }}
          error={fieldErrors.oldPassword}
        />

        <div className="space-y-2">
          <PasswordInput
            label="New Password"
            requiredField
            autoComplete="new-password"
            placeholder="Minimum 8 characters with letters & numbers"
            value={newPassword}
            disabled={submitting}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (fieldErrors.newPassword || fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({
                  ...prev,
                  newPassword: undefined,
                  confirmPassword: undefined,
                }));
              }
              if (serverError) setServerError(null);
            }}
            error={fieldErrors.newPassword}
          />
          <PasswordStrengthMeter password={newPassword} />
        </div>

        <PasswordInput
          label="Confirm Password"
          requiredField
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={confirmPassword}
          disabled={submitting}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }
            if (serverError) setServerError(null);
          }}
          error={fieldErrors.confirmPassword}
        />
      </form>
    </Modal>
  );
}
