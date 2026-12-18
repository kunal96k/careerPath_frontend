import React, { useLayoutEffect, useRef } from 'react';
import {
  containsUnsafeHtmlOrScript,
  countLines,
  countWords,
} from '../../utils/inputSecurity';

interface AutoResizeTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows'> {
  id: string;
  label: string;
  requiredMark?: boolean;
  optionalLabel?: string;
  value: string;
  onValueChange: (value: string) => void;
  minRows?: number;
  maxWords?: number;
  maxLines?: number;
  helperText?: string;
  error?: string;
}

/**
 * Multi-line textarea that automatically expands to fit its content (eliminating cramped
 * inner scrollbars), displays a live word/line counter, and flags word-limit or unsafe
 * HTML/script input immediately.
 */
export function AutoResizeTextarea({
  id,
  label,
  requiredMark = false,
  optionalLabel,
  value,
  onValueChange,
  minRows = 3,
  maxWords,
  maxLines,
  helperText,
  error,
  className = '',
  ...rest
}: AutoResizeTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value, minRows]);

  const wordCount = countWords(value);
  const lineCount = countLines(value);
  const overWordLimit = typeof maxWords === 'number' && wordCount > maxWords;
  const overLineLimit = typeof maxLines === 'number' && lineCount > maxLines;
  const nearWordLimit =
    typeof maxWords === 'number' && !overWordLimit && wordCount >= Math.floor(maxWords * 0.85);
  const hasUnsafeInput = containsUnsafeHtmlOrScript(value);

  const liveError =
    error ||
    (hasUnsafeInput
      ? `${label} cannot contain HTML tags, scripts, or unsafe characters.`
      : overWordLimit
        ? `Maximum ${maxWords} words allowed (currently ${wordCount}).`
        : overLineLimit
          ? `Maximum ${maxLines} lines allowed (currently ${lineCount}).`
          : undefined);

  const hasError = Boolean(liveError);

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-semibold text-slate-700">
          {label}
          {requiredMark && <span className="ml-0.5 text-rose-500">*</span>}
          {optionalLabel && (
            <span className="ml-1 font-normal text-slate-400">({optionalLabel})</span>
          )}
        </label>

        {typeof maxWords === 'number' && (
          <span
            className={`font-mono text-[11px] tabular-nums shrink-0 ${
              overWordLimit
                ? 'font-semibold text-rose-600'
                : nearWordLimit
                  ? 'font-medium text-amber-600'
                  : 'text-slate-400'
            }`}
            aria-live="polite"
          >
            {wordCount} / {maxWords} words
          </span>
        )}
      </div>

      <textarea
        ref={textareaRef}
        id={id}
        rows={minRows}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        aria-invalid={hasError}
        aria-describedby={liveError ? `${id}-error` : helperText ? `${id}-hint` : undefined}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none overflow-hidden ${
          hasError
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-slate-200 focus:border-indigo-600 focus:ring-indigo-500/20'
        } ${className}`}
        {...rest}
      />

      {liveError ? (
        <p id={`${id}-error`} className="text-xs text-rose-600 font-medium" role="alert">
          {liveError}
        </p>
      ) : helperText ? (
        <p id={`${id}-hint`} className="text-[11px] text-slate-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
