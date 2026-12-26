import { PLAYABLE_EVENTS, type PlayableEventId } from '../engine/balance';
import type { RaceConfig, RivalConfig } from '../engine/raceEngine';
import { TEAM_USA_THEME } from '../theme/stageTheme';

export type BuildTraitId = 'speed' | 'endurance' | 'underwaters' | 'composure' | 'stroke';

export interface BuildTraitMeta {
  id: BuildTraitId;
  label: string;
  shortLabel: string;
  icon: string;
  hint: string;
}

export const BUILD_TRAITS: BuildTraitMeta[] = [
  { id: 'speed', label: 'Speed', shortLabel: 'SPD', icon: '⚡', hint: 'Top velocity & sprint burst' },
  { id: 'endurance', label: 'Endurance', shortLabel: 'END', icon: '🫁', hint: 'Late-lap hold & stamina' },
  { id: 'underwaters', label: 'Underwaters', shortLabel: 'UW', icon: '🚀', hint: '15m breakouts & Gold turns' },
  { id: 'composure', label: 'Composure', shortLabel: 'CMP', icon: '🧠', hint: 'Start reaction & clutch finish' },
  { id: 'stroke', label: 'Technique', shortLabel: 'TEC', icon: '🏊', hint: 'Stroke efficiency & catch' },
];

export interface LegendSwimmer {
  id: string;
  name: string;
  shortName: string;
  team: string;
  tagline: string;
  tier: 'goat' | 'olympian' | 'wildcard';
  icon: string;
  accentColor: string;
  ratings: Record<BuildTraitId, number>;
}

export const LEGEND_SWIMMERS: LegendSwimmer[] = [
  // GOAT TIER (Rare all-around monsters)
  {
    id: 'phelps',
    name: 'Michael Phelps',
    shortName: 'M. Phelps',
    team: 'USA',
    tagline: '23× Olympic Gold • The GOAT',
    tier: 'goat',
    icon: '👑',
    accentColor: '#FACC15',
    ratings: { speed: 94, endurance: 98, underwaters: 99, composure: 99, stroke: 98 },
  },
  {
    id: 'marchand',
    name: 'Léon Marchand',
    shortName: 'L. Marchand',
    team: 'FRA',
    tagline: '4× Paris Gold • Underwater Alien',
    tier: 'goat',
    icon: '🇫🇷',
    accentColor: '#60A5FA',
    ratings: { speed: 92, endurance: 96, underwaters: 99, composure: 97, stroke: 98 },
  },
  {
    id: 'ledecky',
    name: 'Katie Ledecky',
    shortName: 'K. Ledecky',
    team: 'USA',
    tagline: '9× Olympic Gold • Infinite Engine',
    tier: 'goat',
    icon: '🔥',
    accentColor: '#F59E0B',
    ratings: { speed: 86, endurance: 99, underwaters: 78, composure: 99, stroke: 96 },
  },
  {
    id: 'dressel',
    name: 'Caeleb Dressel',
    shortName: 'C. Dressel',
    team: 'USA',
    tagline: '9× Olympic Gold • Pure Explosion',
    tier: 'goat',
    icon: '⚡',
    accentColor: '#FDE047',
    ratings: { speed: 99, endurance: 77, underwaters: 97, composure: 94, stroke: 94 },
  },

  // OLYMPIAN TIER (Distinct strengths & real trade-offs!)
  {
    id: 'murphy',
    name: 'Ryan Murphy',
    shortName: 'R. Murphy',
    team: 'USA',
    tagline: 'Backstroke King • Cal Legend',
    tier: 'olympian',
    icon: '🐻',
    accentColor: '#38BDF8',
    ratings: { speed: 88, endurance: 91, underwaters: 98, composure: 95, stroke: 96 },
  },
  {
    id: 'kos',
    name: 'Hubert Kós',
    shortName: 'H. Kós',
    team: 'HUN',
    tagline: '200 Back Olympic Champ • Texas',
    tier: 'olympian',
    icon: '🇭🇺',
    accentColor: '#4ADE80',
    ratings: { speed: 89, endurance: 94, underwaters: 96, composure: 93, stroke: 95 },
  },
  {
    id: 'mcevoy',
    name: 'Cameron McEvoy',
    shortName: 'C. McEvoy',
    team: 'AUS',
    tagline: '50 Free Olympic Gold • Sprint Lab',
    tier: 'olympian',
    icon: '🇦🇺',
    accentColor: '#FACC15',
    ratings: { speed: 99, endurance: 72, underwaters: 89, composure: 92, stroke: 93 },
  },
  {
    id: 'popovici',
    name: 'David Popovici',
    shortName: 'D. Popovici',
    team: 'ROU',
    tagline: '200 Free Gold • Effortless Glide',
    tier: 'olympian',
    icon: '🌊',
    accentColor: '#38BDF8',
    ratings: { speed: 95, endurance: 93, underwaters: 84, composure: 94, stroke: 99 },
  },
  {
    id: 'finke',
    name: 'Bobby Finke',
    shortName: 'B. Finke',
    team: 'USA',
    tagline: '1500m WR • Final-50 Closer',
    tier: 'olympian',
    icon: '🦈',
    accentColor: '#60A5FA',
    ratings: { speed: 82, endurance: 99, underwaters: 86, composure: 97, stroke: 90 },
  },
  {
    id: 'regan-smith',
    name: 'Regan Smith',
    shortName: 'R. Smith',
    team: 'USA',
    tagline: '100 Back WR • Dolphin Kick Machine',
    tier: 'olympian',
    icon: '🚀',
    accentColor: '#A78BFA',
    ratings: { speed: 91, endurance: 92, underwaters: 98, composure: 93, stroke: 96 },
  },
  {
    id: 'mcintosh',
    name: 'Summer McIntosh',
    shortName: 'S. McIntosh',
    team: 'CAN',
    tagline: '3× Paris Gold • IM Phenom',
    tier: 'olympian',
    icon: '🍁',
    accentColor: '#F87171',
    ratings: { speed: 91, endurance: 97, underwaters: 93, composure: 96, stroke: 96 },
  },
  {
    id: 'milak',
    name: 'Kristóf Milák',
    shortName: 'K. Milák',
    team: 'HUN',
    tagline: '200 Fly WR • Raw Power',
    tier: 'olympian',
    icon: '🦋',
    accentColor: '#34D399',
    ratings: { speed: 95, endurance: 93, underwaters: 91, composure: 88, stroke: 97 },
  },
  {
    id: 'peaty',
    name: 'Adam Peaty',
    shortName: 'A. Peaty',
    team: 'GBR',
    tagline: '100 Breast WR • Sprint Tempo',
    tier: 'olympian',
    icon: '🇬🇧',
    accentColor: '#60A5FA',
    ratings: { speed: 97, endurance: 76, underwaters: 85, composure: 94, stroke: 96 },
  },
  {
    id: 'lochte',
    name: 'Ryan Lochte',
    shortName: 'R. Lochte',
    team: 'USA',
    tagline: '200 IM Legend • Back-Half Grit',
    tier: 'olympian',
    icon: '🐊',
    accentColor: '#FB923C',
    ratings: { speed: 90, endurance: 95, underwaters: 97, composure: 91, stroke: 94 },
  },
  {
    id: 'peirsol',
    name: 'Aaron Peirsol',
    shortName: 'A. Peirsol',
    team: 'USA',
    tagline: '200 Back WR (1:51.92) • Pure Stroke',
    tier: 'olympian',
    icon: '🏅',
    accentColor: '#38BDF8',
    ratings: { speed: 88, endurance: 94, underwaters: 92, composure: 95, stroke: 99 },
  },
  {
    id: 'proud',
    name: 'Ben Proud',
    shortName: 'B. Proud',
    team: 'GBR',
    tagline: '50 Free Silver • Lightning Start',
    tier: 'olympian',
    icon: '⚡',
    accentColor: '#93C5FD',
    ratings: { speed: 98, endurance: 70, underwaters: 88, composure: 91, stroke: 90 },
  },
  {
    id: 'manaoudou',
    name: 'Florent Manaudou',
    shortName: 'F. Manaudou',
    team: 'FRA',
    tagline: '4× Olympic 50 Free Medalist',
    tier: 'olympian',
    icon: '💪',
    accentColor: '#60A5FA',
    ratings: { speed: 97, endurance: 71, underwaters: 86, composure: 93, stroke: 89 },
  },
  {
    id: 'martens',
    name: 'Lukas Märtens',
    shortName: 'L. Märtens',
    team: 'GER',
    tagline: '400 Free Gold • Relentless Pace',
    tier: 'olympian',
    icon: '🇩🇪',
    accentColor: '#FBBF24',
    ratings: { speed: 89, endurance: 98, underwaters: 87, composure: 92, stroke: 93 },
  },
  {
    id: 'armstrong',
    name: 'Hunter Armstrong',
    shortName: 'H. Armstrong',
    team: 'USA',
    tagline: '50 Back WR • Relay Anchor',
    tier: 'olympian',
    icon: '🦅',
    accentColor: '#F87171',
    ratings: { speed: 94, endurance: 84, underwaters: 95, composure: 90, stroke: 92 },
  },
  {
    id: 'ceccon',
    name: 'Thomas Ceccon',
    shortName: 'T. Ceccon',
    team: 'ITA',
    tagline: '100 Back WR • Long-Lever Magic',
    tier: 'olympian',
    icon: '🇮🇹',
    accentColor: '#4ADE80',
    ratings: { speed: 94, endurance: 89, underwaters: 94, composure: 91, stroke: 97 },
  },
  {
    id: 'coetze',
    name: 'Pieter Coetze',
    shortName: 'P. Coetze',
    team: 'RSA',
    tagline: 'Rising Backstroke Speedster',
    tier: 'olympian',
    icon: '🇿🇦',
    accentColor: '#34D399',
    ratings: { speed: 92, endurance: 88, underwaters: 93, composure: 89, stroke: 91 },
  },
  {
    id: 'litherland',
    name: 'Jay Litherland',
    shortName: 'J. Litherland',
    team: 'USA',
    tagline: 'Dynamo Alum • Olympic Silver',
    tier: 'olympian',
    icon: '💚',
    accentColor: '#D6E800',
    ratings: { speed: 85, endurance: 97, underwaters: 90, composure: 95, stroke: 93 },
  },

  // HALLIGAN FAMILY & LOCAL WILDCARDS (Fun Easter eggs with real upside & traps!)
  {
    id: 'uncle-tim',
    name: 'Uncle Tim',
    shortName: 'Uncle Tim',
    team: 'GT',
    tagline: 'Georgia Tech • U.S. Olympic Trials',
    tier: 'wildcard',
    icon: '🐝',
    accentColor: '#B3A369',
    ratings: { speed: 86, endurance: 92, underwaters: 89, composure: 96, stroke: 94 },
  },
  {
    id: 'coach-dad',
    name: 'Coach Dad (Michael)',
    shortName: 'Coach Dad',
    team: 'DHS',
    tagline: 'Dunwoody Head Coach • Ice in Veins',
    tier: 'wildcard',
    icon: '⏱️',
    accentColor: '#FACC15',
    ratings: { speed: 74, endurance: 84, underwaters: 82, composure: 98, stroke: 91 },
  },
  {
    id: 'ryan-halligan',
    name: 'Ryan Halligan',
    shortName: 'Ryan H.',
    team: 'FAM',
    tagline: 'Big Brother • Ironman Engine',
    tier: 'wildcard',
    icon: '🚴',
    accentColor: '#38BDF8',
    ratings: { speed: 79, endurance: 93, underwaters: 80, composure: 92, stroke: 84 },
  },
  {
    id: 'parker-wheeler',
    name: 'Parker Wheeler',
    shortName: 'Parker W.',
    team: 'SA',
    tagline: 'SwimAtlanta Rival • Front-Half Flyer',
    tier: 'wildcard',
    icon: '🔥',
    accentColor: '#EF4444',
    ratings: { speed: 92, endurance: 74, underwaters: 87, composure: 80, stroke: 86 },
  },
  {
    id: 'thomas-dynamo',
    name: 'Thomas (Age 14)',
    shortName: 'Thomas H.',
    team: 'DYNA',
    tagline: '#DynaDNA • Future Brisbane Legend',
    tier: 'wildcard',
    icon: '🐊',
    accentColor: '#D6E800',
    ratings: { speed: 83, endurance: 86, underwaters: 92, composure: 91, stroke: 93 },
  },
];

/** Deterministic mulberry32 PRNG for Daily Build same-seed challenges */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function hashDateSeed(dateKey: string, eventId: PlayableEventId): number {
  const str = `build-swimmer-${dateKey}-${eventId}`;
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Generates a shuffled deck of legends (no repeats in a single build, weighted so GOATs feel exciting) */
export function generateLegendDeck(seed: number): LegendSwimmer[] {
  const rng = createSeededRng(seed);
  const pool = [...LEGEND_SWIMMERS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export interface LockedTraitPick {
  traitId: BuildTraitId;
  legend: LegendSwimmer;
  rating: number;
}

export interface BuildEvaluation {
  overall: number;
  grade: 'S+' | 'S' | 'A' | 'B' | 'C';
  synergyBonus: number;
  archetype: string;
  projectedTimeSec: number;
}

/** Event-specific weights so 50 Free rewards Speed while 200 Back rewards Underwaters + Endurance */
export function getTraitWeightsForEvent(
  eventId: PlayableEventId
): Record<BuildTraitId, number> {
  if (eventId === '50-fr') {
    return { speed: 0.36, endurance: 0.08, underwaters: 0.22, composure: 0.16, stroke: 0.18 };
  }
  if (eventId === '100-bk') {
    return { speed: 0.24, endurance: 0.14, underwaters: 0.28, composure: 0.14, stroke: 0.20 };
  }
  if (eventId === '200-im') {
    return { speed: 0.18, endurance: 0.24, underwaters: 0.22, composure: 0.12, stroke: 0.24 };
  }
  return { speed: 0.18, endurance: 0.24, underwaters: 0.24, composure: 0.12, stroke: 0.22 };
}

export function evaluateBuild(
  picks: Partial<Record<BuildTraitId, LockedTraitPick>>,
  eventId: PlayableEventId
): BuildEvaluation {
  const weights = getTraitWeightsForEvent(eventId);
  let weightedSum = 0;
  let weightTotal = 0;
  let allFilled = true;
  let allAbove88 = true;

  for (const t of BUILD_TRAITS) {
    const p = picks[t.id];
    if (!p) {
      allFilled = false;
      allAbove88 = false;
      continue;
    }
    weightedSum += p.rating * weights[t.id];
    weightTotal += weights[t.id];
    if (p.rating < 88) allAbove88 = false;
  }

  const baseAvg = weightTotal > 0 ? weightedSum / weightTotal : 0;
  const synergyBonus = allFilled && allAbove88 ? 2 : 0;
  const overall = Math.min(99, Math.round(baseAvg + synergyBonus));

  const grade: BuildEvaluation['grade'] =
    overall >= 97 ? 'S+' : overall >= 93 ? 'S' : overall >= 88 ? 'A' : overall >= 82 ? 'B' : 'C';

  // Determine fun swimmer archetype from highest trait(s)
  const spd = picks.speed?.rating ?? 0;
  const end = picks.endurance?.rating ?? 0;
  const uw = picks.underwaters?.rating ?? 0;
  const cmp = picks.composure?.rating ?? 0;
  const tec = picks.stroke?.rating ?? 0;

  let archetype = 'All-Around Contender';
  if (overall >= 97) archetype = 'Olympic GOAT Build';
  else if (allFilled && allAbove88) archetype = '5-Tool Olympic Phenom';
  else if (uw >= 96 && uw >= spd) archetype = 'Underwater Missile';
  else if (spd >= 96) archetype = 'Pure Sprint Demon';
  else if (end >= 96) archetype = 'Infinite Iron Lung';
  else if (cmp >= 96) archetype = 'Ice-Cold Clutch Closer';
  else if (tec >= 96) archetype = 'Stroke-Rate Technician';

  // Map 70..99 OVR smoothly to Olympic Final LCM time
  const ev = PLAYABLE_EVENTS[eventId];
  const goldLcm = ev.olympicGoldScySec * ev.lcmFactor;
  const distScale = ev.distanceYards === 50 ? 0.24 : ev.distanceYards === 100 ? 0.48 : 1.0;
  // 96 OVR = right at Olympic Gold pace; 99 OVR = WR pace (-0.75s); 80 OVR = +3.6s back
  const deltaFromGold = ((96 - Math.max(70, overall)) * 0.22) * distScale;
  const projectedTimeSec = Number(Math.max(goldLcm - 0.85 * distScale, goldLcm + deltaFromGold).toFixed(2));

  return { overall, grade, synergyBonus, archetype, projectedTimeSec };
}

export function buildSwimmerRaceConfig(
  picks: Record<BuildTraitId, LockedTraitPick>,
  eventId: PlayableEventId,
  secretBoost = false
): RaceConfig {
  const ev = PLAYABLE_EVENTS[eventId];
  const evalRes = evaluateBuild(picks, eventId);
  const goldLcm = Number((ev.olympicGoldScySec * ev.lcmFactor).toFixed(2));
  const distScale = ev.distanceYards === 50 ? 0.24 : ev.distanceYards === 100 ? 0.48 : 1.0;

  const rivalRoster: { name: string; shortName: string; team: string; capColor: string; suitColor: string; offset: number; pacing: RivalConfig['pacing']; lane: number; isMain?: boolean }[] = [
    { name: 'Riku Matsuyama', shortName: 'R. Matsuyama', team: 'JPN', capColor: '#E11D48', suitColor: '#0F172A', offset: 2.1, pacing: 'negative', lane: 1 },
    { name: 'Pieter Coetze', shortName: 'P. Coetze', team: 'RSA', capColor: '#15803D', suitColor: '#FACC15', offset: 1.35, pacing: 'frontHalf', lane: 2 },
    { name: 'Hubert Kós', shortName: 'H. Kós', team: 'HUN', capColor: '#16A34A', suitColor: '#111827', offset: 0.45, pacing: 'negative', lane: 3 },
    { name: 'Léon Marchand', shortName: 'L. Marchand', team: 'FRA', capColor: '#2563EB', suitColor: '#0F172A', offset: 0.0, pacing: 'negative', lane: 5, isMain: true },
    { name: 'Ryan Murphy', shortName: 'R. Murphy', team: 'USA', capColor: '#DC2626', suitColor: '#0A3161', offset: 0.75, pacing: 'even', lane: 6 },
    { name: 'Thomas Ceccon', shortName: 'T. Ceccon', team: 'ITA', capColor: '#0EA5E9', suitColor: '#0F172A', offset: 1.15, pacing: 'frontHalf', lane: 7 },
    { name: 'Cameron McEvoy', shortName: 'C. McEvoy', team: 'AUS', capColor: '#EAB308', suitColor: '#14532D', offset: 1.75, pacing: 'frontHalf', lane: 8 },
  ];

  const rivals: RivalConfig[] = rivalRoster.map((r) => ({
    id: `bs-rival-${r.lane}`,
    name: r.name,
    shortName: r.shortName,
    team: r.team,
    capColor: r.capColor,
    suitColor: r.suitColor,
    targetTimeSec: Number((goldLcm + r.offset * distScale).toFixed(2)),
    pacing: r.pacing,
    laneNumber: r.lane,
    isMainRival: r.isMain,
  }));

  const strokeVal = picks.stroke.rating;

  return {
    id: `build-swimmer-${eventId}-${Date.now()}`,
    title: `Build a Swimmer • ${evalRes.overall} OVR (${evalRes.grade})`,
    subtitle: `${evalRes.archetype} • Brisbane 2032 Olympic Final`,
    eventLabel: `${ev.label} (LCM)`,
    distanceYards: ev.distanceYards,
    strokeProfile: ev.strokeProfile,
    poolCourse: 'LCM',
    visualLengths: ev.visualLengths,
    gameplayTargetSec: ev.gameplayTargetSec,
    playerTargetTimeSec: evalRes.projectedTimeSec,
    yardsPerVisualLength: ev.yardsPerVisualLength,
    playerName: 'Custom Thomas',
    playerTeam: 'BUILD',
    playerCapColor: TEAM_USA_THEME.capColor,
    playerSuitColor: '#0A3161',
    playerAccentColor: '#FACC15',
    playerLaneNumber: 4,
    laneCount: 8,
    stats: {
      speed: picks.speed.rating,
      endurance: picks.endurance.rating,
      underwaters: picks.underwaters.rating,
      composure: picks.composure.rating,
      strokeRatings: {
        backstroke: strokeVal,
        freestyle: strokeVal,
        butterfly: strokeVal,
        breaststroke: strokeVal,
      },
    },
    fatigue: 12,
    taperBonus: 92,
    startingStamina: 100,
    goldTurnBoostMult: 1 + Math.max(0, picks.underwaters.rating - 85) * 0.012,
    staminaRecoveryMult: 1 + Math.max(0, picks.endurance.rating - 85) * 0.01,
    startBoostMult: 1 + Math.max(0, picks.composure.rating - 85) * 0.01,
    hasMirroredGoggles: true,
    suitVisualTier: 'gold',
    isOlympicArena: true,
    recordLine: { label: 'GOLD PACE', targetTimeSec: goldLcm },
    secretBoost,
    rivals,
    seed: Math.floor(Date.now() % 100000),
  };
}
