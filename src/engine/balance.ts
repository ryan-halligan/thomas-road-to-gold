import type { EventStrokeProfile, StrokeId } from './raceEngine';

export type PlayableEventId = '200-bk' | '100-bk' | '200-fr' | '200-im' | '200-fl';
export type TrainingFocusId = 'yardage' | 'power' | 'underwaters' | 'taper' | 'academics';

export interface EventDefinition {
  id: PlayableEventId;
  label: string;
  shortLabel: string;
  distanceYards: 100 | 200;
  visualLengths: 2 | 4;
  yardsPerVisualLength: 50;
  strokeProfile: EventStrokeProfile;
  primaryStroke: StrokeId;
  gameplayTargetSec: number;
  /** Real verified MySwimIO SCY baseline time (Dec 2026, Age 14) */
  baselineScySec: number;
  /** Realistic Olympic Gold winning time in SCY-equivalent speed */
  olympicGoldScySec: number;
  /** Realistic U.S. Olympic Trials Final / Top-2 cut in SCY-equivalent */
  trialsCutScySec: number;
  /** SCY -> LCM display multiplier (~1.13–1.15 depending on stroke/distance) */
  lcmFactor: number;
  /** Approximate Power Point baseline anchor */
  baselinePowerPts: number;
}

/**
 * SINGLE CENTRALIZED TUNING FILE (`src/engine/balance.ts`)
 * Adjust values here to tune career difficulty (~10 runs to Olympic Gold on fresh saves),
 * training curves, fatigue/taper payoff, and recruiting cutoffs.
 */
export const BALANCE = {
  /** Thomas's exact starting attributes at Age 14 (Dynamo Swim Club) */
  startingStats: {
    speed: 60,
    endurance: 61,
    underwaters: 63,
    composure: 58,
    gpa: 3.45,
    fatigue: 22,
    taperBonus: 22,
    strokeRatings: {
      backstroke: 70,
      freestyle: 60,
      butterfly: 54,
      breaststroke: 56,
    } as Record<StrokeId, number>,
  },

  /** Maximum core attribute / stroke rating */
  maxStat: 99,
  maxGpa: 4.0,

  /** Real Dec 2026 MySwimIO reference times kept for bio/profile display */
  realReferenceTimes: {
    '200-bk': '1:58.01',
    '100-bk': '54.90',
    '400-im': '4:21.91',
    '200-im': '2:03.21',
    '200-fr': '1:53.06',
    '100-fr': '51.91',
    '500-fr': '5:06.10',
    '200-fl': '2:10.38',
  },

  /** Training turns before each milestone meet (snappy 10–15 min run length) */
  trainingTurnsPerActMeet: {
    act1: 2,
    act2: 2,
    act3: 3,
    act4: 2,
  },

  /** Per-session training deltas (tuned for true ~4–8 run roguelite Gold curve) */
  training: {
    yardage: {
      endurance: 3.1,
      strokePrimary: 1.5,
      strokeSecondary: 0.7,
      fatigue: 21,
      taperDelta: -11,
      gpaDelta: -0.02,
      fitnessBank: 6,
    },
    power: {
      speed: 3.1,
      strokePrimary: 1.7,
      strokeSecondary: 0.6,
      fatigue: 24,
      taperDelta: -13,
      gpaDelta: -0.02,
      fitnessBank: 7,
    },
    underwaters: {
      underwaters: 3.5,
      composure: 1.6,
      strokePrimary: 1.2,
      fatigue: 15,
      taperDelta: -6,
      gpaDelta: 0.0,
      fitnessBank: 4,
    },
    taper: {
      /** Rest converts banked fitness into Taper Peak! */
      fatigue: -29,
      taperGainBase: 24,
      taperFromFitnessRatio: 0.82,
      composure: 1.5,
      gpaDelta: 0.04,
    },
    academics: {
      gpaDelta: 0.16,
      fatigue: -15,
      composure: 1.9,
      taperGain: 7,
    },
  },

  /**
   * Race-engine Taper & Fatigue tuning.
   * Wired directly into `src/engine/raceEngine.ts` and `src/engine/sim.ts`!
   */
  taper: {
    /** Max speed multiplier gain at 100 Taper Peak inside the race engine */
    maxRaceSpeedBoost: 0.048,
    /** Max projected-time seconds dropped (on a 200yd baseline) at 100 Taper Peak */
    maxProjectedDrop200Sec: 3.0,
    /** Threshold shown as "PEAKED" in HUD */
    peakThreshold: 74,
  },

  fatigue: {
    /** Above this fatigue, "HEAVY LEGS" triggers late-lap drag & HUD warning! */
    heavyLegsThreshold: 75,
    /** Length progress after which Heavy Legs hits hardest in a race */
    heavyLegsStartFraction: 0.42,
    /** Extra water drag multiplier when Heavy Legs is active */
    heavyLegsDragMult: 1.65,
    /** Extra stamina cost multiplier when Heavy Legs is active */
    heavyLegsStaminaMult: 1.55,
    /** Max velocity cap reduction when Heavy Legs is active */
    heavyLegsSpeedPenalty: 0.085,
    /** Projected-time penalty in seconds (200yd) when fatigue > 75 */
    projectedPenaltyMaxSec: 4.2,
  },

  /**
   * Deterministic time-drop weights per point gained above Age-14 baseline.
   * Tuned so Run 1 (0 perks) is a fierce underdog fight in Act 3–4, while
   * Legacy Perks + smart tapering + gold turns unlock Olympic Gold in ~4–8 runs!
   */
  progressionWeights: {
    speedWeight: 0.11,
    enduranceWeight: 0.095,
    underwatersWeight: 0.085,
    composureWeight: 0.05,
    strokePrimaryWeight: 0.145,
    /** Fraction of max 200yd drop applied to 100yd races */
    distanceScale100: 0.48,
  },

  /** Act advancement passive season-growth bumps (natural teenage/college growth) */
  actGrowthBonus: {
    toAct2: { speed: 1.8, endurance: 1.8, underwaters: 1.5, composure: 1.5, strokeAll: 1.8 },
    toAct3: { speed: 2.2, endurance: 2.2, underwaters: 1.8, composure: 1.8, strokeAll: 2.2 },
    toAct4: { speed: 1.6, endurance: 1.6, underwaters: 1.5, composure: 1.5, strokeAll: 1.6 },
  },

  /** Dual-meet auto-sim reward scale */
  dualMeet: {
    statBump: 0.8,
    fatigueBump: 6,
  },

  /** Recruiting qualification bonus multiplier */
  recruiting: {
    powerPtsPerSecFaster200: 9.8,
  },

  /** Olympic qualification & Multi-Event Gauntlet stamina carry-over */
  olympics: {
    usTrialsTopN: 2,
    taiwanDirectBerthCutBonusSec: 2.2,
    /** Biting funding penalty (-28% training growth!) */
    taiwanTrainingBuffMult: 0.72,
    /** Starting Energy % per race depending on how many Olympic events Thomas enters */
    scheduleEnergyByCount: {
      1: [100],
      2: [95, 78],
      3: [90, 70, 52],
    } as Record<1 | 2 | 3, number[]>,
  },
} as const;

export const PLAYABLE_EVENTS: Record<PlayableEventId, EventDefinition> = {
  '200-bk': {
    id: '200-bk',
    label: '200 Backstroke',
    shortLabel: '200 BK',
    distanceYards: 200,
    visualLengths: 4,
    yardsPerVisualLength: 50,
    strokeProfile: 'backstroke',
    primaryStroke: 'backstroke',
    gameplayTargetSec: 27,
    baselineScySec: 118.01, // 1:58.01
    olympicGoldScySec: 98.40, // ~1:38.40 SCY equiv (1:53.0 LCM)
    trialsCutScySec: 101.60, // ~1:41.60 SCY equiv
    lcmFactor: 1.148,
    baselinePowerPts: 778,
  },
  '100-bk': {
    id: '100-bk',
    label: '100 Backstroke',
    shortLabel: '100 BK',
    distanceYards: 100,
    visualLengths: 2,
    yardsPerVisualLength: 50,
    strokeProfile: 'backstroke',
    primaryStroke: 'backstroke',
    gameplayTargetSec: 15,
    baselineScySec: 54.90,
    olympicGoldScySec: 45.20, // ~45.20 SCY equiv (51.8 LCM)
    trialsCutScySec: 46.85,
    lcmFactor: 1.146,
    baselinePowerPts: 771,
  },
  '200-fr': {
    id: '200-fr',
    label: '200 Freestyle',
    shortLabel: '200 FR',
    distanceYards: 200,
    visualLengths: 4,
    yardsPerVisualLength: 50,
    strokeProfile: 'freestyle',
    primaryStroke: 'freestyle',
    gameplayTargetSec: 26,
    baselineScySec: 113.06, // 1:53.06
    olympicGoldScySec: 92.80, // ~1:32.80 SCY equiv
    trialsCutScySec: 95.80,
    lcmFactor: 1.132,
    baselinePowerPts: 629,
  },
  '200-im': {
    id: '200-im',
    label: '200 Individual Medley',
    shortLabel: '200 IM',
    distanceYards: 200,
    visualLengths: 4,
    yardsPerVisualLength: 50,
    strokeProfile: 'im',
    primaryStroke: 'backstroke', // IM uses blended stroke average in sim.ts
    gameplayTargetSec: 28,
    baselineScySec: 123.21, // 2:03.21
    olympicGoldScySec: 101.90, // ~1:41.90 SCY equiv
    trialsCutScySec: 105.20,
    lcmFactor: 1.145,
    baselinePowerPts: 712,
  },
  '200-fl': {
    id: '200-fl',
    label: '200 Butterfly',
    shortLabel: '200 FL',
    distanceYards: 200,
    visualLengths: 4,
    yardsPerVisualLength: 50,
    strokeProfile: 'butterfly',
    primaryStroke: 'butterfly',
    gameplayTargetSec: 28,
    baselineScySec: 130.38, // 2:10.38
    olympicGoldScySec: 100.80, // ~1:40.80 SCY equiv (Uncle Tim's event!)
    trialsCutScySec: 104.20,
    lcmFactor: 1.142,
    baselinePowerPts: 590,
  },
};

export const PLAYABLE_EVENT_ORDER: PlayableEventId[] = [
  '200-bk',
  '100-bk',
  '200-fr',
  '200-im',
  '200-fl',
];

export const TRAINING_OPTIONS: {
  id: TrainingFocusId;
  label: string;
  tag: string;
  summary: string;
}[] = [
  {
    id: 'yardage',
    label: 'Yardage Block',
    tag: '+END / +FAT',
    summary: 'Big aerobic set. Builds Endurance & primary stroke, adds Fatigue.',
  },
  {
    id: 'power',
    label: 'Power Sprints',
    tag: '+SPD / +FAT',
    summary: 'Parachutes & race-pace 25s. Max Speed boost, heavy Fatigue.',
  },
  {
    id: 'underwaters',
    label: 'Underwaters & Turns',
    tag: '+UW / +COMP',
    summary: 'Breakouts past 15m & crisp flip turns. Moderate Fatigue.',
  },
  {
    id: 'taper',
    label: 'Taper & Recovery',
    tag: '+PEAK / -FAT',
    summary: 'Rest, sleep, & mobility. Converts Fitness into Taper Peak!',
  },
  {
    id: 'academics',
    label: 'Study & Recharge',
    tag: '+GPA / -FAT',
    summary: 'Boosts GPA for Stanford/Duke/GT offers & lowers stress.',
  },
];
