import { BALANCE } from './balance';

export type StrokeId = 'backstroke' | 'freestyle' | 'butterfly' | 'breaststroke';
export type EventStrokeProfile = 'backstroke' | 'freestyle' | 'butterfly' | 'im';

export type RacePhase = 'ready' | 'set' | 'racing' | 'finished';
export type TurnGrade = 'gold' | 'good' | 'miss';
export type StrokeGrade = 'clean' | 'power' | 'stumble';

export type RaceSoundEvent =
  | 'set'
  | 'beep'
  | 'splash-light'
  | 'splash-power'
  | 'splash-uw'
  | 'stumble'
  | 'turn-gold'
  | 'turn-good'
  | 'perfect-breakout'
  | 'photo-finish'
  | 'roar-start'
  | 'roar-stop'
  | 'finish';

export interface SwimmerStats {
  speed: number; // 0-100
  endurance: number; // 0-100
  underwaters: number; // 0-100
  composure: number; // 0-100
  strokeRatings: Record<StrokeId, number>; // 0-100
}

export interface StrokePhysicsProfile {
  id: StrokeId;
  label: string;
  shortLabel: string;
  /** Target comfortable tap rate (taps/sec) for peak efficiency */
  idealTapRate: number;
  /** Velocity impulse per clean alternating tap (fraction of baseSpeed) */
  powerGain: number;
  /** Water drag deceleration rate */
  waterDrag: number;
  /** Stamina cost per clean alternating tap */
  staminaCost: number;
  /** Stamina regeneration per second when gliding / easing off */
  staminaRegen: number;
  /** Visual arm animation speed multiplier */
  animFactor: number;
  /** Whether breaststroke-style pull/kick glide pairs apply */
  isBreastGlide: boolean;
  /** Whether swimmer starts in water facing up */
  inWaterStart: boolean;
  /** UI pill accent color */
  color: string;
}

export const STROKE_PROFILES: Record<StrokeId, StrokePhysicsProfile> = {
  backstroke: {
    id: 'backstroke',
    label: 'Backstroke',
    shortLabel: 'BACK',
    idealTapRate: 5.0,
    powerGain: 0.145,
    waterDrag: 0.9,
    staminaCost: 2.35,
    staminaRegen: 5.6,
    animFactor: 1.0,
    isBreastGlide: false,
    inWaterStart: true,
    color: '#D6E800',
  },
  freestyle: {
    id: 'freestyle',
    label: 'Freestyle',
    shortLabel: 'FREE',
    idealTapRate: 5.8,
    powerGain: 0.14,
    waterDrag: 0.95,
    staminaCost: 2.25,
    staminaRegen: 5.4,
    animFactor: 1.32,
    isBreastGlide: false,
    inWaterStart: false,
    color: '#38BDF8',
  },
  butterfly: {
    id: 'butterfly',
    label: 'Butterfly',
    shortLabel: 'FLY',
    idealTapRate: 4.1,
    powerGain: 0.23,
    waterDrag: 1.1,
    staminaCost: 3.65,
    staminaRegen: 5.8,
    animFactor: 0.86,
    isBreastGlide: false,
    inWaterStart: false,
    color: '#F59E0B',
  },
  breaststroke: {
    id: 'breaststroke',
    label: 'Breaststroke',
    shortLabel: 'BREAST',
    idealTapRate: 3.4,
    powerGain: 0.24,
    waterDrag: 0.56, // Long glide carry after each PULL (L) -> KICK (R) pair!
    staminaCost: 2.55,
    staminaRegen: 6.8,
    animFactor: 0.78,
    isBreastGlide: true,
    inWaterStart: false,
    color: '#A78BFA',
  },
};

export type RaceStrategy = 'front-run' | 'balanced' | 'negative-split';

export interface RivalConfig {
  id: string;
  name: string;
  shortName: string;
  team: string;
  capColor: string;
  suitColor: string;
  targetTimeSec: number;
  pacing: 'frontHalf' | 'even' | 'negative';
  laneNumber: number; // 1-based
  isMainRival?: boolean;
  /** V7: Renders as a translucent golden PB Ghost swimmer */
  isGhost?: boolean;
}

export interface RaceConfig {
  id: string;
  title: string;
  subtitle: string;
  eventLabel: string;
  distanceYards: 50 | 100 | 200;
  strokeProfile: EventStrokeProfile;
  poolCourse: 'SCY' | 'LCM';
  visualLengths: number;
  gameplayTargetSec: number;
  playerTargetTimeSec: number;
  yardsPerVisualLength: number;
  playerName: string;
  playerTeam: string;
  playerCapColor: string;
  playerSuitColor: string;
  playerAccentColor: string;
  playerLaneNumber: number;
  laneCount: 6 | 8;
  stats: SwimmerStats;
  fatigue: number; // 0-100
  taperBonus: number; // 0-100
  /** Starting stamina % for multi-event Olympic gauntlet carry-over (default 100) */
  startingStamina?: number;
  /** Optional legacy perk modifiers */
  goldTurnBoostMult?: number; // e.g., 1.15 for Bob Bowman Underwaters
  staminaRecoveryMult?: number; // e.g., 1.12 for Uncle Tim's Trials Mindset
  /** Pack 5: Tech Suit & Gear Locker visual & reaction hooks */
  startBoostMult?: number; // e.g., 1.05 for Mirrored Racing Goggles
  hasMirroredGoggles?: boolean;
  suitVisualTier?: 'standard' | 'mirrored' | 'fastskin' | 'carbon' | 'gold';
  /** V6: Triggers deeper Olympic arena horn + golden stadium spotlight water reflections */
  isOlympicArena?: boolean;
  /** V7: NBC Broadcast Virtual Record/Pace Line gliding across the water */
  recordLine?: {
    label: string;
    targetTimeSec: number;
  };
  /** Hidden creator/brother turbo boost (+8% speed, -25% stamina burn, wider gold turns) */
  secretBoost?: boolean;
  rivals: RivalConfig[];
  seed?: number;
}

export interface SplitRecord {
  lengthIndex: number;
  distanceLabel: string;
  officialTimeSec: number;
  splitSec: number;
  stroke: StrokeId;
}

export interface SplashParticle {
  x: number; // normalized 0..1 across pool length
  y: number; // lane index float
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'bubble' | 'ripple' | 'gold' | 'slip';
}

export interface FeedbackPopup {
  id: number;
  text: string;
  subtext?: string;
  color: string;
  x: number;
  laneIndex: number;
  age: number;
  maxAge: number;
}

export interface SwimmerState {
  id: string;
  name: string;
  shortName: string;
  team: string;
  isPlayer: boolean;
  isMainRival: boolean;
  isGhost?: boolean;
  laneIndex: number;
  laneNumber: number;
  capColor: string;
  suitColor: string;
  accentColor: string;
  progress: number;
  lengthProgress: number;
  lengthIndex: number;
  direction: 1 | -1;
  speed: number;
  baseSpeed: number;
  stamina: number;
  underwater: boolean;
  underwaterTimer: number;
  underwaterBoost: number;
  /** V9: Illuminated golden-cyan wake after a Gold Flip Turn until breakout */
  perfectBreakoutActive?: boolean;
  finished: boolean;
  finishRealTimeSec: number | null;
  finishOfficialTimeSec: number | null;
  reactionTimeSec: number | null;
  falseStart: boolean;
  strokePhase: number;
  lastStrokeSide: 'L' | 'R' | null;
  surgeGlow: number;
  slipFlash: number;
  flipAnim: number;
  /** 0 = on block/gripping wall, 0..1 = dive arc progress into water */
  diveProgress: number;
  splits: SplitRecord[];
  pacing: 'frontHalf' | 'even' | 'negative';
  aiTargetRealSec: number;
  aiTargetOfficialSec: number;
  aiNextStrokeTimer: number;
}

export interface RaceStatsTracker {
  perfectStrokes: number; // clean alternating taps
  goodStrokes: number;
  slips: number; // stumbles (same-side taps)
  wrongSides: number;
  combo: number;
  maxCombo: number;
  turnsGold: number;
  turnsGood: number;
  turnsMiss: number;
  bestReactionSec: number | null;
  falseStarts: number;
  executionScore: number;
  executionDeltaOfficialSec: number;
}

export interface RaceResult {
  rank: number;
  laneCount: number;
  officialTimeSec: number;
  reactionTimeSec: number;
  falseStart: boolean;
  beatMainRival: boolean;
  mainRivalName: string | null;
  mainRivalTimeSec: number | null;
  deltaToMainRivalSec: number | null;
  splits: SplitRecord[];
  standings: {
    laneNumber: number;
    name: string;
    team: string;
    isPlayer: boolean;
    isMainRival: boolean;
    officialTimeSec: number;
    gapSec: number;
  }[];
  tracker: RaceStatsTracker;
}

export interface RaceState {
  config: RaceConfig;
  phase: RacePhase;
  strategy: RaceStrategy;
  realElapsedSec: number;
  officialClockSec: number;
  setCountdownSec: number;
  setTotalSec: number;
  goBannerTimer: number;
  currentStroke: StrokeId;
  /** Expected next alternating side ('L' | 'R' | null on first tap) */
  expectedSide: 'L' | 'R' | null;
  /** Rolling tap cadence in taps/sec for UI & power scaling */
  currentTapRate: number;
  /** Remaining duration of same-side stumble penalty (seconds) */
  stumbleTimer: number;
  /** Time since last tap (used to detect idle recovery vs rapid tapping) */
  timeSinceLastStroke: number;
  /** Wall flip-turn state */
  turnWindowOpen: boolean;
  /** True on the EXACT frame interval scored as a Gold Turn */
  turnInGoldWindow: boolean;
  turnRingProgress: number;
  turnTriggeredThisLength: boolean;
  queuedTurnGrade: TurnGrade | null;
  lastTurnGrade: TurnGrade | null;
  lastStrokeGrade: StrokeGrade | null;
  /** Transient banner text when IM switches stroke mid-race */
  strokeSwitchBanner: string | null;
  strokeSwitchTimer: number;
  /** Screen shake magnitude (0..1) */
  shake: number;
  swimmers: SwimmerState[];
  playerLaneIndex: number;
  particles: SplashParticle[];
  popups: FeedbackPopup[];
  nextPopupId: number;
  tracker: RaceStatsTracker;
  rngState: number;
  result: RaceResult | null;
  isTaperPeaked: boolean;
  heavyLegsActive: boolean;
  heavyLegsAnnounced: boolean;
  /** Pack 1: Broadcast start type, slow-mo Photo-Finish & crowd roar */
  isBackstrokeStart: boolean;
  photoFinishActive: boolean;
  photoFinishTriggered: boolean;
  photoFinishTimer: number;
  crowdRoarStarted: boolean;
  /** V9: Chase the Red Split — live lap split vs pace target flash */
  lastSplitFlash: {
    id: number;
    splitSec: number;
    deltaSec: number;
    distanceLabel: string;
  } | null;
  /** Pure queue of audio cues consumed by PoolCanvas (keeps engine headless-safe!) */
  soundQueue: RaceSoundEvent[];
}

export const FIXED_DT = 1 / 60;
const UNDERWATER_DISTANCE = 0.25; // ~15m underwater breakout off start & walls
const TURN_ZONE_START = 0.80; // Last ~3.5-5m approach timing ring!
const STUMBLE_DURATION_SEC = 0.35;

function nextRand(state: RaceState): number {
  let t = (state.rngState += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function getStrokeForLength(
  profile: EventStrokeProfile,
  lengthIndex: number,
  totalLengths: number
): StrokeId {
  if (profile !== 'im') return profile;
  const quarter = Math.min(3, Math.floor((lengthIndex / totalLengths) * 4));
  const order: StrokeId[] = ['butterfly', 'backstroke', 'breaststroke', 'freestyle'];
  return order[quarter];
}

export function formatSwimTime(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  if (mins > 0) {
    const wholeSecs = Math.floor(secs);
    const hundredths = Math.round((secs - wholeSecs) * 100);
    if (hundredths === 100) {
      return `${mins + Math.floor((wholeSecs + 1) / 60)}:${String((wholeSecs + 1) % 60).padStart(2, '0')}.00`;
    }
    return `${mins}:${String(wholeSecs).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
  }
  return secs.toFixed(2);
}

export function createQuickPrototype200BackConfig(): RaceConfig {
  return {
    id: 'quick-200-back',
    title: 'GA Age Group State Preview',
    subtitle: 'Dynamo Swim Club • Practice Race',
    eventLabel: '200 Backstroke (SCY)',
    distanceYards: 200,
    strokeProfile: 'backstroke',
    poolCourse: 'SCY',
    visualLengths: 4,
    gameplayTargetSec: 26,
    playerTargetTimeSec: 118.01,
    yardsPerVisualLength: 50,
    playerName: 'Thomas Halligan',
    playerTeam: 'DYNA',
    playerCapColor: '#009A44',
    playerSuitColor: '#04381D',
    playerAccentColor: '#D6E800',
    playerLaneNumber: 4,
    laneCount: 6,
    stats: {
      speed: 72,
      endurance: 74,
      underwaters: 76,
      composure: 74,
      strokeRatings: {
        backstroke: 82,
        freestyle: 72,
        butterfly: 64,
        breaststroke: 68,
      },
    },
    fatigue: 20,
    taperBonus: 45,
    seed: 20261218,
    rivals: [
      { id: 'preston-wheeler', name: 'Preston Wheeler', shortName: 'P. Wheeler', team: 'SA', capColor: '#DC2626', suitColor: '#1E293B', targetTimeSec: 121.4, pacing: 'even', laneNumber: 1 },
      { id: 'john-horback', name: 'John Horback', shortName: 'J. Horback', team: 'SA', capColor: '#B91C1C', suitColor: '#1E293B', targetTimeSec: 119.9, pacing: 'negative', laneNumber: 2 },
      { id: 'parker-wheeler', name: 'Parker Wheeler', shortName: 'Parker W.', team: 'SA', capColor: '#EF4444', suitColor: '#0F172A', targetTimeSec: 117.75, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
      { id: 'johnny-kucek', name: 'Johnny Kucek', shortName: 'J. Kucek', team: 'DYNA', capColor: '#009A44', suitColor: '#064E3B', targetTimeSec: 119.1, pacing: 'even', laneNumber: 5 },
      { id: 'tyler-lyu', name: 'Tyler Lyu', shortName: 'T. Lyu', team: 'SA', capColor: '#991B1B', suitColor: '#1E293B', targetTimeSec: 120.5, pacing: 'negative', laneNumber: 6 },
    ],
  };
}

export function createQuickEventVariant(
  profile: EventStrokeProfile | '100-bk' | '50-fr'
): RaceConfig {
  const base = createQuickPrototype200BackConfig();
  if (profile === 'backstroke') return base;

  if (profile === '100-bk') {
    return {
      ...base,
      id: 'quick-100-back',
      eventLabel: '100 Backstroke (SCY)',
      distanceYards: 100,
      visualLengths: 2,
      strokeProfile: 'backstroke',
      gameplayTargetSec: 14.5,
      playerTargetTimeSec: 54.9,
      rivals: base.rivals.map((r) => ({
        ...r,
        targetTimeSec: Number((54.9 + (r.targetTimeSec - 118.01) * 0.48).toFixed(2)),
      })),
    };
  }

  if (profile === '50-fr') {
    return {
      ...base,
      id: 'quick-50-free',
      eventLabel: '50 Freestyle (SCY)',
      distanceYards: 50,
      visualLengths: 1,
      strokeProfile: 'freestyle',
      gameplayTargetSec: 9.5,
      playerTargetTimeSec: 23.45,
      rivals: base.rivals.map((r) => ({
        ...r,
        targetTimeSec: Number((23.45 + (r.targetTimeSec - 118.01) * 0.24).toFixed(2)),
      })),
    };
  }

  if (profile === 'freestyle') {
    return {
      ...base,
      id: 'quick-200-free',
      eventLabel: '200 Freestyle (SCY)',
      strokeProfile: 'freestyle',
      gameplayTargetSec: 25,
      playerTargetTimeSec: 113.06,
      rivals: base.rivals.map((r) => ({
        ...r,
        targetTimeSec: Number((r.targetTimeSec - 4.95).toFixed(2)),
      })),
    };
  }

  if (profile === 'butterfly') {
    return {
      ...base,
      id: 'quick-200-fly',
      eventLabel: '200 Butterfly (SCY)',
      strokeProfile: 'butterfly',
      gameplayTargetSec: 27,
      playerTargetTimeSec: 130.38,
      rivals: base.rivals.map((r) => ({
        ...r,
        targetTimeSec: Number((r.targetTimeSec + 12.3).toFixed(2)),
      })),
    };
  }

  return {
    ...base,
    id: 'quick-200-im',
    eventLabel: '200 Individual Medley (SCY)',
    strokeProfile: 'im',
    gameplayTargetSec: 27,
    playerTargetTimeSec: 123.21,
    rivals: base.rivals.map((r) => ({
      ...r,
      targetTimeSec: Number((r.targetTimeSec + 5.15).toFixed(2)),
    })),
  };
}

function getTimeScaleRatio(config: RaceConfig): number {
  return config.playerTargetTimeSec / config.gameplayTargetSec;
}

export function createRaceState(config: RaceConfig): RaceState {
  const initialStroke = getStrokeForLength(config.strokeProfile, 0, config.visualLengths);
  const playerLaneIdx = config.playerLaneNumber - 1;
  const ratio = getTimeScaleRatio(config);

  const swimmers: SwimmerState[] = [];
  for (let i = 0; i < config.laneCount; i++) {
    const laneNumber = i + 1;
    if (laneNumber === config.playerLaneNumber) {
      swimmers.push({
        id: 'player',
        name: config.playerName,
        shortName: 'THOMAS',
        team: config.playerTeam,
        isPlayer: true,
        isMainRival: false,
        laneIndex: i,
        laneNumber,
        capColor: config.playerCapColor,
        suitColor: config.playerSuitColor,
        accentColor: config.playerAccentColor,
        progress: 0,
        lengthProgress: 0,
        lengthIndex: 0,
        direction: 1,
        speed: 0,
        baseSpeed: config.visualLengths / config.gameplayTargetSec,
        stamina: Math.max(35, Math.min(100, config.startingStamina ?? 100)),
        underwater: false,
        underwaterTimer: 0,
        underwaterBoost: 0,
        perfectBreakoutActive: false,
        finished: false,
        finishRealTimeSec: null,
        finishOfficialTimeSec: null,
        reactionTimeSec: null,
        falseStart: false,
        strokePhase: 0,
        lastStrokeSide: null,
        surgeGlow: 0,
        slipFlash: 0,
        flipAnim: 0,
        diveProgress: 0,
        splits: [],
        pacing: 'even',
        aiTargetRealSec: config.gameplayTargetSec,
        aiTargetOfficialSec: config.playerTargetTimeSec,
        aiNextStrokeTimer: 0,
      });
    } else {
      const rival = config.rivals.find((r) => r.laneNumber === laneNumber);
      if (!rival) continue;
      const aiTargetRealSec = rival.targetTimeSec / ratio;
      swimmers.push({
        id: rival.id,
        name: rival.name,
        shortName: rival.shortName,
        team: rival.team,
        isPlayer: false,
        isMainRival: Boolean(rival.isMainRival),
        isGhost: Boolean(rival.isGhost),
        laneIndex: i,
        laneNumber,
        capColor: rival.capColor,
        suitColor: rival.suitColor,
        accentColor: '#FFFFFF',
        progress: 0,
        lengthProgress: 0,
        lengthIndex: 0,
        direction: 1,
        speed: 0,
        baseSpeed: config.visualLengths / aiTargetRealSec,
        stamina: 100,
        underwater: false,
        underwaterTimer: 0,
        underwaterBoost: 0,
        finished: false,
        finishRealTimeSec: null,
        finishOfficialTimeSec: null,
        reactionTimeSec: null,
        falseStart: false,
        strokePhase: i * 0.45,
        lastStrokeSide: null,
        surgeGlow: 0,
        slipFlash: 0,
        flipAnim: 0,
        diveProgress: 0,
        splits: [],
        pacing: rival.pacing,
        aiTargetRealSec,
        aiTargetOfficialSec: rival.targetTimeSec,
        aiNextStrokeTimer: 0.1 + (i % 3) * 0.08,
      });
    }
  }

  return {
    config,
    phase: 'ready',
    strategy: 'balanced',
    realElapsedSec: 0,
    officialClockSec: 0,
    setCountdownSec: 1.2,
    setTotalSec: 1.2,
    goBannerTimer: 0,
    currentStroke: initialStroke,
    expectedSide: null,
    currentTapRate: 0,
    stumbleTimer: 0,
    timeSinceLastStroke: 99,
    turnWindowOpen: false,
    turnInGoldWindow: false,
    turnRingProgress: 0,
    turnTriggeredThisLength: false,
    queuedTurnGrade: null,
    lastTurnGrade: null,
    lastStrokeGrade: null,
    strokeSwitchBanner: null,
    strokeSwitchTimer: 0,
    shake: 0,
    swimmers,
    playerLaneIndex: playerLaneIdx,
    particles: [],
    popups: [],
    nextPopupId: 1,
    tracker: {
      perfectStrokes: 0,
      goodStrokes: 0,
      slips: 0,
      wrongSides: 0,
      combo: 0,
      maxCombo: 0,
      turnsGold: 0,
      turnsGood: 0,
      turnsMiss: 0,
      bestReactionSec: null,
      falseStarts: 0,
      executionScore: 0,
      executionDeltaOfficialSec: 0,
    },
    rngState: config.seed ?? 1234567,
    result: null,
    isTaperPeaked: config.taperBonus >= BALANCE.taper.peakThreshold,
    heavyLegsActive: false,
    heavyLegsAnnounced: false,
    isBackstrokeStart: initialStroke === 'backstroke',
    photoFinishActive: false,
    photoFinishTriggered: false,
    photoFinishTimer: 0,
    crowdRoarStarted: false,
    lastSplitFlash: null,
    soundQueue: [],
  };
}

export function getPlayerSwimmer(state: RaceState): SwimmerState {
  const found = state.swimmers.find((s) => s.isPlayer);
  if (found) return found;
  return state.swimmers[0];
}

function getPlayer(state: RaceState): SwimmerState {
  return getPlayerSwimmer(state);
}

function getPlayerVisualX(player: SwimmerState): number {
  return player.direction === 1 ? player.lengthProgress : 1 - player.lengthProgress;
}

function spawnPopup(
  state: RaceState,
  text: string,
  color: string,
  x: number,
  laneIndex: number,
  subtext?: string
) {
  state.popups.push({
    id: state.nextPopupId++,
    text,
    subtext,
    color,
    x: Math.max(0.12, Math.min(0.88, x)),
    laneIndex,
    age: 0,
    maxAge: 0.82,
  });
  if (state.popups.length > 8) state.popups.shift();
}

function spawnSplashBurst(
  state: RaceState,
  swimmer: SwimmerState,
  count: number,
  kind: SplashParticle['kind']
) {
  const visualX =
    swimmer.direction === 1 ? swimmer.lengthProgress : 1 - swimmer.lengthProgress;
  for (let i = 0; i < count; i++) {
    const spreadX = (nextRand(state) - 0.5) * 0.045 - swimmer.direction * 0.015;
    const spreadY = (nextRand(state) - 0.5) * 0.36;
    const color =
      kind === 'gold'
        ? swimmer.accentColor
        : kind === 'slip'
          ? '#FCA5A5'
          : kind === 'bubble'
            ? '#BAE6FD'
            : '#E0F2FE';
    state.particles.push({
      x: visualX,
      y: swimmer.laneIndex + spreadY * 0.45,
      vx: spreadX * 1.4,
      vy: spreadY * 0.4,
      life: 0,
      maxLife: 0.35 + nextRand(state) * 0.35,
      size: kind === 'gold' ? 3.5 + nextRand(state) * 3 : 2 + nextRand(state) * 3.5,
      color,
      kind,
    });
  }
  if (state.particles.length > 260) {
    state.particles.splice(0, state.particles.length - 260);
  }
}

/** V7: Select 1-tap pre-race strategy before launching off the wall/blocks */
export function setRaceStrategy(state: RaceState, strategy: RaceStrategy): void {
  if (state.phase !== 'ready') return;
  state.strategy = strategy;
}

/** Single source of truth for the exact Gold Flip-Turn window */
export function isTurnInGoldWindow(state: RaceState): boolean {
  if (!state.turnWindowOpen || state.turnTriggeredThisLength) return false;
  const player = getPlayerSwimmer(state);
  if (!player) return false;
  const distToWall = Math.abs(player.lengthProgress - 0.945);
  const composureWindow = (state.config.stats.composure / 100) * 0.024;
  const secretWindow = state.config.secretBoost ? 0.025 : 0;
  return distToWall <= 0.05 + composureWindow + secretWindow;
}

export function triggerActionButton(state: RaceState): void {
  const player = getPlayer(state);

  if (state.phase === 'ready') {
    state.phase = 'set';
    const extra = nextRand(state) * 0.55;
    state.setTotalSec = 1.0 + extra;
    state.setCountdownSec = state.setTotalSec;
    state.soundQueue.push('set');
    return;
  }

  if (state.phase === 'set') {
    if (!player.falseStart) {
      player.falseStart = true;
      state.tracker.falseStarts += 1;
      state.shake = 0.65;
      // Honest label matching actual launch physics penalty (no phantom +0.80s claim — B27)
      spawnPopup(state, 'SLOW START!', '#EF4444', 0.14, player.laneIndex, 'EARLY LAUNCH');
      state.soundQueue.push('stumble');
      launchRaceBuzzer(state, true);
    }
    return;
  }

  if (state.phase !== 'racing' || player.finished) return;

  if (player.reactionTimeSec === null) {
    applyStartDive(state, player, Math.max(0.06, state.realElapsedSec));
    return;
  }

  if (state.turnWindowOpen && !state.turnTriggeredThisLength) {
    const inGold = isTurnInGoldWindow(state);
    state.turnTriggeredThisLength = true;
    state.turnInGoldWindow = false;
    const distToWall = Math.abs(player.lengthProgress - 0.945);
    const composureWindow = (state.config.stats.composure / 100) * 0.024;
    let grade: TurnGrade = 'miss';

    if (inGold) {
      grade = 'gold';
    } else if (distToWall <= 0.115 + composureWindow) {
      grade = 'good';
    }

    state.lastTurnGrade = grade;
    state.queuedTurnGrade = grade;
    if (grade === 'gold') {
      state.tracker.turnsGold += 1;
      state.tracker.executionDeltaOfficialSec -= 0.44;
      player.stamina = Math.min(100, player.stamina + 8);
      player.surgeGlow = 1;
      spawnSplashBurst(state, player, 20, 'gold');
      spawnPopup(state, 'GOLD TURN! +SPEED', player.accentColor, getPlayerVisualX(player), player.laneIndex, '15m SURGE');
      state.shake = 0.25;
      state.soundQueue.push('turn-gold');
    } else if (grade === 'good') {
      state.tracker.turnsGood += 1;
      state.tracker.executionDeltaOfficialSec -= 0.12;
      spawnSplashBurst(state, player, 10, 'ripple');
      spawnPopup(state, 'GOOD TURN', '#38BDF8', getPlayerVisualX(player), player.laneIndex);
      state.soundQueue.push('turn-good');
    } else {
      state.tracker.turnsMiss += 1;
      state.tracker.executionDeltaOfficialSec += 0.6;
      player.stamina = Math.max(5, player.stamina - 5);
      player.slipFlash = 0.75;
      spawnSplashBurst(state, player, 12, 'slip');
      spawnPopup(state, 'EARLY TURN', '#F97316', getPlayerVisualX(player), player.laneIndex);
      state.shake = 0.35;
      state.soundQueue.push('stumble');
    }

    if (player.lengthProgress >= 0.95) {
      executeTurn(state, player, grade);
    }
  }
}

function launchRaceBuzzer(state: RaceState, playerFalseStarted: boolean): void {
  state.phase = 'racing';
  state.realElapsedSec = 0;
  state.officialClockSec = 0;
  state.goBannerTimer = 0.72;
  state.soundQueue.push('beep');

  for (const s of state.swimmers) {
    if (s.isPlayer) {
      if (playerFalseStarted) {
        s.reactionTimeSec = 0.55;
        s.speed = s.baseSpeed * 0.5;
        s.underwater = true;
        s.underwaterTimer = 0.7;
        s.underwaterBoost = 0.85;
      } else {
        s.reactionTimeSec = null;
        s.speed = 0;
      }
      continue;
    }
    const aiRt = 0.14 + nextRand(state) * 0.18;
    s.reactionTimeSec = aiRt;
    s.underwater = true;
    s.underwaterTimer = 1.3;
    s.underwaterBoost = 1.02;
    s.speed = s.baseSpeed * 1.04;
    spawnSplashBurst(state, s, 10, 'bubble');
  }
}

function applyStartDive(state: RaceState, player: SwimmerState, reactionSec: number): void {
  player.reactionTimeSec = reactionSec;
  state.tracker.bestReactionSec = reactionSec;

  const uwBonus = 1.0 + (state.config.stats.underwaters - 72) * 0.0025;
  const perkTurnMult = state.config.goldTurnBoostMult ?? 1.0;
  const gearStartMult = state.config.startBoostMult ?? 1.0;
  const frontRunLaunch = state.strategy === 'front-run' ? 1.04 : 1.0;
  player.underwater = true;
  player.underwaterTimer = 1.38;
  player.diveProgress = 0.05;

  if (reactionSec <= 0.22) {
    player.underwaterBoost =
      1.04 * uwBonus * gearStartMult * frontRunLaunch * (1 + (perkTurnMult - 1) * 0.6);
    player.speed = player.baseSpeed * 1.06 * gearStartMult * frontRunLaunch;
    player.surgeGlow = 1;
    state.shake = Math.max(state.shake, 0.3);
    state.tracker.executionDeltaOfficialSec -= 0.36;
    spawnSplashBurst(state, player, 18, 'gold');
    spawnPopup(state, 'ELECTRIC START!', player.accentColor, 0.16, player.laneIndex, `${reactionSec.toFixed(2)}s RT`);
    state.soundQueue.push('turn-gold');
  } else if (reactionSec <= 0.45) {
    player.underwaterBoost = 1.01 * uwBonus;
    player.speed = player.baseSpeed * 1.03;
    state.shake = Math.max(state.shake, 0.22);
    spawnSplashBurst(state, player, 12, 'bubble');
    spawnPopup(state, 'CLEAN START', '#38BDF8', 0.15, player.laneIndex, `${reactionSec.toFixed(2)}s RT`);
    state.soundQueue.push('splash-power');
  } else {
    player.underwaterBoost = 0.89;
    player.speed = player.baseSpeed * 0.9;
    state.shake = Math.max(state.shake, 0.18);
    state.tracker.executionDeltaOfficialSec += 0.3;
    spawnPopup(state, 'LATE START', '#F97316', 0.14, player.laneIndex, `${reactionSec.toFixed(2)}s RT`);
    state.soundQueue.push('splash-light');
  }
}

function executeTurn(state: RaceState, player: SwimmerState, grade: TurnGrade): void {
  const completedLength = player.lengthIndex + 1;
  const completedStroke = state.currentStroke;

  const prevTotal = player.splits.reduce((acc, sp) => acc + sp.splitSec, 0);
  const splitOfficial = Math.max(0.1, state.officialClockSec - prevTotal);
  const distLabel = `${completedLength * state.config.yardsPerVisualLength}`;
  player.splits.push({
    lengthIndex: completedLength,
    distanceLabel: distLabel,
    officialTimeSec: state.officialClockSec,
    splitSec: splitOfficial,
    stroke: completedStroke,
  });

  // V9: Chase the Red Split — live lap split vs virtual pace line / target pace
  const targetTotalSec = state.config.recordLine?.targetTimeSec ?? state.config.playerTargetTimeSec;
  const targetLapSplit = targetTotalSec / Math.max(1, state.config.visualLengths);
  state.lastSplitFlash = {
    id: state.nextPopupId++,
    splitSec: Number(splitOfficial.toFixed(2)),
    deltaSec: Number((splitOfficial - targetLapSplit).toFixed(2)),
    distanceLabel: distLabel,
  };

  player.lengthIndex += 1;
  player.direction = player.direction === 1 ? -1 : 1;
  player.lengthProgress = 0.0;
  player.progress = player.lengthIndex;
  player.flipAnim = 1.0;

  state.currentStroke = getStrokeForLength(
    state.config.strokeProfile,
    player.lengthIndex,
    state.config.visualLengths
  );

  const uwScale = 1.0 + (state.config.stats.underwaters - 72) * 0.0025;
  const perkGoldMult = state.config.goldTurnBoostMult ?? 1.0;
  player.underwater = true;
  player.perfectBreakoutActive = grade === 'gold';
  if (grade === 'gold') {
    player.underwaterBoost = 1.04 * uwScale * perkGoldMult;
    player.underwaterTimer = 1.48;
    player.speed = player.baseSpeed * 1.06 * perkGoldMult;
  } else if (grade === 'good') {
    player.underwaterBoost = 0.97 * uwScale;
    player.underwaterTimer = 1.18;
    player.speed = player.baseSpeed * 0.99;
  } else {
    player.underwaterBoost = 0.8;
    player.underwaterTimer = 0.85;
    player.speed = player.baseSpeed * 0.78;
  }

  state.expectedSide = null;
  state.turnWindowOpen = false;
  state.turnInGoldWindow = false;
  state.turnTriggeredThisLength = false;
  state.queuedTurnGrade = null;
  state.turnRingProgress = 0;

  if (state.config.strokeProfile === 'im' && player.lengthIndex < state.config.visualLengths) {
    const nextProf = STROKE_PROFILES[state.currentStroke];
    state.strokeSwitchBanner = `LEG ${player.lengthIndex + 1}/4 • ${nextProf.label.toUpperCase()}`;
    state.strokeSwitchTimer = 1.9;
    spawnPopup(
      state,
      nextProf.label.toUpperCase(),
      nextProf.color,
      getPlayerVisualX(player),
      player.laneIndex,
      `LEG ${player.lengthIndex + 1}/4`
    );
  }
}

/**
 * PURE SPRINTER-STYLE INPUT:
 * Alternate L -> R -> L -> R as fast and cleanly as you can!
 * Pressing the same side twice triggers a ~0.35s STUMBLE!
 */
export function triggerStrokeInput(state: RaceState, side: 'L' | 'R'): void {
  if (state.phase === 'ready' || state.phase === 'set' || state.phase === 'finished') return;

  const player = getPlayer(state);
  if (player.finished) return;

  // Allow L/R to also fire the reaction dive right after the beep!
  if (player.reactionTimeSec === null) {
    applyStartDive(state, player, Math.max(0.08, state.realElapsedSec));
    return;
  }

  const prof = STROKE_PROFILES[state.currentStroke];
  const isSameSide = state.expectedSide !== null && side !== state.expectedSide;
  const isSprint50 = state.config.distanceYards === 50;
  const hasSecretBoost = Boolean(state.config.secretBoost);

  // Underwater dolphin kick surge taps (50 Free allows ultra-fast explosive kicks!)
  if (player.underwater) {
    const minUwInterval = isSprint50 ? 0.08 : 0.14;
    const uwCapMult = (isSprint50 ? 1.28 : 1.16) * (hasSecretBoost ? 1.06 : 1.0);
    const uwGain = isSprint50 ? 0.055 : 0.032;
    if (!isSameSide && state.timeSinceLastStroke >= minUwInterval) {
      player.speed = Math.min(player.baseSpeed * uwCapMult, player.speed + player.baseSpeed * uwGain);
      player.surgeGlow = Math.min(1, player.surgeGlow + 0.35);
      player.strokePhase += isSprint50 ? 1.35 : 1.0;
      state.expectedSide = side === 'L' ? 'R' : 'L';
      state.timeSinceLastStroke = 0;
      spawnSplashBurst(state, player, isSprint50 ? 6 : 4, 'bubble');
      state.soundQueue.push('splash-uw');
    } else if (isSameSide) {
      state.stumbleTimer = 0.2;
      player.slipFlash = 0.45;
      state.soundQueue.push('stumble');
      spawnPopup(state, 'ALTERNATE!', '#EF4444', getPlayerVisualX(player), player.laneIndex);
    }
    return;
  }

  // Same-side repeated tap -> Classic Sprinter STUMBLE!
  if (isSameSide) {
    state.tracker.wrongSides += 1;
    state.tracker.slips += 1;
    state.tracker.combo = 0;
    state.stumbleTimer = STUMBLE_DURATION_SEC;
    state.lastStrokeGrade = 'stumble';
    player.speed = Math.max(player.baseSpeed * 0.6, player.speed * 0.78);
    player.stamina = Math.max(0, player.stamina - prof.staminaCost * 1.35);
    player.slipFlash = 0.85;
    state.shake = 0.36;
    state.tracker.executionDeltaOfficialSec += 0.16;
    spawnSplashBurst(state, player, 10, 'slip');
    spawnPopup(
      state,
      'STUMBLE!',
      '#EF4444',
      getPlayerVisualX(player),
      player.laneIndex,
      `TAP ${state.expectedSide === 'L' ? 'LEFT' : 'RIGHT'}`
    );
    state.soundQueue.push('stumble');
    state.timeSinceLastStroke = 0;
    return;
  }

  // Clean alternating tap! Compute rolling tap rate (50 Free unlocks ultra-fast sprint cadence)
  const minInterval = isSprint50 ? 0.045 : 0.08;
  const clampedInterval = Math.max(minInterval, Math.min(1.5, state.timeSinceLastStroke));
  const instantRate = 1 / clampedInterval;
  state.currentTapRate = state.currentTapRate * 0.52 + instantRate * 0.48;

  const taperSpeedMult =
    1 + (Math.max(0, Math.min(100, state.config.taperBonus)) / 100) * BALANCE.taper.maxRaceSpeedBoost;
  const heavyPenaltyMult = state.heavyLegsActive ? 1 - BALANCE.fatigue.heavyLegsSpeedPenalty : 1;
  const lowStaminaCap = player.stamina < 20 ? 0.84 : 1.0;
  const secretSpeedMult = hasSecretBoost ? 1.08 : 1.0;

  // Higher tap speed = faster propulsion (50 Free rewards blazing hand speed all the way to 1.85x!)
  const maxRateEff = isSprint50 ? 1.85 : 1.38;
  const rateEfficiency = Math.min(maxRateEff, Math.max(0.7, state.currentTapRate / prof.idealTapRate));
  const strokeRatingBoost =
    0.93 + (state.config.stats.strokeRatings[state.currentStroke] / 100) * 0.12;
  const speedAttrBoost = 0.94 + (state.config.stats.speed / 100) * 0.1;
  const staminaDrainMult = state.heavyLegsActive
    ? BALANCE.fatigue.heavyLegsStaminaMult
    : 1 + (state.config.fatigue / 100) * 0.22;
  const enduranceSave = 1 - (state.config.stats.endurance / 100) * 0.30;

  // Breaststroke gives an extra glide surge on patient PULL (L) -> KICK (R) pairs;
  // rushing faster than the glide cadence slightly wastes momentum!
  let breastPairBoost = 1.0;
  if (prof.isBreastGlide) {
    if (side === 'R') {
      if (state.timeSinceLastStroke < 0.16) {
        breastPairBoost = 0.88;
        spawnPopup(state, 'GLIDE!', '#A78BFA', getPlayerVisualX(player), player.laneIndex);
      } else {
        breastPairBoost = 1.38;
      }
    } else {
      breastPairBoost = 0.84;
    }
  }

  // 50 Freestyle gets a blazing splash-and-dash top speed ceiling!
  const strokeTopCap = isSprint50 ? 1.24 : state.currentStroke === 'freestyle' ? 1.035 : 1.015;
  // V7: Pre-race Strategy modifiers (Front-Run / Balanced / Negative Split)
  const overallFrac = player.progress / state.config.visualLengths;
  const isFrontHalf = overallFrac < 0.5;
  const isFinalLength = player.lengthIndex >= state.config.visualLengths - 1;
  const strategySpeedMult =
    state.strategy === 'front-run'
      ? isFrontHalf
        ? 1.04
        : 0.99
      : state.strategy === 'negative-split'
        ? isFinalLength
          ? 1.05
          : 1.0
        : 1.0;
  const strategyStaminaMult =
    state.strategy === 'front-run'
      ? isFrontHalf
        ? 1.08
        : 1.28
      : state.strategy === 'negative-split'
        ? isFrontHalf
          ? 0.88
          : 0.96
        : 1.0;

  const impulse =
    player.baseSpeed *
    prof.powerGain *
    (isSprint50 ? 1.25 : 1.0) *
    rateEfficiency *
    strokeRatingBoost *
    speedAttrBoost *
    breastPairBoost *
    taperSpeedMult *
    heavyPenaltyMult *
    lowStaminaCap *
    strategySpeedMult *
    secretSpeedMult;

  const maxSurfaceSpeed =
    player.baseSpeed *
    strokeTopCap *
    taperSpeedMult *
    heavyPenaltyMult *
    lowStaminaCap *
    strategySpeedMult *
    secretSpeedMult;

  const stumbleDamp = state.stumbleTimer > 0 ? 0.65 : 1.0;
  player.speed = Math.min(maxSurfaceSpeed, player.speed + impulse * stumbleDamp);

  // Goldilocks stamina burn: 50 Free uses anaerobic sprint tank (68% less burn!) so you can redline!
  const isSprint100 = state.config.distanceYards === 100;
  const sprintBurn =
    state.currentTapRate >= 4.6
      ? 1 + (Math.min(1.4, rateEfficiency) - 0.85) * (isSprint50 ? 0.35 : isSprint100 ? 0.9 : 1.55)
      : state.currentTapRate >= 2.8
        ? 0.72
        : 0.48;
  const distanceStaminaFactor = isSprint50 ? 0.32 : isSprint100 ? 0.72 : 1.0;
  const secretStaminaFactor = hasSecretBoost ? 0.75 : 1.0;
  const wasAboveLactic = player.stamina >= 20;
  player.stamina = Math.max(
    0,
    player.stamina -
      prof.staminaCost *
        sprintBurn *
        staminaDrainMult *
        enduranceSave *
        strategyStaminaMult *
        distanceStaminaFactor *
        secretStaminaFactor
  );
  if (wasAboveLactic && player.stamina < 20) {
    spawnPopup(state, 'LACTIC ACID!', '#EF4444', getPlayerVisualX(player), player.laneIndex, 'EASE OFF!');
  }

  // Track clean alternations & flow combo
  state.tracker.perfectStrokes += 1;
  state.tracker.combo += 1;
  state.tracker.maxCombo = Math.max(state.tracker.maxCombo, state.tracker.combo);
  state.lastStrokeGrade = rateEfficiency >= 0.92 ? 'power' : 'clean';
  player.surgeGlow = Math.min(1, 0.35 + rateEfficiency * 0.45);
  player.lastStrokeSide = side;
  player.strokePhase += prof.isBreastGlide ? Math.PI : Math.PI * 0.92;
  state.expectedSide = side === 'L' ? 'R' : 'L';
  state.timeSinceLastStroke = 0;

  spawnSplashBurst(state, player, rateEfficiency >= 1.0 ? 7 : 4, rateEfficiency >= 1.1 ? 'gold' : 'ripple');
  state.soundQueue.push(
    state.currentStroke === 'butterfly' || rateEfficiency >= 1.05
      ? 'splash-power'
      : 'splash-light'
  );

  if (state.tracker.combo > 0 && state.tracker.combo % 10 === 0) {
    spawnPopup(state, `FLOW x${state.tracker.combo}!`, player.accentColor, getPlayerVisualX(player), player.laneIndex);
  }
}

function finalizeRaceResults(state: RaceState): void {
  const player = getPlayer(state);
  // Compare all finishes, ties, and gaps in integer hundredths (B28)
  const completed = state.swimmers.map((s) => {
    const finalTime =
      s.finishOfficialTimeSec ??
      state.officialClockSec +
        (1 - s.progress / state.config.visualLengths) * s.aiTargetOfficialSec;
    const hundredths = Math.round(finalTime * 100);
    return { swimmer: s, hundredths, officialTimeSec: hundredths / 100 };
  });

  completed.sort((a, b) => {
    if (a.hundredths !== b.hundredths) return a.hundredths - b.hundredths;
    return a.swimmer.isPlayer ? -1 : b.swimmer.isPlayer ? 1 : a.swimmer.laneNumber - b.swimmer.laneNumber;
  });
  const leaderH = completed[0].hundredths;
  const playerEntry = completed.find((c) => c.swimmer.isPlayer)!;
  const playerRank = completed.findIndex((c) => c.swimmer.isPlayer) + 1;
  const mainRivalEntry = completed.find((c) => c.swimmer.isMainRival) ?? null;

  const totalActions = state.tracker.perfectStrokes + state.tracker.slips + 1;
  state.tracker.executionScore = Math.max(
    -1,
    Math.min(1, (state.tracker.perfectStrokes - state.tracker.slips * 2) / totalActions)
  );

  state.soundQueue.push('finish');
  state.result = {
    rank: playerRank,
    laneCount: state.config.laneCount,
    officialTimeSec: playerEntry.officialTimeSec,
    reactionTimeSec: player.reactionTimeSec ?? 0.35,
    falseStart: player.falseStart,
    beatMainRival: mainRivalEntry
      ? playerEntry.hundredths < mainRivalEntry.hundredths
      : true,
    mainRivalName: mainRivalEntry?.swimmer.name ?? null,
    mainRivalTimeSec: mainRivalEntry?.officialTimeSec ?? null,
    deltaToMainRivalSec: mainRivalEntry
      ? (playerEntry.hundredths - mainRivalEntry.hundredths) / 100
      : null,
    splits: [...player.splits],
    standings: completed.map((c) => ({
      laneNumber: c.swimmer.laneNumber,
      name: c.swimmer.name,
      team: c.swimmer.team,
      isPlayer: c.swimmer.isPlayer,
      isMainRival: c.swimmer.isMainRival,
      officialTimeSec: c.officialTimeSec,
      gapSec: (c.hundredths - leaderH) / 100,
    })),
    tracker: { ...state.tracker },
  };
}

function getAiPacingMultiplier(
  pacing: 'frontHalf' | 'even' | 'negative',
  overallFraction: number
): number {
  // Final-50m championship finishing kick for tougher closing battles!
  const finalKick = overallFraction >= 0.75 ? ((overallFraction - 0.75) / 0.25) * 0.065 : 0;
  if (pacing === 'frontHalf') return 1.05 - overallFraction * 0.1 + finalKick * 0.7;
  if (pacing === 'negative') return 0.94 + overallFraction * 0.1 + finalKick * 1.15;
  return 0.99 + Math.sin(overallFraction * Math.PI * 2) * 0.015 + finalKick * 0.9;
}

export function stepRace(state: RaceState, dt: number): void {
  // V6: Crisp brief micro screen-shake (<140ms)
  state.shake = Math.max(0, state.shake - dt * 6.5);
  if (state.goBannerTimer > 0) state.goBannerTimer = Math.max(0, state.goBannerTimer - dt);
  if (state.stumbleTimer > 0) state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
  if (state.strokeSwitchTimer > 0) {
    state.strokeSwitchTimer = Math.max(0, state.strokeSwitchTimer - dt);
    if (state.strokeSwitchTimer === 0) state.strokeSwitchBanner = null;
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.95;
    p.vy *= 0.94;
    if (p.life >= p.maxLife) state.particles.splice(i, 1);
  }

  for (let i = state.popups.length - 1; i >= 0; i--) {
    state.popups[i].age += dt;
    if (state.popups[i].age >= state.popups[i].maxAge) state.popups.splice(i, 1);
  }

  if (state.phase === 'ready') return;

  if (state.phase === 'set') {
    state.setCountdownSec -= dt;
    if (state.setCountdownSec <= 0) launchRaceBuzzer(state, false);
    return;
  }

  if (state.phase === 'finished') {
    if (state.crowdRoarStarted) {
      state.crowdRoarStarted = false;
      state.soundQueue.push('roar-stop');
    }
    state.photoFinishActive = false;
    for (const s of state.swimmers) {
      if (!s.isPlayer && !s.finished) updateAiSwimmer(state, s, dt);
    }
    return;
  }

  // Safety guard: guarantee player finish always transitions cleanly to 'finished' (B02)
  const guardPlayer = getPlayer(state);
  if (guardPlayer.finished && !state.result) {
    state.phase = 'finished';
    finalizeRaceResults(state);
    return;
  }

  // Pack 1: Slow-motion Photo-Finish scaling (0.38x for ~0.55s on tight finishes!)
  let effDt = dt;
  if (state.photoFinishActive) {
    state.photoFinishTimer -= dt;
    if (state.photoFinishTimer <= 0) {
      state.photoFinishActive = false;
    } else {
      effDt = dt * 0.38;
    }
  }

  const ratio = getTimeScaleRatio(state.config);
  state.realElapsedSec += effDt;
  state.officialClockSec = state.realElapsedSec * ratio;

  const player = getPlayer(state);
  const prof = STROKE_PROFILES[state.currentStroke];

  // Auto-launch if player doesn't tap within 0.72s after beep
  if (player.reactionTimeSec === null && state.realElapsedSec >= 0.72) {
    applyStartDive(state, player, 0.72);
  }

  // Advance dive arc animation cleanly (0 -> 1)
  for (const s of state.swimmers) {
    if (s.reactionTimeSec !== null && state.realElapsedSec >= s.reactionTimeSec && s.diveProgress < 1) {
      s.diveProgress = Math.min(1, s.diveProgress + effDt * 2.9);
    }
  }

  // Pack 1: Final-lap crowd roar swell!
  const isFinalLap = player.lengthIndex >= state.config.visualLengths - 1;
  if (isFinalLap && !state.crowdRoarStarted) {
    state.crowdRoarStarted = true;
    state.soundQueue.push('roar-start');
  }

  // V9: Trigger Photo-Finish slow-mo in final 6% ONLY if an unfinished non-ghost rival will touch within ~0.18s!
  if (
    isFinalLap &&
    !state.photoFinishTriggered &&
    player.lengthProgress >= 0.94 &&
    !player.finished
  ) {
    let minGapSec = 99;
    const remPlayer = (1 - player.lengthProgress) / Math.max(0.05, player.speed);
    for (const s of state.swimmers) {
      if (s.isPlayer || s.finished || s.isGhost) continue;
      const remRival = (state.config.visualLengths - s.progress) / Math.max(0.05, s.speed);
      const gapSec = Math.abs(remRival - remPlayer) * ratio;
      if (gapSec < minGapSec) minGapSec = gapSec;
    }
    if (minGapSec <= 0.18) {
      state.photoFinishTriggered = true;
      state.photoFinishActive = true;
      state.photoFinishTimer = 0.55;
      state.soundQueue.push('photo-finish');
      spawnPopup(state, 'PHOTO FINISH!', '#FDE047', getPlayerVisualX(player), player.laneIndex);
    }
  }

  state.timeSinceLastStroke += effDt;
  // Gently decay rolling tap rate when easing off
  if (state.timeSinceLastStroke > 0.35) {
    state.currentTapRate = Math.max(0, state.currentTapRate * Math.exp(-effDt * 2.4));
  }

  if (!player.finished && player.reactionTimeSec !== null) {
    player.surgeGlow = Math.max(0, player.surgeGlow - effDt * 2.2);
    player.slipFlash = Math.max(0, player.slipFlash - effDt * 2.4);
    player.flipAnim = Math.max(0, player.flipAnim - effDt * 3.0);

    // Late-lap Heavy Legs check
    const overallFrac = player.progress / state.config.visualLengths;
    if (
      state.config.fatigue > BALANCE.fatigue.heavyLegsThreshold &&
      overallFrac >= BALANCE.fatigue.heavyLegsStartFraction
    ) {
      state.heavyLegsActive = true;
      if (!state.heavyLegsAnnounced) {
        state.heavyLegsAnnounced = true;
        player.slipFlash = 0.85;
        state.shake = 0.35;
        spawnPopup(state, 'HEAVY LEGS!', '#EF4444', getPlayerVisualX(player), player.laneIndex, 'FATIGUE > 75');
      }
    }

    if (player.underwater) {
      player.underwaterTimer -= effDt;
      if (nextRand(state) < 0.45) spawnSplashBurst(state, player, 1, 'bubble');
      const taperUw =
        1 +
        (Math.max(0, Math.min(100, state.config.taperBonus)) / 100) *
          (BALANCE.taper.maxRaceSpeedBoost * 0.75);
      const targetUwSpeed =
        player.baseSpeed *
        player.underwaterBoost *
        taperUw *
        (state.heavyLegsActive ? 1 - BALANCE.fatigue.heavyLegsSpeedPenalty * 0.7 : 1);
      player.speed += (targetUwSpeed - player.speed) * Math.min(1, effDt * 4.5);
      if (player.lengthProgress >= UNDERWATER_DISTANCE || player.underwaterTimer <= 0) {
        player.underwater = false;
        if (player.perfectBreakoutActive) {
          player.perfectBreakoutActive = false;
          state.soundQueue.push('perfect-breakout');
          spawnSplashBurst(state, player, 16, 'gold');
        } else {
          spawnSplashBurst(state, player, 10, 'ripple');
        }
      }
    } else {
      const heavyDrag = state.heavyLegsActive ? BALANCE.fatigue.heavyLegsDragMult : 1.0;
      const stumbleDrag = state.stumbleTimer > 0 ? 1.8 : 1.0;
      const drag = prof.waterDrag * (player.stamina < 20 ? 1.2 : 1.0) * heavyDrag * stumbleDrag;
      const minCruise =
        player.baseSpeed * (state.heavyLegsActive ? 0.58 : player.stamina < 15 ? 0.62 : 0.72);
      player.speed = Math.max(minCruise, player.speed * Math.exp(-drag * effDt * 0.19));

      // Stamina recovers cleanly whenever the player eases off slightly
      const recoveryMult = state.config.staminaRecoveryMult ?? 1.0;
      const easeBonus = state.timeSinceLastStroke > 0.25 ? 1.4 : 0.55;
      player.stamina = Math.min(
        100,
        player.stamina +
          prof.staminaRegen *
            easeBonus *
            recoveryMult *
            effDt *
            (state.heavyLegsActive ? 0.35 : 1.0)
      );
    }

    player.lengthProgress += player.speed * effDt;
    player.progress = player.lengthIndex + Math.min(1, player.lengthProgress);

    const isLastLength = player.lengthIndex >= state.config.visualLengths - 1;
    if (!isLastLength && player.lengthProgress >= TURN_ZONE_START && !state.turnTriggeredThisLength) {
      state.turnWindowOpen = true;
      state.turnRingProgress = (player.lengthProgress - TURN_ZONE_START) / (1 - TURN_ZONE_START);
      state.turnInGoldWindow = isTurnInGoldWindow(state);
    } else if (isLastLength || state.turnTriggeredThisLength) {
      state.turnWindowOpen = false;
      state.turnInGoldWindow = false;
      state.turnRingProgress = 0;
    }

    if (player.lengthProgress >= 1.0) {
      if (isLastLength) {
        player.finished = true;
        player.lengthProgress = 1.0;
        player.progress = state.config.visualLengths;
        player.finishRealTimeSec = state.realElapsedSec;
        player.finishOfficialTimeSec = state.officialClockSec;

        const prevTotal = player.splits.reduce((acc, sp) => acc + sp.splitSec, 0);
        player.splits.push({
          lengthIndex: state.config.visualLengths,
          distanceLabel: `${state.config.distanceYards}`,
          officialTimeSec: state.officialClockSec,
          splitSec: Math.max(0.1, state.officialClockSec - prevTotal),
          stroke: state.currentStroke,
        });

        spawnSplashBurst(state, player, 24, 'gold');
        if (state.photoFinishTriggered) {
          state.shake = Math.max(state.shake, 0.36);
        } else {
          state.shake = Math.max(state.shake, 0.24);
        }
        spawnPopup(state, formatSwimTime(state.officialClockSec), player.accentColor, getPlayerVisualX(player), player.laneIndex, 'FINISH!');
        state.phase = 'finished';
        finalizeRaceResults(state);
      } else if (state.queuedTurnGrade !== null) {
        executeTurn(state, player, state.queuedTurnGrade);
      } else {
        state.tracker.turnsMiss += 1;
        state.tracker.executionDeltaOfficialSec += 0.9;
        player.stamina = Math.max(5, player.stamina - 7);
        player.slipFlash = 0.85;
        state.shake = 0.4;
        spawnPopup(state, 'AUTO TURN', '#F97316', getPlayerVisualX(player), player.laneIndex, 'SLOW PUSH');
        state.soundQueue.push('stumble');
        executeTurn(state, player, 'miss');
      }
    }
  }

  for (const s of state.swimmers) {
    if (!s.isPlayer && !s.finished) updateAiSwimmer(state, s, effDt);
  }
}

function updateAiSwimmer(state: RaceState, s: SwimmerState, dt: number): void {
  if (s.reactionTimeSec === null || state.realElapsedSec < s.reactionTimeSec) return;
  const stroke = getStrokeForLength(state.config.strokeProfile, s.lengthIndex, state.config.visualLengths);
  const prof = STROKE_PROFILES[stroke];
  const overallFraction = Math.min(1, s.progress / state.config.visualLengths);
  const targetVel = s.baseSpeed * getAiPacingMultiplier(s.pacing, overallFraction);

  if (s.underwater) {
    s.underwaterTimer -= dt;
    s.speed = targetVel * 1.02;
    if (s.lengthProgress >= UNDERWATER_DISTANCE * 0.85 || s.underwaterTimer <= 0) s.underwater = false;
  } else {
    s.speed = targetVel;
    s.strokePhase += dt * (4.4 * prof.animFactor);
    s.aiNextStrokeTimer -= dt;
    if (s.aiNextStrokeTimer <= 0) {
      s.aiNextStrokeTimer = 0.28 + nextRand(state) * 0.14;
      if (nextRand(state) < 0.35) spawnSplashBurst(state, s, 2, 'ripple');
    }
  }

  s.flipAnim = Math.max(0, s.flipAnim - dt * 3.0);
  s.lengthProgress += s.speed * dt;
  s.progress = s.lengthIndex + Math.min(1, s.lengthProgress);

  if (s.lengthProgress >= 1.0) {
    const isLast = s.lengthIndex >= state.config.visualLengths - 1;
    if (isLast) {
      s.finished = true;
      s.lengthProgress = 1.0;
      s.progress = state.config.visualLengths;
      s.finishRealTimeSec = state.realElapsedSec;
      s.finishOfficialTimeSec = state.officialClockSec;
      spawnSplashBurst(state, s, 8, 'ripple');
    } else {
      s.lengthIndex += 1;
      s.direction = s.direction === 1 ? -1 : 1;
      s.lengthProgress = 0.0;
      s.progress = s.lengthIndex;
      s.flipAnim = 0.9;
      s.underwater = true;
      s.underwaterTimer = 1.25;
      spawnSplashBurst(state, s, 6, 'bubble');
    }
  }
}

export function getLivePlayerRank(state: RaceState): number {
  const player = getPlayer(state);
  let ahead = 0;
  for (const s of state.swimmers) {
    if (s.isPlayer) continue;
    if (s.finished && !player.finished) ahead += 1;
    else if (!player.finished && s.progress > player.progress) ahead += 1;
    else if (
      player.finished &&
      s.finished &&
      Math.round((s.finishOfficialTimeSec ?? 9999) * 100) <
        Math.round((player.finishOfficialTimeSec ?? 9999) * 100)
    )
      ahead += 1;
  }
  return ahead + 1;
}

export function getGapToMainRival(state: RaceState): { name: string; gapSec: number } | null {
  const rival = state.swimmers.find((s) => s.isMainRival);
  if (!rival) return null;
  const player = getPlayer(state);
  const ratio = getTimeScaleRatio(state.config);
  const approxSec = ((rival.progress - player.progress) / player.baseSpeed) * ratio;
  return { name: rival.shortName, gapSec: approxSec };
}
