import type { EventStrokeProfile, StrokeId } from './raceEngine';

export type PlayableEventId = '200-bk' | '100-bk' | '50-fr' | '200-fr' | '200-im' | '200-fl';
export type TrainingFocusId = 'yardage' | 'power' | 'underwaters' | 'taper' | 'academics';

export interface EventDefinition {
  id: PlayableEventId;
  label: string;
  shortLabel: string;
  distanceYards: 50 | 100 | 200;
  visualLengths: 1 | 2 | 4;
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

  /** Per-session training deltas (Goldilocks ~3–5 run roguelite Gold curve) */
  training: {
    yardage: {
      endurance: 3.6,
      strokePrimary: 1.8,
      strokeSecondary: 0.8,
      fatigue: 19,
      taperDelta: -10,
      gpaDelta: -0.02,
      fitnessBank: 7,
    },
    power: {
      speed: 3.6,
      strokePrimary: 2.0,
      strokeSecondary: 0.7,
      fatigue: 22,
      taperDelta: -12,
      gpaDelta: -0.02,
      fitnessBank: 8,
    },
    underwaters: {
      underwaters: 4.0,
      composure: 1.9,
      strokePrimary: 1.4,
      fatigue: 13,
      taperDelta: -5,
      gpaDelta: 0.0,
      fitnessBank: 5,
    },
    taper: {
      /** Rest converts banked fitness into Taper Peak! */
      fatigue: -30,
      taperGainBase: 26,
      taperFromFitnessRatio: 0.85,
      composure: 1.7,
      gpaDelta: 0.04,
    },
    academics: {
      gpaDelta: 0.16,
      fatigue: -16,
      composure: 2.0,
      taperGain: 8,
    },
  },

  /**
   * Race-engine Taper & Fatigue tuning.
   * Wired directly into `src/engine/raceEngine.ts` and `src/engine/sim.ts`!
   */
  taper: {
    /** Max speed multiplier gain at 100 Taper Peak inside the race engine */
    maxRaceSpeedBoost: 0.026,
    /** Max projected-time seconds dropped (on a 200yd baseline) at 100 Taper Peak */
    maxProjectedDrop200Sec: 1.9,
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
    projectedPenaltyMaxSec: 4.4,
  },

  /**
   * V8 Realistic Progression Weights (physically believable times across all 4 acts):
   * - Act 1 (Age 14–15): 1:58 -> 1:53 SCY (200 Back)
   * - Act 2 (Age 16–17): 1:52 -> 1:46 SCY
   * - Act 3 (Age 18–19): 1:45 -> 1:39 SCY
   * - Act 4 (Age 20 LCM): 1:59 -> 1:52.8–1:53.6 LCM Gold (never 1:47!)
   */
  progressionWeights: {
    speedWeight: 0.105,
    enduranceWeight: 0.088,
    underwatersWeight: 0.08,
    composureWeight: 0.05,
    strokePrimaryWeight: 0.16,
    /** Fraction of max 200yd drop applied to 100yd & 50yd races */
    distanceScale100: 0.48,
    distanceScale50: 0.24,
  },

  /** Act advancement passive season-growth bumps (realistic teenage/college progression) */
  actGrowthBonus: {
    toAct2: { speed: 1.8, endurance: 1.8, underwaters: 1.5, composure: 1.5, strokeAll: 1.8 },
    toAct3: { speed: 2.2, endurance: 2.2, underwaters: 1.8, composure: 1.8, strokeAll: 2.2 },
    toAct4: { speed: 1.6, endurance: 1.6, underwaters: 1.4, composure: 1.4, strokeAll: 1.6 },
  },

  /** Dual-meet auto-sim reward scale */
  dualMeet: {
    statBump: 0.8,
    fatigueBump: 6,
  },

  /** Recruiting qualification bonus multiplier (allows real 0-offer fail state!) */
  recruiting: {
    powerPtsPerSecFaster200: 15.8,
  },

  /** Olympic qualification & Multi-Event Gauntlet stamina carry-over */
  olympics: {
    usTrialsTopN: 2,
    ncaaAdvanceTopN: 6,
    taiwanDirectBerthCutBonusSec: 2.4,
    /** Biting funding penalty (-28% training growth!) */
    taiwanTrainingBuffMult: 0.72,
    /** Starting Energy % per race depending on how many events Thomas enters */
    scheduleEnergyByCount: {
      1: [100],
      2: [95, 80],
      3: [92, 74, 56],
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
    olympicGoldScySec: 98.65, // ~1:38.65 SCY equiv (~1:53.25 LCM Gold)
    trialsCutScySec: 101.60, // ~1:41.60 SCY equiv
    lcmFactor: 1.148,
    baselinePowerPts: 675,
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
    olympicGoldScySec: 45.35, // ~45.35 SCY equiv (51.97 LCM)
    trialsCutScySec: 46.85,
    lcmFactor: 1.146,
    baselinePowerPts: 668,
  },
  '50-fr': {
    id: '50-fr',
    label: '50 Freestyle',
    shortLabel: '50 FR',
    distanceYards: 50,
    visualLengths: 1,
    yardsPerVisualLength: 50,
    strokeProfile: 'freestyle',
    primaryStroke: 'freestyle',
    gameplayTargetSec: 9.5,
    baselineScySec: 23.45,
    olympicGoldScySec: 18.75,
    trialsCutScySec: 19.45,
    lcmFactor: 1.125,
    baselinePowerPts: 635,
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
    olympicGoldScySec: 92.95, // ~1:32.95 SCY equiv (~1:45.2 LCM)
    trialsCutScySec: 95.80,
    lcmFactor: 1.132,
    baselinePowerPts: 615,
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
    olympicGoldScySec: 102.05, // ~1:42.05 SCY equiv (~1:56.8 LCM)
    trialsCutScySec: 105.20,
    lcmFactor: 1.145,
    baselinePowerPts: 648,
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
    olympicGoldScySec: 101.00, // ~1:41.00 SCY equiv (~1:55.3 LCM)
    trialsCutScySec: 104.20,
    lcmFactor: 1.142,
    baselinePowerPts: 590,
  },
};

export const PLAYABLE_EVENT_ORDER: PlayableEventId[] = [
  '200-bk',
  '100-bk',
  '50-fr',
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
