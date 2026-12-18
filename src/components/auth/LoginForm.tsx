import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../hooks/useNotification';
import { authApi } from '../../utils/authApi';
import { LOGIN_MODE_COPY, type LoginMode } from '../../utils/authService';
import { normalizeCaptchaInput } from '../../utils/captcha';
import { validateLoginForm, type LoginErrors } from '../../utils/validation';
import { FormInput } from '../common/FormInput';
import { PasswordInput } from '../common/PasswordInput';
import { PrimaryButton } from '../common/PrimaryButton';
import { AuthBranding } from './AuthBranding';
import { AuthStatusBanner, type AuthBannerState } from './AuthStatusBanner';
import { CaptchaField } from './CaptchaField';
import { LoginModeSwitcher } from './LoginModeSwitcher';
import { useBackendCaptcha } from './useBackendCaptcha';

interface LoginFormProps {
  mode: LoginMode;
  onModeChange: (mode: LoginMode) => void;
  onForgotPassword: () => void;
}

export function LoginForm({ mode, onModeChange, onForgotPassword }: LoginFormProps) {
  const navigate = useNavigate();
  const notify = useNotification();
  const { applyAuthSession } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [statusBanner, setStatusBanner] = useState<AuthBannerState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const captcha = useBackendCaptcha();

  const copy = LOGIN_MODE_COPY[mode];
  const isMissingRequiredFields = !email.trim() || !password;

  const handleModeChange = (nextMode: LoginMode) => {
    if (nextMode === mode) return;
    onModeChange(nextMode);
    setErrors({});
    setStatusBanner(null);
    void captcha.refresh();
  };

  const handleEmailBlur = () => {
    if (!email.trim()) return;
    const { email: emailErr } = validateLoginForm(
      { email, password: password || 'placeholder' },
      mode
    );
    setErrors((prev) => ({ ...prev, email: emailErr }));
  };

  const handlePasswordBlur = () => {
    if (!password) return;
    const { password: pwdErr } = validateLoginForm(
      {
        email: email.trim() || 'user@example.com',
        password,
      },
      mode
    );
    setErrors((prev) => ({ ...prev, password: pwdErr }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusBanner(null);

    if (!captcha.challenge && !captcha.loading) {
      void captcha.refresh();
    }

    const nextErrors = validateLoginForm({ email, password }, mode);
    const captchaResult = captcha.validateFormat();
    setErrors(nextErrors);

    const hasFieldErrors = Object.keys(nextErrors).length > 0;
    if (hasFieldErrors || !captchaResult.valid || !captcha.challenge) {
      const warningMessage = hasFieldErrors
        ? 'Please enter a valid email address, password, and security code to continue.'
        : captchaResult.error || 'Please enter the security code shown on screen.';
      setStatusBanner({
        type: 'error',
        title: hasFieldErrors ? 'Check Your Credentials' : 'Security Verification Required',
        message: warningMessage,
      });
      notify.warning({
        title: hasFieldErrors ? 'Check Your Credentials' : 'Security Verification Required',
        message: warningMessage,
      });
      return;
    }

    setSubmitting(true);
    try {
      const session = await authApi.login({
        email: email.trim().toLowerCase(),
        password,
        selectedMode: mode,
        captchaId: captcha.challenge.captchaId,
        captchaCode: normalizeCaptchaInput(captcha.input, captcha.codeLength),
      });

      applyAuthSession(session, rememberMe);

      const successMessage = `Signed in successfully as ${session.user.fullName || session.user.email} (${session.activeSessionCount}/${session.maxSessionsPerUser} devices).`;
      const successTitle = session.user.role === 'ADMIN' ? 'Admin Login Successful' : 'Login Successful';
      setStatusBanner({
        type: 'success',
        title: successTitle,
        message: `${successMessage} Redirecting to your portal...`,
      });
      notify.success({
        title: successTitle,
        message: successMessage,
      });

      navigate(
        session.redirectTo || (session.user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'),
        { replace: true }
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Invalid email address or password. Please check your credentials and try again.';
      const isCaptchaFailure = /security verification|captcha/i.test(message);
      const isAccountLocked = /currently locked|account is locked|has been locked|unlock your account/i.test(message);
      const isRateLimited = /too many authentication requests|wait \d+ second|rate limit/i.test(message);
      const isEmailFailure = /no account exists|does not exist|not authorized|valid email|must sign in through admin/i.test(message);
      const isPasswordFailure = /incorrect.*password|invalid.*credentials|attempts? remaining/i.test(message);
      const isOtpUnverified = /verify your email/i.test(message);

      await captcha.refresh(!isCaptchaFailure);
      if (isCaptchaFailure) {
        captcha.setError(message);
      } else if (isEmailFailure) {
        setErrors((prev) => ({ ...prev, email: message }));
      } else if (isPasswordFailure) {
        setErrors((prev) => ({ ...prev, password: message }));
      }

      const displayMessage = isCaptchaFailure || isAccountLocked || isRateLimited
        ? message
        : `${message} A fresh verification code has been generated below.`;
      const title = isCaptchaFailure
        ? 'Security Verification Failed'
        : isAccountLocked
          ? 'Account Locked'
          : isRateLimited
            ? 'Too Many Requests'
            : isOtpUnverified
              ? 'Email Verification Required'
              : isEmailFailure
                ? 'Account Not Found'
                : isPasswordFailure
                  ? 'Incorrect Credentials'
                  : 'Sign In Failed';

      setStatusBanner({
        type: 'error',
        title,
        message: displayMessage,
        actionLabel: isOtpUnverified ? 'Verify Email OTP ->' : undefined,
        actionTo: isOtpUnverified ? '/verify-email' : undefined,
      });
      notify.error({
        title,
        message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5 lg:space-y-3.5 xl:space-y-4">
      {/* Compact Brand Header on Mobile & Tablet */}
      <div className="lg:hidden pb-2 border-b border-slate-100">
        <AuthBranding compact showInstitute />
      </div>

      {/* Unified Student / Admin Mode Switcher */}
      <LoginModeSwitcher mode={mode} onChange={handleModeChange} disabled={submitting} />

      {/* Dynamic Heading & Subtitle */}
      <div className="space-y-1 sm:space-y-1.5 lg:space-y-1">
        <h1 className="font-display text-xl sm:text-[26px] lg:text-[23px] font-bold tracking-tight text-[#172554]">
          {copy.heading}
        </h1>
        <p className="text-[13px] sm:text-sm lg:text-[13px] text-slate-600 leading-relaxed lg:leading-snug">{copy.subtitle}</p>
      </div>

      {/* Credentials Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5 sm:space-y-4 lg:space-y-2.5 xl:space-y-3">
        <AuthStatusBanner banner={statusBanner} />

        <FormInput
          compactLg
          label={copy.emailLabel}
          name="email"
          type={mode === 'admin' ? 'text' : 'email'}
          inputMode={mode === 'admin' ? 'text' : 'email'}
          autoComplete={mode === 'admin' ? 'username' : 'email'}
          maxLength={120}
          requiredField
          placeholder={copy.emailPlaceholder}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            if (statusBanner) setStatusBanner(null);
          }}
          onBlur={handleEmailBlur}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <PasswordInput
          compactLg
          label="Password"
          name="password"
          autoComplete="current-password"
          maxLength={128}
          requiredField
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            if (statusBanner) setStatusBanner(null);
          }}
          onBlur={handlePasswordBlur}
          error={errors.password}
        />

        <div className="flex items-center justify-between gap-2 pt-0.5 lg:pt-0">
          <label className="inline-flex items-center gap-2 min-h-[40px] lg:min-h-[32px] text-sm text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#2563EB] accent-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/30 cursor-pointer"
            />
            <span>Remember me</span>
          </label>

          {mode === 'student' && (
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline underline-offset-2 whitespace-nowrap py-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md"
            >
              Forgot password?
            </button>
          )}
        </div>

        <CaptchaField
          challenge={captcha.challenge}
          loading={captcha.loading}
          loadError={captcha.loadError}
          value={captcha.input}
          onChange={(next) => {
            captcha.setInput(next);
            if (statusBanner) setStatusBanner(null);
          }}
          onRefresh={() => {
            void captcha.refresh();
          }}
          error={captcha.error}
          disabled={submitting}
        />

        <PrimaryButton
          type="submit"
          variant="brand"
          isLoading={submitting}
          disabled={isMissingRequiredFields || submitting}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          {copy.submitLabel}
        </PrimaryButton>
      </form>

      {/* Contextual Footer Note */}
      <div className="pt-2 border-t border-slate-100 text-center text-sm text-slate-600">
        {mode === 'student' ? (
          <p>
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline underline-offset-2"
            >
              Create Account
            </Link>
          </p>
        ) : (
          <p className="text-xs sm:text-sm text-slate-500">
            Placement administrator credentials only. Account registration is disabled for admin access.
          </p>
        )}
      </div>
    </div>
  );
}
