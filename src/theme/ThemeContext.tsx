import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import type { ThemeMode, AccentColor, ReadingMode, PageTransition, TabBarTheme } from '../store/settingsStore';

// ─── Context shape ───────────────────────────────────────────────────────────

export interface ThemeContextValue {
  /** Resolved effective theme mode (never 'auto' or 'scheduled' at runtime) */
  resolvedTheme: 'dark' | 'light';
  /** Raw theme mode from settings */
  themeMode: ThemeMode;
  /** Current accent colour */
  accentColor: AccentColor;
  /** Animation speed in ms */
  animationSpeed: number;
  /** Active reading mode */
  readingMode: ReadingMode;
  /** Active page transition */
  pageTransition: PageTransition;
  /** Tab bar theme */
  tabBarTheme: TabBarTheme;
  /** Heading font family string */
  headingFont: string;
  /** Body font family string */
  bodyFont: string;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ─── Accent colour → HSL/CSS variable map ────────────────────────────────────

const ACCENT_COLORS: Record<AccentColor, { hsl: string; tailwind: string }> = {
  'cosmic-purple': { hsl: '270 80% 60%', tailwind: 'purple-500' },
  'nebula-blue':    { hsl: '220 85% 55%', tailwind: 'blue-500' },
  'aurora-green':   { hsl: '145 70% 50%', tailwind: 'green-500' },
  'solar-orange':   { hsl: '30 100% 55%', tailwind: 'orange-500' },
  'lunar-red':      { hsl: '0 85% 55%', tailwind: 'red-500' },
  'stellar-pink':   { hsl: '330 85% 60%', tailwind: 'pink-500' },
  'galaxy-teal':    { hsl: '180 75% 45%', tailwind: 'teal-500' },
  'meteor-gold':    { hsl: '45 90% 55%', tailwind: 'yellow-500' },
  'cyan':           { hsl: '190 90% 50%', tailwind: 'cyan-500' },
  'lime':           { hsl: '100 80% 50%', tailwind: 'lime-500' },
  'rose':           { hsl: '350 80% 60%', tailwind: 'rose-500' },
  'violet':         { hsl: '260 75% 60%', tailwind: 'violet-500' },
  'indigo':         { hsl: '240 75% 55%', tailwind: 'indigo-500' },
  'amber':          { hsl: '40 95% 55%', tailwind: 'amber-500' },
  'emerald':        { hsl: '155 75% 45%', tailwind: 'emerald-500' },
  'sky':            { hsl: '200 85% 55%', tailwind: 'sky-500' },
  'fuchsia':        { hsl: '290 80% 60%', tailwind: 'fuchsia-500' },
  'crimson':        { hsl: '345 80% 50%', tailwind: 'red-600' },
  'ocean':          { hsl: '195 80% 50%', tailwind: 'blue-400' },
  'mint':           { hsl: '165 75% 55%', tailwind: 'green-300' },
  'peach':          { hsl: '20 90% 65%', tailwind: 'orange-300' },
  'lavender':       { hsl: '255 70% 70%', tailwind: 'purple-300' },
  'coral':          { hsl: '10 85% 60%', tailwind: 'red-400' },
  'turquoise':      { hsl: '175 80% 50%', tailwind: 'teal-400' },
  'champagne':      { hsl: '40 40% 80%', tailwind: 'yellow-200' },
  'magenta':        { hsl: '310 85% 55%', tailwind: 'fuchsia-500' },
  'cobalt':         { hsl: '215 85% 50%', tailwind: 'blue-600' },
  'jade':           { hsl: '160 75% 45%', tailwind: 'green-600' },
};

// ─── Resolve theme mode to dark/light ────────────────────────────────────────

function resolveThemeMode(mode: ThemeMode): 'dark' | 'light' {
  switch (mode) {
    case 'dark':
    case 'oled-black':
    case 'warm-dark':
    case 'cool-dark':
    case 'sepia-dark':
    case 'night-mode':
    case 'comfort-dark':
    case 'high-contrast':
    case 'gaming':
      return 'dark';
    case 'light':
    case 'warm-light':
    case 'cool-light':
    case 'paper':
    case 'blue-light':
    case 'soft-light':
    case 'amber-tint':
    case 'green-tint':
      return 'light';
    case 'auto':
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    case 'scheduled': {
      const hour = new Date().getHours();
      return hour >= 6 && hour < 18 ? 'light' : 'dark';
    }
    default:
      return 'dark';
  }
}

// ─── Reading mode → CSS filter map ───────────────────────────────────────────

const READING_MODE_STYLES: Record<string, Partial<CSSStyleDeclaration>> = {
  'sepia':          { filter: 'sepia(0.3) brightness(1.05)' },
  'night-blue':     { filter: 'brightness(0.85) saturate(0.6) hue-rotate(220deg)' },
  'paper-white':    { filter: 'brightness(1.1) contrast(0.9)' },
  'warm':           { filter: 'sepia(0.15) saturate(1.2) hue-rotate(330deg)' },
  'cool':           { filter: 'saturate(0.9) hue-rotate(200deg) brightness(1.05)' },
  'slate':          { filter: 'saturate(0.5) brightness(0.95)' },
  'amber':          { filter: 'sepia(0.2) brightness(1.05) hue-rotate(350deg)' },
  'green-tint':     { filter: 'sepia(0.1) hue-rotate(90deg) brightness(1.05)' },
  'blue-light-filter': { filter: 'sepia(0.05) hue-rotate(200deg) brightness(1.05)' },
  'high-contrast':  { filter: 'contrast(1.3) brightness(1.05)' },
  'inverted':       { filter: 'invert(1) hue-rotate(180deg)' },
  'monochrome':     { filter: 'grayscale(1)' },
  'duotone':        { filter: 'grayscale(0.5) sepia(0.3)' },
  'minimal':        { filter: 'brightness(1.02) contrast(0.95)' },
  'focus-mode':     { filter: 'brightness(0.95) saturate(0.8)' },
  'night-shift':    { filter: 'brightness(0.8) sepia(0.1) hue-rotate(340deg)' },
  'comfort':        { filter: 'brightness(1.02) saturate(0.9)' },
  'soft-glow':      { filter: 'brightness(1.03) blur(0.3px)' },
  'matte':          { filter: 'brightness(0.97) contrast(0.92)' },
  'eggshell':       { filter: 'brightness(1.05) sepia(0.05)' },
  'charcoal':       { filter: 'brightness(0.85) contrast(1.1)' },
  'coffee':         { filter: 'sepia(0.25) brightness(0.9) hue-rotate(340deg)' },
  'ocean-breeze':   { filter: 'brightness(1.02) saturate(1.1) hue-rotate(200deg)' },
  'sunset':         { filter: 'sepia(0.2) saturate(1.3) hue-rotate(330deg)' },
};

// ─── ThemeProvider ───────────────────────────────────────────────────────────

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    themeMode,
    themeAccentColor,
    animationSpeed,
    headingFont,
    bodyFont,
    readingMode,
    pageTransition,
    tabBarTheme,
  } = useSettingsStore();

  const resolvedTheme = useMemo(() => resolveThemeMode(themeMode), [themeMode]);

  // ── Inject CSS variables into <html> ────────────────────────────────────────
  useEffect(() => {
    const root = document.documentElement;

    // Theme mode — Tailwind dark class
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.setAttribute('data-theme', themeMode);

    // Accent colour
    const accent = ACCENT_COLORS[themeAccentColor] ?? ACCENT_COLORS['cosmic-purple'];
    const [h, s, l] = accent.hsl.split(' ');
    root.style.setProperty('--accent-h', h);
    root.style.setProperty('--accent-s', s);
    root.style.setProperty('--accent-l', l);
    root.style.setProperty('--accent-color', `hsl(${accent.hsl})`);
    root.setAttribute('data-accent', themeAccentColor);

    // Fonts
    root.style.setProperty('--font-heading', `"${headingFont}", system-ui, sans-serif`);
    root.style.setProperty('--font-body', `"${bodyFont}", system-ui, sans-serif`);

    // Animation speed
    root.style.setProperty('--animation-speed', `${animationSpeed}ms`);

    // Page transition
    root.setAttribute('data-page-transition', pageTransition);

    // Tab bar theme
    root.setAttribute('data-tab-bar', tabBarTheme);
  }, [resolvedTheme, themeMode, themeAccentColor, animationSpeed, headingFont, bodyFont, pageTransition, tabBarTheme]);

  // ── Reading mode filter ─────────────────────────────────────────────────────
  useEffect(() => {
    const root = document.documentElement;
    const style = READING_MODE_STYLES[readingMode];
    if (style && style.filter) {
      root.style.setProperty('--reading-filter', style.filter);
      root.setAttribute('data-reading-mode', readingMode);
    } else {
      root.style.removeProperty('--reading-filter');
      root.removeAttribute('data-reading-mode');
    }
  }, [readingMode]);

  // ── Dark/light body class ───────────────────────────────────────────────────
  useEffect(() => {
    document.body.classList.toggle('dark-mode', resolvedTheme === 'dark');
    document.body.classList.toggle('light-mode', resolvedTheme === 'light');
  }, [resolvedTheme]);

  // ── Media Query listener for 'auto' mode ────────────────────────────────────
  useEffect(() => {
    if (themeMode !== 'auto') return;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const root = document.documentElement;
      const isDark = mq.matches;
      root.classList.toggle('dark', isDark);
      root.classList.toggle('light', !isDark);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [themeMode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      resolvedTheme,
      themeMode,
      accentColor: themeAccentColor,
      animationSpeed,
      readingMode,
      pageTransition,
      tabBarTheme,
      headingFont,
      bodyFont,
    }),
    [resolvedTheme, themeMode, themeAccentColor, animationSpeed, readingMode, pageTransition, tabBarTheme, headingFont, bodyFont],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a <ThemeProvider>');
  }
  return ctx;
}

export default ThemeContext;