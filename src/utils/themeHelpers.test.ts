import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAND_LOGOS,
  getLogoForTheme,
  isLightOnlyRoute,
  parseStoredThemeMode,
  resolveEffectiveTheme,
  resolveThemeMode,
} from './themeHelpers';

test('parseStoredThemeMode defaults to system for missing or invalid values', () => {
  assert.equal(parseStoredThemeMode(null), 'system');
  assert.equal(parseStoredThemeMode(undefined), 'system');
  assert.equal(parseStoredThemeMode('unknown'), 'system');
  assert.equal(parseStoredThemeMode('light'), 'light');
  assert.equal(parseStoredThemeMode('dark'), 'dark');
  assert.equal(parseStoredThemeMode('system'), 'system');
});

test('resolveThemeMode honors explicit light/dark and follows device preference for system', () => {
  assert.equal(resolveThemeMode('system', false), 'light');
  assert.equal(resolveThemeMode('system', true), 'dark');
  assert.equal(resolveThemeMode('light', true), 'light');
  assert.equal(resolveThemeMode('dark', false), 'dark');
});

test('getLogoForTheme returns light and dark brand logos accurately', () => {
  assert.equal(getLogoForTheme('light'), BRAND_LOGOS.light);
  assert.equal(getLogoForTheme('dark'), BRAND_LOGOS.dark);
});

test('isLightOnlyRoute identifies login, signup, forgot-password, reset-password, and verify-email routes', () => {
  assert.equal(isLightOnlyRoute('/login'), true);
  assert.equal(isLightOnlyRoute('/login/'), true);
  assert.equal(isLightOnlyRoute('/signup'), true);
  assert.equal(isLightOnlyRoute('/forgot-password'), true);
  assert.equal(isLightOnlyRoute('/reset-password'), true);
  assert.equal(isLightOnlyRoute('/verify-email'), true);
  assert.equal(isLightOnlyRoute('/dashboard'), false);
  assert.equal(isLightOnlyRoute('/admin/dashboard'), false);
  assert.equal(isLightOnlyRoute('/'), false);
});

test('resolveEffectiveTheme forces light on auth routes even when user or system theme is dark', () => {
  assert.equal(resolveEffectiveTheme('dark', true, '/login'), 'light');
  assert.equal(resolveEffectiveTheme('dark', true, '/signup'), 'light');
  assert.equal(resolveEffectiveTheme('system', true, '/forgot-password'), 'light');
  assert.equal(resolveEffectiveTheme('dark', true, '/dashboard'), 'dark');
  assert.equal(resolveEffectiveTheme('system', true, '/admin/interviews'), 'dark');
});
