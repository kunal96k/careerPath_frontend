import { useCallback, useEffect, useRef, useState } from 'react';
import { authApi } from '../../utils/authApi';
import {
  DEFAULT_CAPTCHA_LENGTH,
  normalizeCaptchaInput,
  validateCaptchaFormat,
  type BackendCaptchaChallenge,
  type CaptchaValidationResult,
} from '../../utils/captcha';

export function useBackendCaptcha() {
  const [challenge, setChallenge] = useState<BackendCaptchaChallenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | undefined>(undefined);
  const [input, setInputState] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const seqRef = useRef(0);

  const refresh = useCallback(async (clearError = true) => {
    const seq = ++seqRef.current;
    setLoading(true);
    setLoadError(undefined);
    setInputState('');
    if (clearError) {
      setError(undefined);
    }
    try {
      const next = await authApi.getCaptchaChallenge();
      if (seqRef.current !== seq) return;
      setChallenge(next);
    } catch (err) {
      if (seqRef.current !== seq) return;
      setChallenge(null);
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load security verification code. Click refresh to retry.'
      );
    } finally {
      if (seqRef.current === seq) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Auto-refresh shortly before the backend challenge expires so idle tabs never submit stale IDs.
  useEffect(() => {
    if (!challenge?.expiresInSeconds) return undefined;
    const refreshDelayMs = Math.max(15_000, (challenge.expiresInSeconds - 15) * 1000);
    const timer = window.setTimeout(() => {
      void refresh(false);
    }, refreshDelayMs);
    return () => window.clearTimeout(timer);
  }, [challenge?.captchaId, challenge?.expiresInSeconds, refresh]);

  const codeLength = challenge?.codeLength ?? DEFAULT_CAPTCHA_LENGTH;

  const setInput = useCallback(
    (raw: string) => {
      setInputState(normalizeCaptchaInput(raw, codeLength));
      if (error) {
        setError(undefined);
      }
    },
    [codeLength, error]
  );

  const validateFormat = useCallback((): CaptchaValidationResult => {
    const result = validateCaptchaFormat(input, codeLength, Boolean(challenge));
    setError(result.error);
    return result;
  }, [challenge, codeLength, input]);

  return {
    challenge,
    loading,
    loadError,
    input,
    error,
    codeLength,
    setInput,
    setError,
    refresh,
    validateFormat,
  };
}
