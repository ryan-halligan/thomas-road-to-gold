import { useEffect, useMemo } from 'react';

export interface StageTheme {
  id: string;
  name: string;
  /** Primary team color (hex) */
  primary: string;
  /** Darker shade of primary for gradients / headers */
  primaryDark: string;
  /** High-contrast accent color (hex) */
  accent: string;
  /** Text color readable on top of `accent` */
  accentText: string;
  /** Deep page background */
  bgDark: string;
  /** Card / HUD surface */
  surface: string;
  /** Subtle border tint */
  border: string;
  /** Header slogan / subtitle */
  headerLabel: string;
  /** Pool deck venue tag displayed on ready overlay */
  venueTag: string;
  /** Backstroke flag alternating colors */
  flagPrimary: string;
  flagSecondary: string;
  /** Portrait filename key (`./assets/portraits/thomas-${portraitKey}.jpg`) */
  portraitKey: string;
  /** Cap / suit colors for swimmer in pool */
  capColor: string;
  suitColor: string;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function mixHex(hexA: string, hexB: string, ratio: number): string {
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  return toHex(
    r1 + (r2 - r1) * ratio,
    g1 + (g2 - g1) * ratio,
    b1 + (b2 - b1) * ratio
  );
}

export function isLightColor(hex: string): boolean {
  const [r, g, b] = parseHex(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.56;
}

export const DYNAMO_THEME: StageTheme = {
  id: 'dynamo',
  name: 'Dynamo Swim Club',
  primary: '#009A44',
  primaryDark: '#00622B',
  accent: '#D6E800',
  accentText: '#04381D',
  bgDark: '#051610',
  surface: '#082017',
  border: 'rgba(214, 232, 0, 0.30)',
  headerLabel: 'Dynamo Swim Club • Coded For Excellence',
  venueTag: 'Dynamo Swim Center • Chamblee, GA',
  flagPrimary: '#D6E800',
  flagSecondary: '#009A44',
  portraitKey: 'dynamo',
  capColor: '#009A44',
  suitColor: '#04381D',
};

export const DUNWOODY_THEME: StageTheme = {
  id: 'dunwoody',
  name: 'Dunwoody Wildcats',
  primary: '#C8102E',
  primaryDark: '#7C0A1D',
  accent: '#F1F5F9',
  accentText: '#0B1F3A',
  bgDark: '#071224',
  surface: '#0D213F',
  border: 'rgba(200, 16, 46, 0.45)',
  headerLabel: 'Dunwoody High School • Wildcats Swimming',
  venueTag: 'McAuley Aquatic Center • Georgia Tech',
  flagPrimary: '#C8102E',
  flagSecondary: '#FFFFFF',
  portraitKey: 'dunwoody',
  capColor: '#C8102E',
  suitColor: '#0B1F3A',
};

export const TEAM_USA_THEME: StageTheme = {
  id: 'usa',
  name: 'Team USA',
  primary: '#0A3161',
  primaryDark: '#051A36',
  accent: '#FFD700',
  accentText: '#051A36',
  bgDark: '#040E1F',
  surface: '#0B1E3B',
  border: 'rgba(255, 215, 0, 0.35)',
  headerLabel: 'Team USA • Brisbane 2032',
  venueTag: 'Brisbane 2032 Olympic Arena',
  flagPrimary: '#B31942',
  flagSecondary: '#FFFFFF',
  portraitKey: 'usa',
  capColor: '#0A3161',
  suitColor: '#B31942',
};

export const TAIWAN_THEME: StageTheme = {
  id: 'taiwan',
  name: 'Team Taiwan',
  primary: '#003594',
  primaryDark: '#001F5B',
  accent: '#F8FAFC',
  accentText: '#001F5B',
  bgDark: '#040D20',
  surface: '#091B42',
  border: 'rgba(254, 0, 0, 0.40)',
  headerLabel: 'Team Taiwan • Brisbane 2032',
  venueTag: 'Brisbane 2032 Olympic Arena',
  flagPrimary: '#FE0000',
  flagSecondary: '#FFFFFF',
  portraitKey: 'taiwan',
  capColor: '#003594',
  suitColor: '#FE0000',
};

export function buildCollegeTheme(params: {
  id: string;
  name: string;
  conference: string;
  primaryColor: string;
  secondaryColor: string;
}): StageTheme {
  const { id, name, conference, primaryColor, secondaryColor } = params;
  // Ensure accent always pops crisply against dark backgrounds
  const rawSecondaryTooDark = !isLightColor(secondaryColor);
  const accent = rawSecondaryTooDark
    ? isLightColor(primaryColor)
      ? primaryColor
      : mixHex(secondaryColor, '#FFFFFF', 0.72)
    : secondaryColor;
  const effectivePrimary =
    !isLightColor(primaryColor) &&
    parseHex(primaryColor).every((v) => v < 35)
      ? mixHex(primaryColor, accent, 0.45)
      : primaryColor;

  const primaryDark = mixHex(effectivePrimary, '#05080D', 0.42);
  const bgDark = mixHex(effectivePrimary, '#04060A', 0.86);
  const surface = mixHex(effectivePrimary, '#080C12', 0.74);

  return {
    id,
    name,
    primary: effectivePrimary,
    primaryDark,
    accent,
    accentText: isLightColor(accent) ? '#0B1220' : '#FFFFFF',
    bgDark,
    surface,
    border: `${accent}55`,
    headerLabel: `${name} • ${conference} Dynasty`,
    venueTag: `${conference} Aquatic Center`,
    flagPrimary: effectivePrimary,
    flagSecondary: accent,
    portraitKey: id,
    capColor: effectivePrimary,
    suitColor: rawSecondaryTooDark ? secondaryColor : primaryDark,
  };
}

export function getPortraitUrl(portraitKey: string): string {
  return `./assets/portraits/thomas-${portraitKey}.jpg`;
}

export function resolveStageTheme(
  stage: 'intro' | 'dynamo' | 'dunwoody' | 'college' | 'usa' | 'taiwan',
  collegeTheme?: StageTheme | null
): StageTheme {
  switch (stage) {
    case 'dunwoody':
      return DUNWOODY_THEME;
    case 'college':
      return collegeTheme ?? DYNAMO_THEME;
    case 'usa':
      return TEAM_USA_THEME;
    case 'taiwan':
      return TAIWAN_THEME;
    case 'intro':
    case 'dynamo':
    default:
      return DYNAMO_THEME;
  }
}

/**
 * Applies the active StageTheme to CSS custom properties and the iOS Safari
 * status-bar `theme-color` meta tag so every screen transitions seamlessly.
 */
export function useStageTheme(
  stage: 'intro' | 'dynamo' | 'dunwoody' | 'college' | 'usa' | 'taiwan',
  collegeTheme?: StageTheme | null
): StageTheme {
  const theme = useMemo(
    () => resolveStageTheme(stage, collegeTheme),
    [stage, collegeTheme]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--stage-primary', theme.primary);
    root.style.setProperty('--stage-primary-dark', theme.primaryDark);
    root.style.setProperty('--stage-accent', theme.accent);
    root.style.setProperty('--stage-accent-text', theme.accentText);
    root.style.setProperty('--stage-bg', theme.bgDark);
    root.style.setProperty('--stage-surface', theme.surface);
    root.style.setProperty('--stage-border', theme.border);
    document.body.style.backgroundColor = theme.bgDark;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme.primary);
    }
  }, [theme]);

  return theme;
}
