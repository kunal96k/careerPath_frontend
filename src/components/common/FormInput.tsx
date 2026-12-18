import React, { useId } from 'react';
import { FormError } from './FormError';

interface FormInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  requiredField?: boolean;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  compactLg?: boolean;
}

export function FormInput({
  label,
  requiredField = false,
  error,
  hint,
  leftIcon,
  compactLg = false,
  id: providedId,
  className = '',
  ...rest
}: FormInputProps) {
  const generatedId = useId();
  const inputId = providedId ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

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
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 text-slate-400 flex items-center"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          aria-required={requiredField ? 'true' : undefined}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={`w-full ${
            compactLg ? 'min-h-[44px] lg:min-h-[38px]' : 'min-h-[44px]'
          } rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-2 ${
            leftIcon ? 'pl-10 pr-3.5' : 'px-3.5'
          } ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
              : 'border-slate-200 hover:border-slate-300 focus:border-indigo-600 focus:ring-indigo-500/20'
          } ${className}`}
          {...rest}
        />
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
