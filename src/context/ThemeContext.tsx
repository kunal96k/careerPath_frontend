import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createHmrSafeContext } from '../utils/hmrContext';
import { useLocation } from 'react-router-dom';
import {
  getLogoForTheme,
  parseStoredThemeMode,
  resolveEffectiveTheme,
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemeMode,
} from '../utils/themeHelpers';

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  systemTheme: ResolvedTheme;
  logoUrl: string;
  setMode: (next: ThemeMode) => void;
}

const ThemeContext = createHmrSafeContext<ThemeContextValue | undefined>(
  'ThemeContext',
  undefined
);

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readInitialMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    return parseStoredThemeMode(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'system';
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const [mode, setModeState] = useState<ThemeMode>(readInitialMode);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(getSystemPrefersDark);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };

    setSystemPrefersDark(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const resolvedTheme: ResolvedTheme = resolveEffectiveTheme(mode, systemPrefersDark, pathname);
  const systemTheme: ResolvedTheme = systemPrefersDark ? 'dark' : 'light';
  const logoUrl = getLogoForTheme(resolvedTheme);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage may be blocked in restricted iframe contexts
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.dataset.theme = resolvedTheme;
    root.style.colorScheme = resolvedTheme;

    const dynamicFavicon = document.querySelector<HTMLLinkElement>('link#dynamic-favicon');
    if (dynamicFavicon) {
      dynamicFavicon.href = logoUrl;
    }
  }, [resolvedTheme, logoUrl]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      resolvedTheme,
      systemTheme,
      logoUrl,
      setMode,
    }),
    [mode, resolvedTheme, systemTheme, logoUrl, setMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
