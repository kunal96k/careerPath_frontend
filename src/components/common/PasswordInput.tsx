import React, { useId, useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { FormError } from './FormError';

interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label: string;
  requiredField?: boolean;
  error?: string;
  hint?: string;
  showLeftIcon?: boolean;
  compactLg?: boolean;
}

export function PasswordInput({
  label,
  requiredField = false,
  error,
  hint,
  showLeftIcon = true,
  compactLg = false,
  id: providedId,
  className = '',
  ...rest
}: PasswordInputProps) {
  const generatedId = useId();
  const inputId = providedId ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const [visible, setVisible] = useState(false);

  return (
    <div className={compactLg ? 'space-y-1.5 lg:space-y-1' : 'space-y-1.5'}>
      <label
        htmlFor={inputId}
        className={`block font-medium text-slate-800 leading-snug ${
          compactLg ? 'text-sm lg:text-xs xl:text-[13px]' : 'text-sm'
        }`}
      >
        <span>{label}</span>
        {requiredField && (
          <span className="ml-0.5 text-rose-500" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="relative flex items-center">
        {showLeftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 text-slate-400 flex items-center"
            aria-hidden="true"
          >
            <Lock className="h-4 w-4" />
          </span>
        )}

        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          aria-required={requiredField ? 'true' : undefined}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={`w-full ${
            compactLg ? 'min-h-[44px] lg:min-h-[38px]' : 'min-h-[44px]'
          } rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-2 pr-11 ${
            showLeftIcon ? 'pl-10' : 'pl-3.5'
          } ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
              : 'border-slate-200 hover:border-slate-300 focus:border-indigo-600 focus:ring-indigo-500/20'
          } ${className}`}
          {...rest}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-1.5 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {error ? (
        <FormError id={errorId} message={error} />
      ) : (
        hint && (
          <p id={hintId} className="text-xs text-slate-500 leading-relaxed">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
