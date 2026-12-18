export interface BackendCaptchaChallenge {
  captchaId: string;
  imageDataUrl: string;
  codeLength: number;
  expiresInSeconds: number;
}

export interface CaptchaValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Unambiguous alphanumeric alphabet used by the backend CAPTCHA generator
 * so human users can read every character reliably on desktop and mobile.
 */
export const CAPTCHA_ALPHABET = 'ACDEFGHJKMNPQRTUVWXY34679';
export const DEFAULT_CAPTCHA_LENGTH = 6;

export function normalizeCaptchaInput(raw: string, maxLength = DEFAULT_CAPTCHA_LENGTH): string {
  return raw
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, maxLength);
}

/**
 * Validates only the structural format and readiness of a server-issued CAPTCHA response.
 * Actual code verification always executes authoritatively on the backend against the salted hash.
 */
export function validateCaptchaFormat(
  input: string,
  expectedLength = DEFAULT_CAPTCHA_LENGTH,
  challengeLoaded = true
): CaptchaValidationResult {
  if (!challengeLoaded) {
    return {
      valid: false,
      error: 'Please load a security verification image before continuing.',
    };
  }

  const safeLength = Math.max(4, Math.min(8, Math.floor(expectedLength || DEFAULT_CAPTCHA_LENGTH)));
  const normalizedInput = normalizeCaptchaInput(input, safeLength);

  if (!normalizedInput) {
    return {
      valid: false,
      error: 'Please enter the security code shown above.',
    };
  }

  if (normalizedInput.length < safeLength) {
    return {
      valid: false,
      error: `Please enter all ${safeLength} characters of the security code.`,
    };
  }

  return { valid: true };
}
