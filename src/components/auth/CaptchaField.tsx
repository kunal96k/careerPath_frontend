import { useId, useState } from 'react';
import { RefreshCw, ShieldCheck, X } from 'lucide-react';
import {
  DEFAULT_CAPTCHA_LENGTH,
  normalizeCaptchaInput,
  type BackendCaptchaChallenge,
} from '../../utils/captcha';
import { FormError } from '../common/FormError';

interface CaptchaFieldProps {
  challenge: BackendCaptchaChallenge | null;
  loading?: boolean;
  loadError?: string;
  value: string;
  onChange: (value: string) => void;
  onRefresh: () => void;
  error?: string;
  disabled?: boolean;
  label?: string;
}

export function CaptchaField({
  challenge,
  loading = false,
  loadError,
  value,
  onChange,
  onRefresh,
  error,
  disabled = false,
  label = 'Security Verification',
}: CaptchaFieldProps) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [refreshSpin, setRefreshSpin] = useState(false);

  const codeLength = challenge?.codeLength ?? DEFAULT_CAPTCHA_LENGTH;
  const safeImageUrl =
    challenge?.imageDataUrl && challenge.imageDataUrl.startsWith('data:image/png;base64,')
      ? challenge.imageDataUrl
      : '';
  const isCompleteLength = Boolean(challenge && value.length >= codeLength);

  const handleRefreshClick = () => {
    if (disabled || loading) return;
    setRefreshSpin(true);
    onRefresh();
    window.setTimeout(() => setRefreshSpin(false), 320);
  };

  return (
    <div
      data-testid="captcha-field"
      data-captcha-id={challenge?.captchaId ?? ''}
      className="space-y-1.5 lg:space-y-1"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="block text-sm lg:text-xs xl:text-[13px] font-medium text-slate-800 leading-snug"
        >
          <span>{label}</span>
          <span className="ml-0.5 text-rose-500" aria-hidden="true">
            *
          </span>
        </label>

        <span className="text-[11px] font-medium text-slate-500 tabular-nums shrink-0">
          {value.length}/{codeLength} chars
          <span className="hidden sm:inline"> · Case-insensitive</span>
        </span>
      </div>

      {/* Challenge Strip + Code Input */}
      <div
        className={`rounded-xl border p-2.5 sm:p-2 transition-colors ${
          error || loadError
            ? 'border-rose-300 bg-rose-50/50'
            : isCompleteLength
              ? 'border-[#2563EB]/40 bg-blue-50/35'
              : 'border-slate-200 bg-slate-50/75'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          {/* Server-Generated Challenge Image + Refresh Button */}
          <div className="flex items-center gap-1.5 sm:shrink-0">
            <div className="relative flex-1 sm:flex-none sm:w-[168px] lg:w-[164px] xl:w-[180px] h-[44px] sm:h-[42px] lg:h-[40px] overflow-hidden rounded-lg border border-slate-300/90 bg-[#F8FAFC] flex items-center justify-center select-none shadow-2xs">
              {loading && !safeImageUrl ? (
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#2563EB]" aria-hidden="true" />
                  <span>Loading code...</span>
                </div>
              ) : safeImageUrl ? (
                <img
                  src={safeImageUrl}
                  alt="Server-generated CAPTCHA security code"
                  draggable={false}
                  data-testid="captcha-image"
                  className={`block h-full w-full object-contain transition-opacity ${
                    loading ? 'opacity-55' : 'opacity-100'
                  }`}
                />
              ) : (
                <button
                  type="button"
                  onClick={handleRefreshClick}
                  className="text-[11px] font-semibold text-[#2563EB] hover:underline px-2 py-1 cursor-pointer"
                >
                  Tap to load code
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleRefreshClick}
              disabled={disabled || loading}
              aria-label="Refresh security code"
              title="Request a new security code from server"
              data-testid="captcha-refresh-btn"
              className="inline-flex h-[44px] w-[44px] sm:h-[42px] sm:w-[42px] lg:h-[40px] lg:w-[40px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 shadow-2xs hover:bg-slate-100 hover:text-[#172554] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
            >
              <RefreshCw
                className={`h-4 w-4 transition-transform duration-300 ${
                  refreshSpin || loading ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Code Input */}
          <div className="relative flex-1 min-w-0 flex items-center">
            <span
              className={`pointer-events-none absolute left-3 flex items-center ${
                isCompleteLength ? 'text-[#2563EB]' : 'text-slate-400'
              }`}
              aria-hidden="true"
            >
              <ShieldCheck className="h-4 w-4" />
            </span>

            <input
              id={inputId}
              name="captcha"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={codeLength}
              disabled={disabled || !challenge}
              aria-required="true"
              aria-invalid={error || loadError ? 'true' : 'false'}
              aria-describedby={error || loadError ? errorId : undefined}
              data-testid="captcha-input"
              placeholder={loading && !challenge ? 'Loading challenge...' : 'Enter security code'}
              value={value}
              onChange={(e) => onChange(normalizeCaptchaInput(e.target.value, codeLength))}
              className={`w-full h-[44px] sm:h-[42px] lg:h-[40px] rounded-lg border pl-9 pr-8 text-sm font-mono font-semibold tracking-[0.2em] uppercase bg-white text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                error || loadError
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : isCompleteLength
                    ? 'border-[#2563EB]/60 focus:border-[#2563EB] focus:ring-[#2563EB]/20'
                    : 'border-slate-300 hover:border-slate-400 focus:border-[#2563EB] focus:ring-[#2563EB]/20'
              }`}
            />

            {value.length > 0 && !disabled && (
              <button
                type="button"
                onClick={() => onChange('')}
                aria-label="Clear security code"
                className="absolute right-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {(error || loadError) && <FormError id={errorId} message={error || loadError || ''} />}
    </div>
  );
}
