import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../hooks/useNotification';
import { authApi } from '../../utils/authApi';
import { normalizeCaptchaInput } from '../../utils/captcha';
import { filterDigitsOnly, sanitizePlainText } from '../../utils/inputSecurity';
import { validateSignupForm, type SignupErrors } from '../../utils/validation';
import { FormError } from '../common/FormError';
import { FormInput } from '../common/FormInput';
import { PasswordInput } from '../common/PasswordInput';
import { PasswordStrengthMeter } from '../common/PasswordStrengthMeter';
import { PrimaryButton } from '../common/PrimaryButton';
import { AuthBranding } from './AuthBranding';
import { AuthStatusBanner, type AuthBannerState } from './AuthStatusBanner';
import { CaptchaField } from './CaptchaField';
import { useBackendCaptcha } from './useBackendCaptcha';

export function SignupForm() {
  const navigate = useNavigate();
  const notify = useNotification();
  const { pendingSignup, setPendingSignup, setLastSignedInEmail } = useAuth();

  const [fullName, setFullName] = useState(pendingSignup?.fullName ?? '');
  const [email, setEmail] = useState(pendingSignup?.email ?? '');
  const [mobile, setMobile] = useState(pendingSignup?.mobile ?? '');
  const [isExistingTechnoKraftStudent, setIsExistingTechnoKraftStudent] = useState<boolean>(
    pendingSignup?.isExistingTechnoKraftStudent ?? false
  );
  const [technoKraftCourse, setTechnoKraftCourse] = useState(
    pendingSignup?.technoKraftCourse ?? ''
  );
  const [technoKraftCompletionDate, setTechnoKraftCompletionDate] = useState(
    pendingSignup?.technoKraftCompletionDate ?? ''
  );
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [statusBanner, setStatusBanner] = useState<AuthBannerState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const captcha = useBackendCaptcha();

  const handleConfirmChange = (value: string) => {
    setConfirmPassword(value);
    if (value && password && value !== password) {
      setErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match.' }));
    } else if (errors.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
    }
  };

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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusBanner(null);

    if (!captcha.challenge && !captcha.loading) {
      void captcha.refresh();
    }

    const nextErrors = validateSignupForm({
      fullName,
      email,
      mobile,
      isExistingTechnoKraftStudent,
      technoKraftCourse,
      technoKraftCompletionDate,
      password,
      confirmPassword,
      acceptTerms,
    });
    const captchaResult = captcha.validateFormat();
    setErrors(nextErrors);

    const hasFieldErrors = Object.keys(nextErrors).length > 0;
    if (hasFieldErrors || !captchaResult.valid || !captcha.challenge) {
      const warningMsg = hasFieldErrors
        ? 'Please complete all highlighted fields and security verification before creating your account.'
        : captchaResult.error || 'Please enter the security code shown on screen.';
      setStatusBanner({
        type: 'error',
        title: hasFieldErrors ? 'Incomplete Registration' : 'Security Verification Required',
        message: warningMsg,
      });
      notify.warning({
        title: hasFieldErrors ? 'Incomplete Registration' : 'Security Verification Required',
        message: warningMsg,
      });
      return;
    }

    setSubmitting(true);
    try {
      const normalizedEmail = sanitizePlainText(email).toLowerCase();
      const trimmedFullName = sanitizePlainText(fullName);
      const cleanedMobile = filterDigitsOnly(mobile, 12);
      const cleanedCourse = isExistingTechnoKraftStudent
        ? sanitizePlainText(technoKraftCourse)
        : '';
      const cleanedCompletionDate = isExistingTechnoKraftStudent
        ? technoKraftCompletionDate.trim()
        : '';

      const otpResponse = await authApi.signupStudent({
        fullName: trimmedFullName,
        email: normalizedEmail,
        mobile: cleanedMobile,
        password,
        isExistingTechnoKraftStudent,
        technoKraftCourse: cleanedCourse,
        technoKraftCompletionDate: cleanedCompletionDate,
        captchaId: captcha.challenge.captchaId,
        captchaCode: normalizeCaptchaInput(captcha.input, captcha.codeLength),
      });

      setPendingSignup({
        fullName: trimmedFullName,
        email: normalizedEmail,
        mobile: cleanedMobile,
        isExistingTechnoKraftStudent,
        technoKraftCourse: cleanedCourse,
        technoKraftCompletionDate: cleanedCompletionDate,
      });
      setLastSignedInEmail(normalizedEmail);
      const sentMsg =
        otpResponse.message ||
        `We sent a 6-digit verification code to ${normalizedEmail}.`;
      setStatusBanner({
        type: 'success',
        title: 'Verification Code Sent',
        message: sentMsg,
      });
      notify.success({
        title: 'Verification Code Sent',
        message: sentMsg,
      });
      navigate('/verify-email', { replace: true });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to create your student account. Please try again.';
      const isCaptchaFailure = /security verification|captcha/i.test(message);
      const isEmailConflict = /already exists|cannot be created|email/i.test(message);
      await captcha.refresh(!isCaptchaFailure);
      if (isCaptchaFailure) {
        captcha.setError(message);
      } else if (isEmailConflict) {
        setErrors((prev) => ({ ...prev, email: message }));
      }
      setStatusBanner({
        type: 'error',
        title: isCaptchaFailure ? 'Security Verification Failed' : 'Registration Failed',
        message: isCaptchaFailure
          ? message
          : `${message} A fresh verification code has been generated below.`,
      });
      notify.error({
        title: isCaptchaFailure ? 'Security Verification Failed' : 'Registration Failed',
        message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5 lg:space-y-2.5 xl:space-y-3">
      <div className="lg:hidden pb-2 border-b border-slate-100">
        <AuthBranding compact showInstitute />
      </div>

      <div className="space-y-1 lg:space-y-0.5">
        <h1 className="font-display text-xl sm:text-[26px] lg:text-[22px] xl:text-2xl font-bold tracking-tight text-[#172554]">
          Create Your Account
        </h1>
        <p className="text-[13px] sm:text-sm lg:text-xs xl:text-[13px] text-slate-600 lg:leading-snug">
          Create your account to explore and apply for placement opportunities. Placement Administrators sign in directly with admin credentials.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5 sm:space-y-4 lg:space-y-2 xl:space-y-2.5">
        <AuthStatusBanner banner={statusBanner} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 lg:gap-2.5">
          <FormInput
            compactLg
            label="Full Name"
            name="fullName"
            type="text"
            maxLength={80}
            autoComplete="name"
            requiredField
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            error={errors.fullName}
            leftIcon={<User className="h-4 w-4" />}
          />

          <FormInput
            compactLg
            label="Mobile Number"
            name="mobile"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={12}
            autoComplete="tel"
            requiredField
            placeholder="Enter mobile number"
            value={mobile}
            onChange={(e) => {
              setMobile(filterDigitsOnly(e.target.value, 12));
              if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: undefined }));
            }}
            error={errors.mobile}
            leftIcon={<Phone className="h-4 w-4" />}
          />
        </div>

        <FormInput
          compactLg
          label="Email Address"
          name="email"
          type="email"
          maxLength={100}
          autoComplete="email"
          requiredField
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        {/* TechnoKraft Institute Question */}
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5 lg:p-2.5 space-y-3 lg:space-y-1.5">
          <fieldset className="space-y-2 lg:space-y-1.5">
            <legend className="block text-sm lg:text-xs xl:text-[13px] font-medium text-slate-700">
              Are you an existing TechnoKraft Institute student?
              <span className="ml-0.5 text-rose-500" aria-hidden="true">
                *
              </span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-2">
              <label
                htmlFor="signup-tk-yes"
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 lg:py-1.5 text-xs sm:text-sm lg:text-xs xl:text-[13px] cursor-pointer transition-colors ${
                  isExistingTechnoKraftStudent
                    ? 'border-[#2563EB] bg-blue-50/70 text-[#172554] font-semibold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  id="signup-tk-yes"
                  type="radio"
                  name="signupExistingTechnoKraft"
                  checked={isExistingTechnoKraftStudent}
                  onChange={() => setIsExistingTechnoKraftStudent(true)}
                  className="h-4 w-4 text-[#2563EB] accent-[#2563EB]"
                />
                <span>Yes, existing student</span>
              </label>

              <label
                htmlFor="signup-tk-no"
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 lg:py-1.5 text-xs sm:text-sm lg:text-xs xl:text-[13px] cursor-pointer transition-colors ${
                  !isExistingTechnoKraftStudent
                    ? 'border-[#2563EB] bg-blue-50/70 text-[#172554] font-semibold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  id="signup-tk-no"
                  type="radio"
                  name="signupExistingTechnoKraft"
                  checked={!isExistingTechnoKraftStudent}
                  onChange={() => {
                    setIsExistingTechnoKraftStudent(false);
                    setErrors((prev) => ({
                      ...prev,
                      technoKraftCourse: undefined,
                      technoKraftCompletionDate: undefined,
                    }));
                  }}
                  className="h-4 w-4 text-[#2563EB] accent-[#2563EB]"
                />
                <span>No, skip this</span>
              </label>
            </div>
          </fieldset>

          {isExistingTechnoKraftStudent && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 lg:gap-2.5 pt-1 lg:pt-0.5">
              <FormInput
                compactLg
                label="Course"
                name="technoKraftCourse"
                type="text"
                maxLength={100}
                requiredField
                placeholder="e.g., Full-Stack Engineering"
                value={technoKraftCourse}
                onChange={(e) => {
                  setTechnoKraftCourse(e.target.value);
                  if (errors.technoKraftCourse) {
                    setErrors((prev) => ({ ...prev, technoKraftCourse: undefined }));
                  }
                }}
                error={errors.technoKraftCourse}
                leftIcon={<BookOpen className="h-4 w-4" />}
              />

              <FormInput
                compactLg
                label="Completion Date"
                name="technoKraftCompletionDate"
                type="date"
                requiredField
                value={technoKraftCompletionDate}
                onChange={(e) => {
                  setTechnoKraftCompletionDate(e.target.value);
                  if (errors.technoKraftCompletionDate) {
                    setErrors((prev) => ({ ...prev, technoKraftCompletionDate: undefined }));
                  }
                }}
                error={errors.technoKraftCompletionDate}
                leftIcon={<Calendar className="h-4 w-4" />}
              />
            </div>
          )}
        </div>

        <div className="space-y-2.5 lg:space-y-1.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 lg:gap-2.5">
            <PasswordInput
              compactLg
              label="Password"
              name="password"
              autoComplete="new-password"
              requiredField
              placeholder="Create password"
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              error={errors.password}
            />

            <PasswordInput
              compactLg
              label="Confirm Password"
              name="confirmPassword"
              autoComplete="new-password"
              requiredField
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => handleConfirmChange(e.target.value)}
              error={errors.confirmPassword}
            />
          </div>

          <PasswordStrengthMeter password={password} />
        </div>

        <div className="space-y-1.5 pt-0.5 lg:pt-0">
          <label className="flex items-start gap-2.5 text-sm lg:text-xs xl:text-[13px] text-slate-600 cursor-pointer select-none leading-snug">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => {
                setAcceptTerms(e.target.checked);
                if (errors.acceptTerms) {
                  setErrors((prev) => ({ ...prev, acceptTerms: undefined }));
                }
              }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#2563EB] accent-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/30 cursor-pointer"
            />
            <span>
              I agree to the{' '}
              <span className="font-medium text-slate-800">
                Terms and Conditions
              </span>{' '}
              of the Career &amp; Placement Portal.
              <span className="ml-0.5 text-rose-500" aria-hidden="true">
                *
              </span>
            </span>
          </label>
          <FormError message={errors.acceptTerms} />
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
          rightIcon={<ArrowRight className="h-4 w-4" />}
          className="lg:min-h-[42px]"
        >
          Create Account
        </PrimaryButton>
      </form>

      <div className="pt-2 lg:pt-2 border-t border-slate-100 text-center text-sm lg:text-xs xl:text-sm text-slate-600">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline underline-offset-2"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
