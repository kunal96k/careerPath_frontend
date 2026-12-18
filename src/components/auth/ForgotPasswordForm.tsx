import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { useNotification } from '../../hooks/useNotification';
import {
  GENERIC_RESET_CONFIRMATION,
  LOGIN_MODE_COPY,
  preparePasswordResetRequest,
  type LoginMode,
} from '../../utils/authService';
import { formatCountdown, validateForgotPasswordEmail } from '../../utils/validation';
import { FormInput } from '../common/FormInput';
import { PrimaryButton } from '../common/PrimaryButton';
import { AuthBranding } from './AuthBranding';

interface ForgotPasswordFormProps {
  mode?: LoginMode;
  onBackToSignIn?: () => void;
}

const RESEND_COOLDOWN_SECONDS = 30;

export function ForgotPasswordForm({
  mode = 'student',
  onBackToSignIn,
}: ForgotPasswordFormProps) {
  const notify = useNotification();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const modeCopy = LOGIN_MODE_COPY[mode];

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleEmailBlur = () => {
    if (!email.trim()) return;
    setError(validateForgotPasswordEmail(email));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const check = preparePasswordResetRequest(email);
    if (!check.ok) {
      setError(check.error);
      notify.warning({
        title: 'Invalid Email Address',
        message: check.error || 'Please enter your registered email address.',
      });
      return;
    }

    setError(undefined);
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setSent(true);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      notify.success({
        title: 'Reset Instructions Sent',
        message: 'If an account matches this email, password reset instructions have been sent.',
      });
    }, 260);
  };

  const handleResend = () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    window.setTimeout(() => {
      setResending(false);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      notify.info({
        title: 'Reset Link Resent',
        message: 'Another reset request has been processed. Check your inbox and spam folder.',
      });
    }, 250);
  };

  const renderBackAction = (variant: 'primary' | 'link') => {
    if (variant === 'primary') {
      if (onBackToSignIn) {
        return (
          <PrimaryButton
            type="button"
            variant="brand"
            onClick={onBackToSignIn}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to Sign In
          </PrimaryButton>
        );
      }

      return (
        <Link
          to="/login"
          className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Sign In</span>
        </Link>
      );
    }

    if (onBackToSignIn) {
      return (
        <button
          type="button"
          onClick={onBackToSignIn}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#172554] py-2 cursor-pointer transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Sign In</span>
        </button>
      );
    }

    return (
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#172554] py-2 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Sign In</span>
      </Link>
    );
  };

  if (sent) {
    return (
      <div className="space-y-5 lg:space-y-4">
        <div className="lg:hidden pb-2 border-b border-slate-100">
          <AuthBranding compact showInstitute />
        </div>

        <div className="space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500">
              {modeCopy.forgotHint}
            </p>
            <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#172554]">
              Check Your Email
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {GENERIC_RESET_CONFIRMATION}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {renderBackAction('primary')}

          <PrimaryButton
            type="button"
            variant="secondary"
            isLoading={resending}
            disabled={cooldown > 0}
            onClick={handleResend}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            {cooldown > 0
              ? `Resend Reset Link (${formatCountdown(cooldown)})`
              : 'Resend Reset Link'}
          </PrimaryButton>
        </div>

        <div className="pt-2 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setCooldown(0);
            }}
            className="text-xs sm:text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline underline-offset-2 py-1.5 cursor-pointer"
          >
            Use a different email address
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 lg:space-y-4">
      <div className="lg:hidden pb-2 border-b border-slate-100">
        <AuthBranding compact showInstitute />
      </div>

      <div className="space-y-2.5">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] border border-blue-100">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            {modeCopy.forgotHint}
          </p>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#172554]">
            Forgot Your Password?
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Enter your registered email address and we&apos;ll help you reset your password.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormInput
          label="Registered Email Address"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={120}
          requiredField
          placeholder={modeCopy.emailPlaceholder}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(undefined);
          }}
          onBlur={handleEmailBlur}
          error={error}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <PrimaryButton
          type="submit"
          variant="brand"
          isLoading={submitting}
          disabled={!email.trim()}
        >
          Send Reset Link
        </PrimaryButton>
      </form>

      <div className="pt-2 border-t border-slate-100 text-center">
        {renderBackAction('link')}
      </div>
    </div>
  );
}
