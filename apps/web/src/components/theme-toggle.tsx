'use client';

import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useUiStore, type ThemeMode } from '@/stores/ui-store';

function applyThemeToDocument(theme: ThemeMode) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;
}

export function ThemeSync() {
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);

  useEffect(() => {
    const saved = window.localStorage.getItem('pf-theme');
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const initial: ThemeMode =
      saved === 'dark' || saved === 'light'
        ? saved
        : media.matches
          ? 'dark'
          : 'light';
    setTheme(initial);
    applyThemeToDocument(initial);

    const onSystemChange = (event: MediaQueryListEvent) => {
      if (!window.localStorage.getItem('pf-theme')) {
        const next: ThemeMode = event.matches ? 'dark' : 'light';
        setTheme(next);
        applyThemeToDocument(next);
      }
    };
    media.addEventListener('change', onSystemChange);
    return () => media.removeEventListener('change', onSystemChange);
  }, [setTheme]);

  useEffect(() => {
    applyThemeToDocument(theme);
    window.localStorage.setItem('pf-theme', theme);
  }, [theme]);

  return null;
}

export function ThemeToggle() {
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] cursor-pointer"
    >
      {theme === 'light' ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
