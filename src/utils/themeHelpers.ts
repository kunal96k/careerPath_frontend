export type ThemeMode = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'careerpath_theme_mode';

export const BRAND_LOGOS = {
  light: '/assets/aistudio/app_iocn_light_7c595e2c.png',
  dark: '/assets/aistudio/app_iocn_dark_7e764516.png',
} as const;

export const LIGHT_ONLY_AUTH_PATHS = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
] as const;

export function isLightOnlyRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const cleanPath = pathname.split(/[?#]/)[0]?.replace(/\/+$/, '') || '/';
  return LIGHT_ONLY_AUTH_PATHS.some(
    (route) => cleanPath === route || cleanPath.startsWith(`${route}/`)
  );
}

export function parseStoredThemeMode(raw: string | null | undefined): ThemeMode {
  if (raw === 'light' || raw === 'dark' || raw === 'system') {
    return raw;
  }
  return 'system';
}

export function resolveThemeMode(mode: ThemeMode, systemPrefersDark: boolean): ResolvedTheme {
  if (mode === 'light') return 'light';
  if (mode === 'dark') return 'dark';
  return systemPrefersDark ? 'dark' : 'light';
}

export function resolveEffectiveTheme(
  mode: ThemeMode,
  systemPrefersDark: boolean,
  pathname?: string | null
): ResolvedTheme {
  if (isLightOnlyRoute(pathname)) return 'light';
  return resolveThemeMode(mode, systemPrefersDark);
}

export function getLogoForTheme(resolvedTheme: ResolvedTheme): string {
  return resolvedTheme === 'dark' ? BRAND_LOGOS.dark : BRAND_LOGOS.light;
}
