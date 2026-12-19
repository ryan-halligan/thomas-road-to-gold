import type { PlayableEventId } from '../engine/balance';

export const META_STORAGE_KEY = 'thomas_rtg_meta_v1';

export type LegacyPerkId =
  | 'branches-ribbons'
  | 'parka-zen'
  | 'dynamo-grit'
  | 'bowman-underwaters'
  | 'uncle-tim-mindset'
  | 'halligan-bloodline';

export interface LegacyPerkDef {
  id: LegacyPerkId;
  name: string;
  cost: number;
  bonusLabel: string;
  description: string;
  icon: string;
}

export const LEGACY_PERKS: LegacyPerkDef[] = [
  {
    id: 'branches-ribbons',
    name: 'Branches Ribbons',
    cost: 40,
    bonusLabel: '+4 Starting Speed',
    description: 'Summer-league muscle memory from age 5 gives you faster starts from day one.',
    icon: '🐊',
  },
  {
    id: 'parka-zen',
    name: 'Parka Zen',
    cost: 60,
    bonusLabel: '-15% Training Fatigue',
    description: 'Calm pre-race recovery inside the parka cuts training exhaustion across every act.',
    icon: '🧥',
  },
  {
    id: 'dynamo-grit',
    name: 'Dynamo Grit (#DynaDNA)',
    cost: 80,
    bonusLabel: '+12% Taper Peak Bonus',
    description: 'Coded For Excellence: rest sessions convert more stored fitness into Championship taper.',
    icon: '💚',
  },
  {
    id: 'bowman-underwaters',
    name: 'Bob Bowman Underwaters',
    cost: 100,
    bonusLabel: '+15% Gold Flip-Turn Boost',
    description: 'Relentless 15m dolphin kicks turn every gold wall into a rocket launch.',
    icon: '🚀',
  },
  {
    id: 'uncle-tim-mindset',
    name: "Uncle Tim's Trials Mindset",
    cost: 120,
    bonusLabel: '+12% Stamina Recovery',
    description: 'Channel U.S. Olympic Trials grit to recover faster between alternating strokes.',
    icon: '🦋',
  },
  {
    id: 'halligan-bloodline',
    name: 'Halligan Bloodline',
    cost: 140,
    bonusLabel: '+12% Recruiting Prestige',
    description: 'Legacy family name opens elite Top 25 NCAA doors & extra Power Point pull.',
    icon: '🏛️',
  },
];

export interface RunHistoryRecord {
  id: string;
  timestamp: number;
  outcome: 'olympic-gold' | 'olympic-podium' | 'olympic-finalist' | 'trials-miss';
  actReached: number;
  collegeName: string | null;
  branch: 'usa' | 'taiwan';
  primaryEvent: PlayableEventId;
  bestRank: number;
  powerPts: number;
  familyRankReached: number; // 1 (Thomas Gold) .. 10
  legacyPointsEarned: number;
}

export interface MetaProgress {
  version: 1;
  totalRuns: number;
  goldWins: number;
  medals: number;
  legacyPoints: number;
  totalLegacyEarned: number;
  unlockedPerks: LegacyPerkId[];
  allTimePRsScy: Partial<Record<PlayableEventId, number>>;
  highestFamilyRank: number; // 10 = bottom, 1 = Olympic Gold
  runHistory: RunHistoryRecord[];
  seenIntro: boolean;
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
    allTimePRsScy: {},
    highestFamilyRank: 10,
    runHistory: [],
    seenIntro: false,
  };
}

export function loadMetaProgress(): MetaProgress {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return createDefaultMeta();
    const parsed = JSON.parse(raw) as Partial<MetaProgress>;
    if (!parsed || parsed.version !== 1) return createDefaultMeta();
    return {
      ...createDefaultMeta(),
      ...parsed,
      unlockedPerks: Array.isArray(parsed.unlockedPerks) ? parsed.unlockedPerks : [],
      allTimePRsScy: parsed.allTimePRsScy ?? {},
      runHistory: Array.isArray(parsed.runHistory) ? parsed.runHistory : [],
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
  outcome: 'olympic-gold' | 'olympic-podium' | 'olympic-finalist' | 'trials-miss';
  familyMembersPassed: number;
}): number {
  let pts = params.actReached * 18 + params.meetsCompleted * 6 + params.rivalWins * 8;
  pts += params.jackpotWins * 15;
  pts += params.familyMembersPassed * 5;
  if (params.outcome === 'olympic-finalist') pts += 35;
  if (params.outcome === 'olympic-podium') pts += 65;
  if (params.outcome === 'olympic-gold') pts += 120;
  return Math.round(pts);
}

export function unlockLegacyPerk(meta: MetaProgress, perkId: LegacyPerkId): MetaProgress {
  if (meta.unlockedPerks.includes(perkId)) return meta;
  const def = LEGACY_PERKS.find((p) => p.id === perkId);
  if (!def || meta.legacyPoints < def.cost) return meta;
  const next: MetaProgress = {
    ...meta,
    legacyPoints: meta.legacyPoints - def.cost,
    unlockedPerks: [...meta.unlockedPerks, perkId],
  };
  saveMetaProgress(next);
  return next;
}

export function recordCompletedRun(
  meta: MetaProgress,
  record: RunHistoryRecord,
  runBestTimesScy: Partial<Record<PlayableEventId, number>>
): MetaProgress {
  const mergedPRs: Partial<Record<PlayableEventId, number>> = { ...meta.allTimePRsScy };
  (Object.keys(runBestTimesScy) as PlayableEventId[]).forEach((evId) => {
    const t = runBestTimesScy[evId];
    if (t === undefined) return;
    if (mergedPRs[evId] === undefined || t < mergedPRs[evId]!) {
      mergedPRs[evId] = t;
    }
  });

  const next: MetaProgress = {
    ...meta,
    totalRuns: meta.totalRuns + 1,
    goldWins: meta.goldWins + (record.outcome === 'olympic-gold' ? 1 : 0),
    medals:
      meta.medals +
      (record.outcome === 'olympic-gold' || record.outcome === 'olympic-podium' ? 1 : 0),
    legacyPoints: meta.legacyPoints + record.legacyPointsEarned,
    totalLegacyEarned: meta.totalLegacyEarned + record.legacyPointsEarned,
    allTimePRsScy: mergedPRs,
    highestFamilyRank: Math.min(meta.highestFamilyRank, record.familyRankReached),
    runHistory: [record, ...meta.runHistory].slice(0, 15),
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
