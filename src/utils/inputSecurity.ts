/**
 * Input validation, word/line limits, numeric-only filtering, and XSS protection helpers.
 * Ensures user-entered fields across CareerPath stay bounded, clean, and safe against
 * HTML/script injection and unsafe URL schemes.
 */

const UNSAFE_HTML_OR_SCRIPT_PATTERNS: RegExp[] = [
  /<\s*\/?\s*[a-z!/?][^>]*>/i, // Any HTML / XML / SVG / comment tag
  /<\s*(script|iframe|frame|frameset|object|embed|applet|svg|math|img|style|link|meta|form|input|button|textarea|select|base|details|marquee|video|audio|source|template)\b/i,
  /(&#x0*3c;?|&#0*60;?|&lt;?)\s*\/?\s*(script|iframe|svg|img|style|object|embed|a)\b/i,
  /\b(?:javascript|vbscript|livescript)\s*:/i,
  /\bdata\s*:\s*(?:text\/html|text\/javascript|application\/javascript|image\/svg\+xml)/i,
  /\b(?:on[a-z]{2,20}|srcdoc|formaction|xlink:href)\s*=/i, // Inline handlers and script attributes
  /\bexpression\s*\(/i,
  /[<>]/, // Raw angle brackets in plain text fields
];

export const WORD_LIMITS = {
  roleSummary: 80,
  responsibilities: 120,
  projectDescription: 120,
  careerObjective: 100,
  achievementDescription: 80,
  applicationNote: 60,
  withdrawalReason: 60,
  addressLine: 40,
  technologies: 40,
  shortText: 20,
} as const;

export const LINE_LIMITS = {
  roleSummary: 10,
  responsibilities: 10,
  projectDescription: 10,
  careerObjective: 10,
  achievementDescription: 10,
  applicationNote: 8,
  withdrawalReason: 8,
  addressLine: 4,
  technologies: 4,
} as const;

/**
 * Counts words separated by whitespace.
 */
export function countWords(value: string): number {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Counts lines separated by newline characters.
 */
export function countLines(value: string): number {
  if (!value) return 0;
  return value.split(/\r?\n/).length;
}

/**
 * Returns true if the input contains HTML tags, script payloads, inline event handlers,
 * or dangerous URI schemes commonly used in XSS attacks.
 */
export function containsUnsafeHtmlOrScript(value: string): boolean {
  if (!value) return false;
  return UNSAFE_HTML_OR_SCRIPT_PATTERNS.some((pattern) => pattern.test(value));
}

/**
 * Strips control characters, HTML tags, angle brackets, and dangerous script protocols
 * while preserving clean user text.
 */
export function sanitizePlainText(value: string, options?: { multiline?: boolean }): string {
  const multiline = options?.multiline ?? false;
  let cleaned = value
    // Remove NUL and ASCII control chars (keep \n and \t when multiline)
    .replace(multiline ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, ' ')
    // Remove HTML tags and remaining angle brackets
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    // Neutralize script/data protocols if pasted
    .replace(/\b(?:javascript|vbscript)\s*:/gi, '')
    .replace(/\bdata\s*:\s*text\/html/gi, '');

  if (multiline) {
    cleaned = cleaned
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map((line) => line.replace(/[ \t]+/g, ' ').trimEnd())
      .join('\n')
      .trim();
  } else {
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
  }

  return cleaned;
}

/**
 * Restricts an input string strictly to digits 0-9, optionally capped to maxLength.
 */
export function filterDigitsOnly(value: string, maxLength?: number): string {
  const digits = value.replace(/\D/g, '');
  return typeof maxLength === 'number' ? digits.slice(0, maxLength) : digits;
}

/**
 * Restricts an input string strictly to a positive decimal number (digits + at most one dot).
 */
export function filterDecimalOnly(value: string, maxLength = 6): string {
  let result = '';
  let hasDot = false;
  for (const ch of value) {
    if (ch >= '0' && ch <= '9') {
      result += ch;
    } else if (ch === '.' && !hasDot) {
      hasDot = true;
      result += result.length === 0 ? '0.' : '.';
    }
    if (result.length >= maxLength) break;
  }
  return result.slice(0, maxLength);
}

/**
 * Validates that a URL uses strictly http: or https: and contains no unsafe characters.
 */
export function getSafeExternalUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/[<>"'`\s]/.test(trimmed)) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return undefined;
    }
    if (parsed.username || parsed.password) {
      return undefined;
    }
    return parsed.href;
  } catch {
    return undefined;
  }
}

/**
 * Escapes and neutralizes CSV cells against RFC-4180 quoting bugs and spreadsheet
 * formula injection (=, +, -, @, TAB, CR prefixes).
 */
export function sanitizeCsvCell(value: unknown): string {
  let raw = String(value ?? '');
  if (/^[=+\t\r@]|^-(?![0-9]+(?:\.[0-9]+)?$)/.test(raw)) {
    raw = `'${raw}`;
  }
  const escaped = raw.replace(/"/g, '""');
  return /[",\n\r]/.test(escaped) ? `"${escaped}"` : escaped;
}

export interface SafeTextValidationOptions {
  label: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  maxWords?: number;
  maxLines?: number;
}

/**
 * Unified text field validator checking requiredness, XSS safety, length, word count, and line count.
 */
export function validateSafeTextField(
  value: string,
  options: SafeTextValidationOptions
): string | undefined {
  const trimmed = value.trim();

  if (options.required && !trimmed) {
    return `${options.label} is required.`;
  }

  if (!trimmed) {
    return undefined;
  }

  if (containsUnsafeHtmlOrScript(value)) {
    return `${options.label} cannot contain HTML tags, scripts, or unsafe characters.`;
  }

  if (typeof options.minLength === 'number' && trimmed.length < options.minLength) {
    return `${options.label} must be at least ${options.minLength} characters.`;
  }

  if (typeof options.maxLength === 'number' && trimmed.length > options.maxLength) {
    return `${options.label} cannot exceed ${options.maxLength} characters.`;
  }

  if (typeof options.maxWords === 'number') {
    const words = countWords(trimmed);
    if (words > options.maxWords) {
      return `${options.label} cannot exceed ${options.maxWords} words (currently ${words}).`;
    }
  }

  if (typeof options.maxLines === 'number') {
    const lines = countLines(trimmed);
    if (lines > options.maxLines) {
      return `${options.label} cannot exceed ${options.maxLines} lines (currently ${lines}).`;
    }
  }

  return undefined;
}

/**
 * Validates that a phone/mobile number contains strictly digits (allowing legacy +CC and spaces)
 * with zero letters or unsafe characters and 10 to 15 digits.
 */
export function validateNumericMobile(value: string, required = true): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return required ? 'Mobile number is required.' : undefined;
  }
  if (containsUnsafeHtmlOrScript(trimmed) || !/^\+?[\d\s]+$/.test(trimmed)) {
    return 'Mobile number must contain numbers only.';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return 'Enter a valid 10-digit mobile number.';
  }
  return undefined;
}

/**
 * Validates an education score (numeric CGPA 0–10 or Percentage 0–100, with optional unit suffix).
 */
export function validateNumericScore(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Percentage or CGPA is required.';
  }
  if (containsUnsafeHtmlOrScript(trimmed)) {
    return 'Score cannot contain HTML tags or unsafe characters.';
  }
  const match = trimmed.match(/^(\d{1,3}(?:\.\d{1,2})?)\s*(%|CGPA)?$/i);
  if (!match) {
    return 'Enter a valid numeric score (e.g., 8.6 CGPA or 92.4%).';
  }
  const numericVal = Number(match[1]);
  const unit = (match[2] || '').toUpperCase();
  if (Number.isNaN(numericVal) || numericVal <= 0) {
    return 'Score must be greater than 0.';
  }
  if (unit === 'CGPA' && numericVal > 10) {
    return 'CGPA cannot exceed 10.0.';
  }
  if (numericVal > 100) {
    return 'Percentage cannot exceed 100%.';
  }
  return undefined;
}
