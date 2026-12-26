import type { PlayableEventId } from '../engine/balance';

export const META_STORAGE_KEY = 'thomas_rtg_meta_v1';

export type LegacyPerkId =
  | 'branches-ribbons'
  | 'parka-zen'
  | 'dynamo-grit'
  | 'bowman-underwaters'
  | 'uncle-tim-mindset'
  | 'halligan-bloodline';

export type LegacyPerkLevels = Partial<Record<LegacyPerkId, number>>;

export interface LegacyPerkDef {
  id: LegacyPerkId;
  name: string;
  /** Level 1 entry cost (kept for backward compatibility) */
  cost: number;
  /** Escalating LP cost for each level (length === maxLevel) */
  levelCosts: number[];
  maxLevel: number;
  /** Numeric bonus added per level */
  effectPerLevel: number;
  /** Formats the cumulative bonus at a given level (1..maxLevel) */
  formatBonus: (level: number) => string;
  bonusLabel: string;
  description: string;
  icon: string;
}

export const LEGACY_PERKS: LegacyPerkDef[] = [
  {
    id: 'branches-ribbons',
    name: 'Branches Ribbons',
    cost: 40,
    levelCosts: [40, 95, 180],
    maxLevel: 3,
    effectPerLevel: 2,
    formatBonus: (lvl) => `+${lvl * 2} Starting Speed`,
    bonusLabel: '+2 Speed / Lv (Max +6)',
    description: 'Summer-league muscle memory from age 5 gives you faster starts from day one.',
    icon: '🐊',
  },
  {
    id: 'parka-zen',
    name: 'Parka Zen',
    cost: 60,
    levelCosts: [60, 140, 260],
    maxLevel: 3,
    effectPerLevel: 6,
    formatBonus: (lvl) => `-${lvl * 6}% Training Fatigue`,
    bonusLabel: '-6% Fatigue / Lv (Max -18%)',
    description: 'Calm pre-race recovery inside the parka cuts training exhaustion across every act.',
    icon: '🧥',
  },
  {
    id: 'dynamo-grit',
    name: 'Dynamo Grit (#DynaDNA)',
    cost: 80,
    levelCosts: [80, 165, 290, 460],
    maxLevel: 4,
    effectPerLevel: 4,
    formatBonus: (lvl) => `+${lvl * 4}% Taper Peak Bonus`,
    bonusLabel: '+4% Taper / Lv (Max +16%)',
    description: 'Coded For Excellence: rest sessions convert more stored fitness into Championship taper.',
    icon: '💚',
  },
  {
    id: 'bowman-underwaters',
    name: 'Bob Bowman Underwaters',
    cost: 100,
    levelCosts: [100, 210, 360, 560],
    maxLevel: 4,
    effectPerLevel: 5,
    formatBonus: (lvl) => `+${lvl * 5}% Gold Flip-Turn Boost`,
    bonusLabel: '+5% Gold Turn / Lv (Max +20%)',
    description: 'Relentless 15m dolphin kicks turn every gold wall into a rocket launch.',
    icon: '🚀',
  },
  {
    id: 'uncle-tim-mindset',
    name: "Uncle Tim's Trials Mindset",
    cost: 120,
    levelCosts: [120, 240, 400, 610, 880],
    maxLevel: 5,
    effectPerLevel: 4,
    formatBonus: (lvl) => `+${lvl * 4}% Stamina Recovery`,
    bonusLabel: '+4% Stamina / Lv (Max +20%)',
    description: 'Channel U.S. Olympic Trials grit to recover faster between alternating strokes.',
    icon: '🦋',
  },
  {
    id: 'halligan-bloodline',
    name: 'Halligan Bloodline',
    cost: 140,
    levelCosts: [140, 270, 440, 660, 940, 1280],
    maxLevel: 6,
    effectPerLevel: 3,
    formatBonus: (lvl) => `+${lvl * 3}% Recruiting Prestige`,
    bonusLabel: '+3% Prestige / Lv (Max +18%)',
    description: 'Legacy family name opens elite Top 25 NCAA doors & extra Power Point pull.',
    icon: '🏛️',
  },
];

export const TOTAL_LEGACY_PERK_LEVELS = LEGACY_PERKS.reduce(
  (sum, p) => sum + p.maxLevel,
  0
);

export function getLegacyPerkDef(perkId: LegacyPerkId): LegacyPerkDef | undefined {
  return LEGACY_PERKS.find((p) => p.id === perkId);
}

export function normalizePerkLevels(
  perkLevels?: LegacyPerkLevels | null,
  unlockedPerks?: LegacyPerkId[] | null
): LegacyPerkLevels {
  const result: LegacyPerkLevels = {};
  const unlocked = Array.isArray(unlockedPerks) ? unlockedPerks : [];
  for (const def of LEGACY_PERKS) {
    const raw = perkLevels && typeof perkLevels[def.id] === 'number' ? perkLevels[def.id]! : 0;
    const migrated = raw > 0 ? raw : unlocked.includes(def.id) ? 1 : 0;
    const clamped = Math.max(0, Math.min(def.maxLevel, Math.floor(migrated)));
    if (clamped > 0) {
      result[def.id] = clamped;
    }
  }
  return result;
}

export function getPerkLevel(
  perkLevels: LegacyPerkLevels | undefined,
  unlockedPerks: LegacyPerkId[] | undefined,
  perkId: LegacyPerkId
): number {
  const def = getLegacyPerkDef(perkId);
  if (!def) return 0;
  const raw = perkLevels && typeof perkLevels[perkId] === 'number' ? perkLevels[perkId]! : 0;
  const lvl = raw > 0 ? raw : unlockedPerks?.includes(perkId) ? 1 : 0;
  return Math.max(0, Math.min(def.maxLevel, Math.floor(lvl)));
}

export function getPerkNextCost(perkId: LegacyPerkId, currentLevel: number): number | null {
  const def = getLegacyPerkDef(perkId);
  if (!def || currentLevel >= def.maxLevel) return null;
  return def.levelCosts[currentLevel] ?? null;
}

export function getTotalPerkLevels(meta: Pick<MetaProgress, 'perkLevels' | 'unlockedPerks'>): number {
  return LEGACY_PERKS.reduce(
    (sum, def) => sum + getPerkLevel(meta.perkLevels, meta.unlockedPerks, def.id),
    0
  );
}

export type CareerOutcome =
  | 'olympic-gold'
  | 'olympic-podium'
  | 'olympic-finalist'
  | 'trials-finalist'
  | 'trials-miss'
  | 'ncaa-finalist'
  | 'missed-recruiting';

export interface RunHistoryRecord {
  id: string;
  timestamp: number;
  outcome: CareerOutcome;
  actReached: number;
  collegeName: string | null;
  branch: 'usa' | 'taiwan';
  primaryEvent: PlayableEventId;
  bestRank: number;
  powerPts: number;
  familyRankReached: number; // 1 (Thomas Gold) .. 10
  legacyPointsEarned: number;
  /** Accurate multi-event medal tally from this run (B19) */
  goldsEarned?: number;
  medalsEarned?: number;
}

export interface MetaProgress {
  version: 1;
  totalRuns: number;
  goldWins: number;
  medals: number;
  legacyPoints: number;
  totalLegacyEarned: number;
  unlockedPerks: LegacyPerkId[];
  /** V12: Multi-level upgrade ranks per legacy perk */
  perkLevels: LegacyPerkLevels;
  allTimePRsScy: Partial<Record<PlayableEventId, number>>;
  highestFamilyRank: number; // 10 = bottom, 1 = Olympic Gold
  runHistory: RunHistoryRecord[];
  /** Idempotency registry preventing duplicate LP/run/medal awards on reload (B03) */
  awardedRunIds: string[];
  /** V7: 12 Personal "Halligan Dynasty" Achievement Badges */
  unlockedAchievements: string[];
  seenIntro: boolean;
  /** V9: Christmas Morning keepsake ending shown once on first Olympic Gold */
  seenChristmasEnding?: boolean;
  /** V9: Personal unfinished-business hook shown on the Title Screen after a completed run */
  lastUnfinishedGoal?: string | null;
  /** V13: Highest Overall score achieved in Build a Swimmer mode */
  bestBuildOvr?: number;
}

export function createDefaultMeta(): MetaProgress {
  return {
    version: 1,
    totalRuns: 0,
    goldWins: 0,
    medals: 0,
    legacyPoints: 0,
    totalLegacyEarned: 0,
    unlockedPerks: [],
    perkLevels: {},
    allTimePRsScy: {},
    highestFamilyRank: 10,
    runHistory: [],
    awardedRunIds: [],
    unlockedAchievements: [],
    seenIntro: false,
    seenChristmasEnding: false,
    lastUnfinishedGoal: null,
    bestBuildOvr: 0,
  };
}

export function loadMetaProgress(): MetaProgress {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return createDefaultMeta();
    const parsed = JSON.parse(raw) as Partial<MetaProgress>;
    if (!parsed || parsed.version !== 1) return createDefaultMeta();
    const runHistory = Array.isArray(parsed.runHistory) ? parsed.runHistory : [];
    const awardedRunIds = Array.isArray(parsed.awardedRunIds)
      ? parsed.awardedRunIds
      : runHistory.map((r) => r.id);
    const unlockedPerks = Array.isArray(parsed.unlockedPerks) ? parsed.unlockedPerks : [];
    const perkLevels = normalizePerkLevels(parsed.perkLevels, unlockedPerks);
    const syncedUnlocked = Array.from(
      new Set<LegacyPerkId>([
        ...unlockedPerks,
        ...(Object.keys(perkLevels) as LegacyPerkId[]),
      ])
    );
    return {
      ...createDefaultMeta(),
      ...parsed,
      unlockedPerks: syncedUnlocked,
      perkLevels,
      allTimePRsScy: parsed.allTimePRsScy ?? {},
      runHistory,
      awardedRunIds,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return createDefaultMeta();
  }
}

export function saveMetaProgress(meta: MetaProgress): void {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeLegacyPointsForRun(params: {
  actReached: number;
  meetsCompleted: number;
  rivalWins: number;
  jackpotWins: number;
  outcome: CareerOutcome;
  familyMembersPassed: number;
}): number {
  let pts = params.actReached * 18 + params.meetsCompleted * 6 + params.rivalWins * 8;
  pts += params.jackpotWins * 15;
  pts += params.familyMembersPassed * 5;
  if (params.outcome === 'ncaa-finalist') pts += 18;
  if (params.outcome === 'trials-finalist' || params.outcome === 'trials-miss') pts += 24;
  if (params.outcome === 'olympic-finalist') pts += 40;
  if (params.outcome === 'olympic-podium') pts += 70;
  if (params.outcome === 'olympic-gold') pts += 130;
  return Math.round(pts);
}

export function unlockLegacyPerk(meta: MetaProgress, perkId: LegacyPerkId): MetaProgress {
  const def = getLegacyPerkDef(perkId);
  if (!def) return meta;
  const currentLevel = getPerkLevel(meta.perkLevels, meta.unlockedPerks, perkId);
  if (currentLevel >= def.maxLevel) return meta;
  const nextCost = getPerkNextCost(perkId, currentLevel);
  if (nextCost === null || meta.legacyPoints < nextCost) return meta;

  const nextLevels: LegacyPerkLevels = {
    ...normalizePerkLevels(meta.perkLevels, meta.unlockedPerks),
    [perkId]: currentLevel + 1,
  };
  const nextUnlocked = meta.unlockedPerks.includes(perkId)
    ? meta.unlockedPerks
    : [...meta.unlockedPerks, perkId];

  const next: MetaProgress = {
    ...meta,
    legacyPoints: meta.legacyPoints - nextCost,
    unlockedPerks: nextUnlocked,
    perkLevels: nextLevels,
  };
  saveMetaProgress(next);
  return next;
}

export function isRunAlreadyAwarded(meta: MetaProgress, runId: string): boolean {
  return (
    meta.awardedRunIds.includes(runId) ||
    meta.runHistory.some((r) => r.id === runId)
  );
}

export function recordCompletedRun(
  meta: MetaProgress,
  record: RunHistoryRecord,
  runBestTimesScy: Partial<Record<PlayableEventId, number>>,
  lastUnfinishedGoal?: string | null
): MetaProgress {
  // B03: Strict idempotency guard — never double-award LP, runs, or medals on reload!
  if (isRunAlreadyAwarded(meta, record.id)) {
    return meta;
  }

  const mergedPRs: Partial<Record<PlayableEventId, number>> = { ...meta.allTimePRsScy };
  (Object.keys(runBestTimesScy) as PlayableEventId[]).forEach((evId) => {
    const t = runBestTimesScy[evId];
    if (t === undefined) return;
    if (mergedPRs[evId] === undefined || t < mergedPRs[evId]!) {
      mergedPRs[evId] = t;
    }
  });

  // B19: Count exact multi-event medals from this run
  const goldsEarned =
    record.goldsEarned ?? (record.outcome === 'olympic-gold' ? 1 : 0);
  const medalsEarned =
    record.medalsEarned ??
    (record.outcome === 'olympic-gold' || record.outcome === 'olympic-podium' ? 1 : 0);

  const next: MetaProgress = {
    ...meta,
    totalRuns: meta.totalRuns + 1,
    goldWins: meta.goldWins + goldsEarned,
    medals: meta.medals + medalsEarned,
    legacyPoints: meta.legacyPoints + record.legacyPointsEarned,
    totalLegacyEarned: meta.totalLegacyEarned + record.legacyPointsEarned,
    allTimePRsScy: mergedPRs,
    highestFamilyRank: Math.min(meta.highestFamilyRank, record.familyRankReached),
    runHistory: [record, ...meta.runHistory].slice(0, 15),
    awardedRunIds: [...meta.awardedRunIds, record.id].slice(-60),
    lastUnfinishedGoal:
      lastUnfinishedGoal !== undefined ? lastUnfinishedGoal : (meta.lastUnfinishedGoal ?? null),
  };
  saveMetaProgress(next);
  return next;
}

export function markIntroSeen(meta: MetaProgress): MetaProgress {
  if (meta.seenIntro) return meta;
  const next: MetaProgress = { ...meta, seenIntro: true };
  saveMetaProgress(next);
  return next;
}

export function markChristmasEndingSeen(meta: MetaProgress): MetaProgress {
  if (meta.seenChristmasEnding) return meta;
  const next: MetaProgress = { ...meta, seenChristmasEnding: true };
  saveMetaProgress(next);
  return next;
}

/** V7: Idempotently unlock one or more Halligan Dynasty achievement badges */
export function unlockAchievements(
  meta: MetaProgress,
  ids: string[]
): { meta: MetaProgress; newlyUnlocked: string[] } {
  const existing = Array.isArray(meta.unlockedAchievements)
    ? meta.unlockedAchievements
    : [];
  const newlyUnlocked = ids.filter((id, idx) => !existing.includes(id) && ids.indexOf(id) === idx);
  if (newlyUnlocked.length === 0) {
    return { meta, newlyUnlocked: [] };
  }
  const next: MetaProgress = {
    ...meta,
    unlockedAchievements: [...existing, ...newlyUnlocked],
  };
  saveMetaProgress(next);
  return { meta: next, newlyUnlocked };
}

/** V13: Award Legacy Points & track highest OVR from Build a Swimmer finals */
export function awardBuildSwimmerBonus(
  meta: MetaProgress,
  lpAmount: number,
  buildOvr: number
): MetaProgress {
  const next: MetaProgress = {
    ...meta,
    legacyPoints: meta.legacyPoints + Math.max(0, Math.round(lpAmount)),
    totalLegacyEarned: meta.totalLegacyEarned + Math.max(0, Math.round(lpAmount)),
    bestBuildOvr: Math.max(meta.bestBuildOvr ?? 0, Math.round(buildOvr)),
  };
  saveMetaProgress(next);
  return next;
}
