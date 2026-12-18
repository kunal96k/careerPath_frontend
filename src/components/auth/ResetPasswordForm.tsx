import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { useNotification } from '../../hooks/useNotification';
import { authApi } from '../../utils/authApi';
import {
  isValidEmail,
  validateResetPasswordForm,
  type ResetPasswordErrors,
} from '../../utils/validation';
import { FormInput } from '../common/FormInput';
import { PasswordInput } from '../common/PasswordInput';
import { PasswordStrengthMeter } from '../common/PasswordStrengthMeter';
import { PrimaryButton } from '../common/PrimaryButton';
import { AuthBranding } from './AuthBranding';

export function ResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const notify = useNotification();
  const [email, setEmail] = useState(searchParams.get('email') ?? '');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ResetPasswordErrors>({});
  const [updated, setUpdated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
    if (confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: value !== confirmPassword ? 'Passwords do not match.' : undefined,
      }));
    }
  };

  const handleConfirmChange = (value: string) => {
    setConfirmPassword(value);
    if (value && password && value !== password) {
      setErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match.' }));
    } else if (errors.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const nextEmailErr = !trimmedEmail || !isValidEmail(trimmedEmail)
      ? 'Enter your registered email address.'
      : undefined;
    setEmailError(nextEmailErr);

    const nextErrors = validateResetPasswordForm({ password, confirmPassword });
    setErrors(nextErrors);

    if (nextEmailErr || Object.keys(nextErrors).length > 0) {
      notify.warning({
        title: 'Check Your Details',
        message: nextEmailErr || 'Please ensure your new password meets all criteria and matches.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.resetPassword(trimmedEmail, password);
      setUpdated(true);
      notify.success({
        title: 'Password Updated',
        message: res.message || 'Your new password has been saved. You can now sign in.',
      });
    } catch (err) {
      notify.error({
        title: 'Update Failed',
        message: err instanceof Error ? err.message : 'Unable to update password.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (updated) {
    return (
      <div className="space-y-5 lg:space-y-4">
        <div className="lg:hidden pb-2 border-b border-slate-100">
          <AuthBranding compact showInstitute />
        </div>

        <div className="pt-1 space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Password Updated
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your new password has been saved. You can now sign in to CareerPath by TechnoKraft
              with your updated credentials.
            </p>
          </div>
        </div>

        <Link
          to="/login"
          className="inline-flex w-full min-h-[46px] items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 lg:space-y-4">
      <div className="lg:hidden pb-2 border-b border-slate-100">
        <AuthBranding compact showInstitute />
      </div>

      <div className="space-y-2 lg:space-y-1.5">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl sm:text-[26px] lg:text-[23px] font-bold tracking-tight text-slate-900">
          Create a New Password
        </h1>
        <p className="text-sm lg:text-[13px] text-slate-600 leading-relaxed lg:leading-snug">
          Choose a strong password that you have not used before for your CareerPath by TechnoKraft
          account.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4 lg:space-y-2.5">
        <FormInput
          compactLg
          label="Registered Email Address"
          name="email"
          type="email"
          autoComplete="email"
          requiredField
          placeholder="Enter your registered email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(undefined);
          }}
          error={emailError}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <div className="space-y-2 lg:space-y-1.5">
          <PasswordInput
            compactLg
            label="New Password"
            name="password"
            autoComplete="new-password"
            requiredField
            placeholder="Enter a new password"
            value={password}
            onChange={(e) => handlePasswordChange(e.target.value)}
            error={errors.password}
          />
          <PasswordStrengthMeter password={password} />
        </div>

        <PasswordInput
          compactLg
          label="Confirm Password"
          name="confirmPassword"
          autoComplete="new-password"
          requiredField
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={(e) => handleConfirmChange(e.target.value)}
          error={errors.confirmPassword}
        />

        <PrimaryButton type="submit" isLoading={submitting}>
          Update Password
        </PrimaryButton>
      </form>

      <div className="pt-3 border-t border-slate-100 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 py-1.5"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Login</span>
        </Link>
      </div>
    </div>
  );
}
