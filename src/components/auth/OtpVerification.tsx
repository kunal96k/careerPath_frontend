import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, MailCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStudentProfile } from '../../context/StudentProfileContext';
import { useNotification } from '../../hooks/useNotification';
import { authApi } from '../../utils/authApi';
import {
  formatCountdown,
  maskEmailAddress,
  validateOtpCode,
} from '../../utils/validation';
import { FormError } from '../common/FormError';
import { PrimaryButton } from '../common/PrimaryButton';
import { AuthBranding } from './AuthBranding';

const OTP_LENGTH = 6;
const RESEND_COUNTDOWN_SECONDS = 60;

export function OtpVerification() {
  const navigate = useNavigate();
  const notify = useNotification();
  const {
    pendingSignup,
    lastSignedInEmail,
    defaultEmail,
    setPendingSignup,
    applyAuthSession,
  } = useAuth();
  const { initializeFromSignup } = useStudentProfile();

  const targetEmail = pendingSignup?.email || lastSignedInEmail || defaultEmail;
  const maskedEmail = maskEmailAddress(targetEmail);

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COUNTDOWN_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (verified || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft, verified]);

  const focusBox = (index: number) => {
    const el = inputRefs.current[index];
    if (el) {
      el.focus();
      el.select();
    }
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '');
    setError(null);

    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...digits];
      for (let offset = 0; offset < cleaned.length && index + offset < OTP_LENGTH; offset += 1) {
        next[index + offset] = cleaned[offset];
      }
      setDigits(next);
      focusBox(Math.min(index + cleaned.length, OTP_LENGTH - 1));
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (index < OTP_LENGTH - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
      } else if (index > 0) {
        event.preventDefault();
        const next = [...digits];
        next[index - 1] = '';
        setDigits(next);
        focusBox(index - 1);
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    setError(null);
    const next = Array(OTP_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setDigits(next);
    focusBox(Math.min(pasted.length, OTP_LENGTH - 1));
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || resending) return;
    if (!targetEmail) {
      const msg = 'No registered email address found. Please return to sign up.';
      setError(msg);
      notify.error({ title: 'Unable to Resend', message: msg });
      return;
    }

    setResending(true);
    setError(null);
    try {
      const res = await authApi.resendOtp({ email: targetEmail });
      setDigits(Array(OTP_LENGTH).fill(''));
      setSecondsLeft(res.resendCooldownSeconds || RESEND_COUNTDOWN_SECONDS);
      notify.info({
        title: 'Verification Code Resent',
        message:
          res.message || 'A new 6-digit verification code has been sent to your email address.',
      });
      focusBox(0);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to resend verification code right now. Please try again.';
      setError(message);
      notify.error({
        title: 'Resend Failed',
        message,
      });
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateOtpCode(digits);
    if (!result.valid) {
      const message = result.error ?? 'Invalid verification code.';
      setError(message);
      notify.error({
        title: 'Verification Failed',
        message,
      });
      return;
    }

    if (!targetEmail) {
      const message = 'Missing email address to verify. Please create an account first.';
      setError(message);
      notify.error({ title: 'Verification Failed', message });
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const session = await authApi.verifyOtp({
        email: targetEmail,
        otp: digits.join(''),
      });
      if (pendingSignup) {
        initializeFromSignup(pendingSignup);
      }
      setPendingSignup(null);
      applyAuthSession(session, true);
      setVerified(true);
      notify.success({
        title: 'Email Verified',
        message: `Welcome ${session.user.fullName}! Your email is verified and your account is active.`,
      });
      navigate(session.redirectTo || '/dashboard', { replace: true });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Verification failed. Please check the 6-digit code and try again.';
      setError(message);
      notify.error({
        title: 'Verification Failed',
        message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (verified) {
    return (
      <div className="space-y-5 lg:space-y-4">
        <div className="lg:hidden pb-2 border-b border-slate-100">
          <AuthBranding compact showInstitute />
        </div>

        <div className="pt-2 space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Email Verified
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your registered email{' '}
              <span className="font-semibold text-slate-900 break-all">{maskedEmail}</span> has
              been verified successfully. You can now sign in to CareerPath by TechnoKraft.
            </p>
          </div>
        </div>

        <Link
          to="/dashboard"
          className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          <span>Continue to Dashboard</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 lg:space-y-4">
      <div className="lg:hidden pb-2 border-b border-slate-100">
        <AuthBranding compact showInstitute />
      </div>

      <div className="space-y-2">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
          <MailCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900">
          Verify Your Email
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          We&apos;ve sent a verification code to your registered email address{' '}
          <span className="font-semibold text-slate-900 break-all">{maskedEmail}</span>.
        </p>
      </div>

      <form onSubmit={handleVerify} noValidate className="space-y-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-700">Enter 6-digit OTP</span>
            <span className="text-slate-400">Paste supported</span>
          </div>

          <div
            className="grid grid-cols-6 gap-1.5 sm:gap-2.5"
            role="group"
            aria-label="Six-digit verification code"
          >
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                maxLength={1}
                value={digit}
                aria-label={`Verification code digit ${index + 1} of ${OTP_LENGTH}`}
                aria-invalid={error ? 'true' : 'false'}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className={`h-11 sm:h-12 w-full rounded-xl border bg-white text-center font-mono text-base sm:text-lg font-semibold tabular-nums text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
                  error
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                    : digit
                      ? 'border-indigo-500 bg-indigo-50/25 focus:border-indigo-600 focus:ring-indigo-500/20'
                      : 'border-slate-200 hover:border-slate-300 focus:border-indigo-600 focus:ring-indigo-500/20'
                }`}
              />
            ))}
          </div>

          <FormError message={error} />
        </div>

        <PrimaryButton type="submit" isLoading={submitting}>
          Verify Email
        </PrimaryButton>
      </form>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-4 border-t border-slate-100 text-sm">
        <button
          type="button"
          onClick={handleResend}
          disabled={secondsLeft > 0 || resending}
          className="inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-[40px] font-medium text-indigo-600 hover:text-indigo-700 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed rounded-lg px-1 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span className="tabular-nums">
            {resending
              ? 'Sending OTP...'
              : secondsLeft > 0
                ? `Resend OTP (${formatCountdown(secondsLeft)})`
                : 'Resend OTP'}
          </span>
        </button>

        <Link
          to="/signup"
          className="inline-flex items-center justify-center sm:justify-end gap-1.5 min-h-[40px] font-medium text-slate-600 hover:text-slate-900 rounded-lg px-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Change Email</span>
        </Link>
      </div>
    </div>
  );
}
