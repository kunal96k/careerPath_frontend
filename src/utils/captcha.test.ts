import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAPTCHA_ALPHABET,
  DEFAULT_CAPTCHA_LENGTH,
  normalizeCaptchaInput,
  validateCaptchaFormat,
} from './captcha.ts';

test('CAPTCHA alphabet excludes visually ambiguous characters', () => {
  for (const ambiguous of ['0', 'O', '1', 'I', 'L', '2', 'Z', '5', 'S', '8', 'B']) {
    assert.equal(CAPTCHA_ALPHABET.includes(ambiguous), false);
  }
  assert.equal(DEFAULT_CAPTCHA_LENGTH, 6);
});

test('normalizeCaptchaInput strips non-alphanumeric characters, uppercases, and clamps length', () => {
  assert.equal(normalizeCaptchaInput(' a3-k9 m!p2z '), 'A3K9MP');
  assert.equal(normalizeCaptchaInput('  f7r4  '), 'F7R4');
  assert.equal(normalizeCaptchaInput('---'), '');
});

test('validateCaptchaFormat validates server-challenge readiness, empty input, length, and valid structure', () => {
  const notLoadedResult = validateCaptchaFormat('K7M4P9', 6, false);
  assert.equal(notLoadedResult.valid, false);
  assert.match(notLoadedResult.error ?? '', /load a security verification image/i);

  const emptyResult = validateCaptchaFormat('   ', 6, true);
  assert.equal(emptyResult.valid, false);
  assert.match(emptyResult.error ?? '', /enter the security code/i);

  const shortResult = validateCaptchaFormat('K7M', 6, true);
  assert.equal(shortResult.valid, false);
  assert.match(shortResult.error ?? '', /all 6 characters/i);

  const validFormat = validateCaptchaFormat(' k7m4p9 ', 6, true);
  assert.equal(validFormat.valid, true);
  assert.equal(validFormat.error, undefined);
});
