import { HALLIGAN_ACHIEVEMENTS } from '../data/achievements';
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

export interface BuildSwimmerStats {
  draftsCompleted: number;
  racesCompleted: number;
  goldsWon: number;
  dailyRaces: number;
  freeRaces: number;
  meetsRaced: string[];
  meetsWon: string[];
  eventsRaced: string[];
  practiceRaces: number;
  foundSecretBoost: boolean;
}

export function createDefaultBuildStats(): BuildSwimmerStats {
  return {
    draftsCompleted: 0,
    racesCompleted: 0,
    goldsWon: 0,
    dailyRaces: 0,
    freeRaces: 0,
    meetsRaced: [],
    meetsWon: [],
    eventsRaced: [],
    practiceRaces: 0,
    foundSecretBoost: false,
  };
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
  /** V15: 100 Personal & Cross-Mode Achievement Badges */
  unlockedAchievements: string[];
  seenIntro: boolean;
  /** V9: Christmas Morning keepsake ending shown once on first Olympic Gold */
  seenChristmasEnding?: boolean;
  /** V9: Personal unfinished-business hook shown on the Title Screen after a completed run */
  lastUnfinishedGoal?: string | null;
  /** V13+: Highest score achieved in Build a Swimmer mode (displayed as Letter Grade) */
  bestBuildOvr?: number;
  /** V15: Persistent cross-mode & Build a Swimmer counters for 100 achievements */
  buildStats: BuildSwimmerStats;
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
    buildStats: createDefaultBuildStats(),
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
    const rawBuild = parsed.buildStats;
    const buildStats: BuildSwimmerStats = {
      ...createDefaultBuildStats(),
      ...(rawBuild ?? {}),
      meetsRaced: Array.isArray(rawBuild?.meetsRaced) ? rawBuild.meetsRaced : [],
      meetsWon: Array.isArray(rawBuild?.meetsWon) ? rawBuild.meetsWon : [],
      eventsRaced: Array.isArray(rawBuild?.eventsRaced) ? rawBuild.eventsRaced : [],
    };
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
      buildStats,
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

/** V15: Evaluate all lifetime, cross-mode, Legacy Shop, & Century Club achievements */
export function collectMetaAchievements(meta: MetaProgress): string[] {
  const earned: string[] = [];
  const bs = meta.buildStats ?? createDefaultBuildStats();
  const totalPerks = getTotalPerkLevels(meta);
  const anyPerkMaxed = LEGACY_PERKS.some(
    (p) => getPerkLevel(meta.perkLevels, meta.unlockedPerks, p.id) >= p.maxLevel
  );
  const careerEvents = Object.keys(meta.allTimePRsScy ?? {});
  const allEventsRaced = new Set<string>([...careerEvents, ...bs.eventsRaced]);

  // Build cumulative milestones
  if (bs.draftsCompleted >= 1) earned.push('first-draft');
  if (bs.draftsCompleted >= 5) earned.push('draft-addict-5');
  if (bs.draftsCompleted >= 15) earned.push('draft-master-15');
  if (bs.draftsCompleted >= 30) earned.push('draft-legend-30');
  if (bs.racesCompleted >= 1) earned.push('build-first-race');
  if (bs.goldsWon >= 1) earned.push('build-first-gold');
  if (bs.goldsWon >= 10) earned.push('build-10-golds');
  if (bs.dailyRaces >= 1) earned.push('daily-drafter');
  if (bs.freeRaces >= 1) earned.push('free-spinner');
  if (bs.meetsRaced.length >= 7) earned.push('build-meet-collector');
  if (bs.meetsWon.length >= 7) earned.push('build-meet-sweeper');
  if (bs.meetsWon.includes('branches-dual')) earned.push('build-win-branches');
  if (bs.meetsWon.includes('ghsa-state')) earned.push('build-win-ghsa');
  if (bs.meetsWon.includes('dynamo-invite')) earned.push('build-win-dynamo');
  if (bs.meetsWon.includes('ncaa-finals')) earned.push('build-win-ncaa');
  if (bs.meetsWon.includes('us-trials')) earned.push('build-win-trials');
  if (bs.meetsWon.includes('brisbane-final')) earned.push('build-win-brisbane');
  if (bs.meetsWon.includes('legends-wr')) earned.push('build-win-legends');

  // Cross-mode & Meta Mastery
  if (meta.totalRuns >= 1 && bs.racesCompleted >= 1) earned.push('two-way-swimmer');
  if (meta.goldWins >= 1 && bs.meetsWon.includes('brisbane-final')) {
    earned.push('double-gold-champ');
  }
  if (meta.totalRuns >= 3 && bs.racesCompleted >= 10) earned.push('dual-mode-veteran');
  if (allEventsRaced.size >= 6) earned.push('event-explorer');
  if (bs.practiceRaces >= 1) earned.push('practice-warrior');
  if (bs.foundSecretBoost) earned.push('secret-turbo');
  if (meta.seenIntro) earned.push('christmas-spirit');

  // Legacy Shop & Lifetime Totals
  if (totalPerks >= 1) earned.push('first-perk');
  if (totalPerks >= 5) earned.push('perk-collector-5');
  if (totalPerks >= 12) earned.push('perk-collector-12');
  if (totalPerks >= 20) earned.push('perk-collector-20');
  if (anyPerkMaxed) earned.push('perk-maxed-one');
  if (totalPerks >= TOTAL_LEGACY_PERK_LEVELS) earned.push('perk-maxed-all');
  if (meta.totalLegacyEarned >= 250) earned.push('lp-earner-250');
  if (meta.totalLegacyEarned >= 1000) earned.push('lp-earner-1000');
  if (meta.totalLegacyEarned >= 3000) earned.push('lp-earner-3000');
  if (meta.totalRuns >= 3) earned.push('career-veteran-3');
  if (meta.goldWins >= 5) earned.push('gold-collector-5');

  // Check cross-mode trophy count (10+ Career AND 10+ Build)
  const existingSet = new Set<string>([...meta.unlockedAchievements, ...earned]);
  let careerCount = 0;
  let buildCount = 0;
  for (const def of HALLIGAN_ACHIEVEMENTS) {
    if (!existingSet.has(def.id)) continue;
    if (def.category === 'career') careerCount += 1;
    else if (def.category === 'build') buildCount += 1;
  }
  if (careerCount >= 10 && buildCount >= 10) {
    earned.push('halligan-all-rounder');
    existingSet.add('halligan-all-rounder');
  }

  // #100: The Halligan Century (all 99 other achievements unlocked)
  const nonCenturyTotal = HALLIGAN_ACHIEVEMENTS.length - 1;
  const nonCenturyEarned = HALLIGAN_ACHIEVEMENTS.filter(
    (a) => a.id !== 'century-halligan-goat' && existingSet.has(a.id)
  ).length;
  if (nonCenturyEarned >= nonCenturyTotal) {
    earned.push('century-halligan-goat');
  }

  return earned;
}

/** Idempotently unlock one or more achievements + auto-evaluate cross-mode meta trophies */
export function unlockAchievements(
  meta: MetaProgress,
  ids: string[]
): { meta: MetaProgress; newlyUnlocked: string[] } {
  const existing = Array.isArray(meta.unlockedAchievements)
    ? meta.unlockedAchievements
    : [];
  const firstPassNew = ids.filter(Boolean).filter((id, idx, arr) => !existing.includes(id) && arr.indexOf(id) === idx);
  const interim: MetaProgress =
    firstPassNew.length > 0
      ? { ...meta, unlockedAchievements: [...existing, ...firstPassNew] }
      : meta;
  const metaEarned = collectMetaAchievements(interim);
  const secondPassNew = metaEarned.filter(
    (id, idx, arr) => !interim.unlockedAchievements.includes(id) && arr.indexOf(id) === idx
  );
  const newlyUnlocked = [...firstPassNew, ...secondPassNew];
  if (newlyUnlocked.length === 0) {
    return { meta, newlyUnlocked: [] };
  }
  const next: MetaProgress = {
    ...interim,
    unlockedAchievements: [...interim.unlockedAchievements, ...secondPassNew],
  };
  saveMetaProgress(next);
  return { meta: next, newlyUnlocked };
}

/** V15: Record a completed Build a Swimmer draft & unlock draft achievements */
export function recordBuildDraft(
  meta: MetaProgress,
  extraAchievementIds: string[]
): { meta: MetaProgress; newlyUnlocked: string[] } {
  const bs = meta.buildStats ?? createDefaultBuildStats();
  const updated: MetaProgress = {
    ...meta,
    buildStats: {
      ...bs,
      draftsCompleted: bs.draftsCompleted + 1,
    },
  };
  saveMetaProgress(updated);
  return unlockAchievements(updated, ['first-draft', ...extraAchievementIds]);
}

/** V15: Award LP + record Build a Swimmer race stats & achievements */
export function awardBuildSwimmerBonus(
  meta: MetaProgress,
  lpAmount: number,
  buildScore: number,
  raceInfo?: {
    meetId: string;
    eventId: PlayableEventId;
    variant: 'daily' | 'free';
    rank: number;
    extraAchievementIds?: string[];
  }
): { meta: MetaProgress; newlyUnlocked: string[] } {
  const bs = meta.buildStats ?? createDefaultBuildStats();
  const wonGold = raceInfo ? raceInfo.rank === 1 : false;
  const nextMeetsRaced = raceInfo
    ? Array.from(new Set([...bs.meetsRaced, raceInfo.meetId]))
    : bs.meetsRaced;
  const nextMeetsWon =
    raceInfo && wonGold
      ? Array.from(new Set([...bs.meetsWon, raceInfo.meetId]))
      : bs.meetsWon;
  const nextEventsRaced = raceInfo
    ? Array.from(new Set([...bs.eventsRaced, raceInfo.eventId]))
    : bs.eventsRaced;

  const updated: MetaProgress = {
    ...meta,
    legacyPoints: meta.legacyPoints + Math.max(0, Math.round(lpAmount)),
    totalLegacyEarned: meta.totalLegacyEarned + Math.max(0, Math.round(lpAmount)),
    bestBuildOvr: Math.max(meta.bestBuildOvr ?? 0, Math.round(buildScore)),
    buildStats: {
      ...bs,
      racesCompleted: bs.racesCompleted + (raceInfo ? 1 : 0),
      goldsWon: bs.goldsWon + (wonGold ? 1 : 0),
      dailyRaces: bs.dailyRaces + (raceInfo?.variant === 'daily' ? 1 : 0),
      freeRaces: bs.freeRaces + (raceInfo?.variant === 'free' ? 1 : 0),
      meetsRaced: nextMeetsRaced,
      meetsWon: nextMeetsWon,
      eventsRaced: nextEventsRaced,
    },
  };
  saveMetaProgress(updated);
  return unlockAchievements(updated, raceInfo?.extraAchievementIds ?? []);
}

export function recordPracticeRaceMeta(
  meta: MetaProgress,
  eventId?: PlayableEventId
): { meta: MetaProgress; newlyUnlocked: string[] } {
  const bs = meta.buildStats ?? createDefaultBuildStats();
  const updated: MetaProgress = {
    ...meta,
    buildStats: {
      ...bs,
      practiceRaces: bs.practiceRaces + 1,
      eventsRaced: eventId ? Array.from(new Set([...bs.eventsRaced, eventId])) : bs.eventsRaced,
    },
  };
  saveMetaProgress(updated);
  return unlockAchievements(updated, ['practice-warrior']);
}

export function recordSecretBoostMeta(
  meta: MetaProgress
): { meta: MetaProgress; newlyUnlocked: string[] } {
  const bs = meta.buildStats ?? createDefaultBuildStats();
  if (bs.foundSecretBoost) return { meta, newlyUnlocked: [] };
  const updated: MetaProgress = {
    ...meta,
    buildStats: { ...bs, foundSecretBoost: true },
  };
  saveMetaProgress(updated);
  return unlockAchievements(updated, ['secret-turbo']);
}
