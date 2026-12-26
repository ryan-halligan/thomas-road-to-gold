import { getCollegeById, type CollegeDef } from '../data/colleges';
import { EVENT_CUT_LADDERS, getNewlyAchievedCut } from '../data/cuts';
import { getEquippedSuitEffects, getGearById, type GearId } from '../data/gear';
import { pickNextStoryEvent, type StoryEventCard } from '../data/events';
import type { RelayOutcome, RelaySpec } from '../components/RelayModal';
import type { CustomSwimmerProfile } from '../components/CustomCareerModal';
import {
  HALLIGAN_FAMILY_LADDER,
  getPassedFamilyIds,
} from '../data/familyLegacy';
import {
  buildRivalsForMeet,
  getMeetForStep,
  type MeetAct,
  type MeetDefinition,
} from '../data/meets';
import type { StageTransitionData } from '../components/StageTransitionModal';
import {
  getPerkLevel,
  normalizePerkLevels,
  type CareerOutcome,
  type LegacyPerkId,
  type LegacyPerkLevels,
} from '../storage/saveManager';
import {
  DUNWOODY_THEME,
  TAIWAN_THEME,
  TEAM_USA_THEME,
  resolveStageTheme,
  type StageTheme,
} from '../theme/stageTheme';
import {
  BALANCE,
  PLAYABLE_EVENTS,
  type PlayableEventId,
  type TrainingFocusId,
} from './balance';
import type { RaceConfig, RaceResult, StrokeId, SwimmerStats } from './raceEngine';

export const SAVE_STORAGE_KEY = 'thomas_rtg_save_v1';

export type CareerScreenPhase =
  | 'hub'
  | 'racing'
  | 'meet-result'
  | 'recruiting'
  | 'taiwan-choice'
  | 'trials-schedule'
  | 'olympic-schedule'
  | 'relay-dynamo'
  | 'relay-olympic'
  | 'stage-transition'
  | 'career-complete';

export interface OlympicMedalEntry {
  eventId: PlayableEventId;
  eventLabel: string;
  rank: number;
  officialTimeSec: number;
  medal: 'gold' | 'silver' | 'bronze' | null;
}

export interface MeetHistoryEntry {
  meetId: string;
  meetName: string;
  act: MeetAct;
  eventId: PlayableEventId;
  eventLabel: string;
  rank: number;
  laneCount: number;
  officialTimeSec: number;
  course: 'SCY' | 'LCM';
  beatMainRival: boolean;
  mainRivalName: string | null;
  isOlympicGold?: boolean;
  isJackpotWin?: boolean;
}

export interface CareerLogItem {
  id: number;
  text: string;
  tone: 'good' | 'warn' | 'accent' | 'neutral';
}

export interface CareerState {
  version: 1;
  createdAt: number;
  screen: CareerScreenPhase;
  age: number;
  act: MeetAct;
  /** 1..10 matching MILESTONE_MEETS order */
  meetOrder: number;
  /** Training turns remaining before the current milestone meet */
  trainingTurnsLeft: number;
  primaryEvent: PlayableEventId;
  /** Core stats */
  speed: number;
  endurance: number;
  underwaters: number;
  composure: number;
  gpa: number;
  strokeRatings: Record<StrokeId, number>;
  /** Dynamic physical condition */
  fatigue: number; // 0-100
  fitnessBank: number; // 0-100 (converts into Taper Peak on rest!)
  taperBonus: number; // 0-100
  /** Recruiting & branch state */
  committedCollegeId: string | null;
  visitedCollegeIds: string[];
  nationalBranch: 'usa' | 'taiwan';
  taiwanDecisionMade: boolean;
  /** Tracking */
  bestTimesScy: Partial<Record<PlayableEventId, number>>;
  bestTimesLcm: Partial<Record<PlayableEventId, number>>;
  meetHistory: MeetHistoryEntry[];
  lastMeetResult: {
    meet: MeetDefinition;
    eventId: PlayableEventId;
    result: RaceResult;
    qualified: boolean;
    message: string;
    prDropSec?: number | null;
    newCutLabel?: string | null;
    taiwanStandardSec?: number | null;
  } | null;
  lastDualRecap: string | null;
  outcome: CareerOutcome | null;
  jackpotWins: number;
  log: CareerLogItem[];
  nextLogId: number;
  /** Day 3 & V2: Story Events, Family Legacy, Stage Screens & Multi-Event Olympics */
  activePerks: LegacyPerkId[];
  /** V12: Active multi-level legacy perk ranks for this career */
  activePerkLevels?: LegacyPerkLevels;
  seenEventIds: string[];
  activeEvent: StoryEventCard | null;
  eventsThisMeet: number;
  powerPtsBonus: number;
  bestFamilyPowerPts: number;
  passedFamilyIds: string[];
  pendingFamilyToast: string | null;
  pendingStageTransition: StageTransitionData | null;
  /** V8: Multi-Event Olympic Trials qualification tracking */
  trialsSchedule: PlayableEventId[];
  trialsEventIndex: number;
  qualifiedOlympicEvents: PlayableEventId[];
  olympicSchedule: PlayableEventId[];
  olympicEventIndex: number;
  olympicMedals: OlympicMedalEntry[];
  /** Pack 3 & Pack 5: Relays + Tech Suit Gear Locker */
  dynamoRelayDone: boolean;
  olympicRelayDone: boolean;
  unlockedGear: GearId[];
  equippedSuitId: GearId;
  pendingGearToast: string | null;
  /** V16: Custom swimmer profile & optional drafted Build a Swimmer stats */
  swimmerProfile?: CustomSwimmerProfile;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function pushLog(
  state: CareerState,
  text: string,
  tone: CareerLogItem['tone'] = 'neutral'
): void {
  state.log.unshift({ id: state.nextLogId++, text, tone });
  if (state.log.length > 8) {
    state.log.pop();
  }
}

export function getSwimmerDisplayName(career: CareerState): string {
  return career.swimmerProfile?.isCustom && career.swimmerProfile.name.trim()
    ? career.swimmerProfile.name.trim()
    : 'Thomas Halligan';
}

export function getActiveStageKey(
  career: CareerState
): 'dynamo' | 'dunwoody' | 'college' | 'usa' | 'taiwan' {
  if (career.act === 1) return 'dynamo';
  if (career.act === 2) return 'dunwoody';
  if (career.act === 3) return 'college';
  return career.nationalBranch === 'taiwan' ? 'taiwan' : 'usa';
}

export function getActiveTheme(career: CareerState): StageTheme {
  const college = getCollegeById(career.committedCollegeId);
  const base = resolveStageTheme(getActiveStageKey(career), college?.theme ?? null);
  const p = career.swimmerProfile;
  if (!p?.isCustom) return base;
  if (career.act === 1) {
    return {
      ...base,
      name: p.clubName,
      capColor: p.capColor,
      suitColor: p.suitColor,
    };
  }
  if (career.act === 2) {
    return {
      ...base,
      name: p.schoolName,
      primary: p.schoolPrimary,
      primaryDark: p.schoolPrimaryDark,
      accent: p.schoolAccent,
      accentText: p.schoolAccentText,
      capColor: p.schoolAccent,
      suitColor: p.schoolPrimary,
      portraitKey: 'dunwoody',
    };
  }
  return base;
}

export function getCurrentMeet(career: CareerState): MeetDefinition {
  const college = getCollegeById(career.committedCollegeId);
  return getMeetForStep(career.meetOrder, career.nationalBranch, college);
}

export function getTaiwanOlympicStandardLcm(eventId: PlayableEventId): number {
  const ev = PLAYABLE_EVENTS[eventId];
  const bonusSec = ev.distanceYards === 50 ? 0.65 : BALANCE.olympics.taiwanDirectBerthCutBonusSec;
  return Number(((ev.trialsCutScySec + bonusSec) * ev.lcmFactor).toFixed(2));
}

export function getActiveEventId(career: CareerState): PlayableEventId {
  if (career.meetOrder === 12 && career.trialsSchedule.length > 0) {
    return career.trialsSchedule[career.trialsEventIndex] ?? career.primaryEvent;
  }
  if (career.meetOrder === 13 && career.olympicSchedule.length > 0) {
    return career.olympicSchedule[career.olympicEventIndex] ?? career.primaryEvent;
  }
  return career.primaryEvent;
}

export function getTeamTagForCareer(career: CareerState): string {
  const p = career.swimmerProfile;
  if (career.act === 1) {
    return p?.isCustom
      ? p.clubName.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() || 'CLUB'
      : 'DYNA';
  }
  if (career.act === 2) {
    return p?.isCustom
      ? p.schoolShortName.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() || 'HS'
      : 'DHS';
  }
  if (career.act === 3) {
    const c = getCollegeById(career.committedCollegeId);
    if (!c) return 'NCAA';
    return c.shortName.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase();
  }
  return career.nationalBranch === 'taiwan' ? 'TWN' : 'USA';
}

export function createNewCareer(
  unlockedPerks: LegacyPerkId[] = [],
  perkLevels?: LegacyPerkLevels,
  swimmerProfile?: CustomSwimmerProfile | null
): CareerState {
  const start = BALANCE.startingStats;
  const firstMeet = getMeetForStep(1, 'usa');
  const normalizedLevels = normalizePerkLevels(perkLevels, unlockedPerks);
  const activePerkIds = Object.keys(normalizedLevels) as LegacyPerkId[];
  const ribbonsLevel = getPerkLevel(normalizedLevels, activePerkIds, 'branches-ribbons');
  const drafted = swimmerProfile?.draftedStats;
  const initPrimaryEvent: PlayableEventId = drafted?.eventId ?? '200-bk';
  const initSpeed = drafted
    ? clamp(drafted.speed + ribbonsLevel * 2, 40, BALANCE.maxStat)
    : start.speed + ribbonsLevel * 2;
  const initEndurance = drafted ? clamp(drafted.endurance, 40, BALANCE.maxStat) : start.endurance;
  const initUnderwaters = drafted
    ? clamp(drafted.underwaters, 40, BALANCE.maxStat)
    : start.underwaters;
  const initComposure = drafted ? clamp(drafted.composure, 40, BALANCE.maxStat) : start.composure;
  const initStrokeRatings = drafted
    ? {
        backstroke: clamp(drafted.stroke, 40, BALANCE.maxStat),
        freestyle: clamp(drafted.stroke, 40, BALANCE.maxStat),
        butterfly: clamp(drafted.stroke, 40, BALANCE.maxStat),
        breaststroke: clamp(drafted.stroke, 40, BALANCE.maxStat),
      }
    : { ...start.strokeRatings };
  const welcomeText = swimmerProfile?.isCustom
    ? drafted
      ? `Welcome ${swimmerProfile.name} (${drafted.overall} OVR Drafted Build) to ${swimmerProfile.clubName}! First stop: Woodie B Malone Invitational.`
      : `Welcome ${swimmerProfile.name} to ${swimmerProfile.clubName}! First stop: Woodie B Malone Invitational.`
    : drafted
      ? `Thomas enters Dynamo with a ${drafted.overall} OVR Drafted Build! First stop: Woodie B Malone Invitational.`
      : 'Welcome to Dynamo Swim Club! First stop: Woodie B Malone Invitational.';

  const state: CareerState = {
    version: 1,
    createdAt: Date.now(),
    screen: 'hub',
    age: 14,
    act: 1,
    meetOrder: 1,
    trainingTurnsLeft: firstMeet.trainingTurnsBefore,
    primaryEvent: initPrimaryEvent,
    speed: initSpeed,
    endurance: initEndurance,
    underwaters: initUnderwaters,
    composure: initComposure,
    gpa: start.gpa,
    strokeRatings: initStrokeRatings,
    fatigue: start.fatigue,
    fitnessBank: 22,
    taperBonus: start.taperBonus,
    committedCollegeId: null,
    visitedCollegeIds: [],
    nationalBranch: 'usa',
    taiwanDecisionMade: false,
    bestTimesScy: {
      '200-bk': 118.01,
      '100-bk': 54.90,
      '50-fr': 23.45,
      '200-fr': 113.06,
      '200-im': 123.21,
      '200-fl': 130.38,
    },
    bestTimesLcm: {},
    meetHistory: [],
    lastMeetResult: null,
    lastDualRecap: null,
    outcome: null,
    jackpotWins: 0,
    log: [
      {
        id: 1,
        text: welcomeText,
        tone: 'accent',
      },
    ],
    nextLogId: 2,
    activePerks: activePerkIds,
    activePerkLevels: normalizedLevels,
    seenEventIds: [],
    activeEvent: null,
    eventsThisMeet: 0,
    powerPtsBonus: 0,
    bestFamilyPowerPts: 0,
    passedFamilyIds: [],
    pendingFamilyToast: null,
    pendingStageTransition: null,
    trialsSchedule: [],
    trialsEventIndex: 0,
    qualifiedOlympicEvents: [],
    olympicSchedule: [],
    olympicEventIndex: 0,
    olympicMedals: [],
    dynamoRelayDone: false,
    olympicRelayDone: false,
    unlockedGear: ['dynamo-brief'],
    equippedSuitId: 'dynamo-brief',
    pendingGearToast: null,
    swimmerProfile: swimmerProfile ?? undefined,
  };
  const startPts = computePowerPoints(state);
  state.bestFamilyPowerPts = startPts;
  state.passedFamilyIds = getPassedFamilyIds(startPts, false);
  return state;
}

/**
 * Deterministic projected SCY time for any playable event given current
 * attributes, stroke ratings, Taper Peak, and Fatigue penalty.
 */
export function computeProjectedScyTime(
  career: CareerState,
  eventId: PlayableEventId = career.primaryEvent
): number {
  const ev = PLAYABLE_EVENTS[eventId];
  const base = BALANCE.startingStats;
  const w = BALANCE.progressionWeights;

  const strokeVal =
    eventId === '200-im'
      ? (career.strokeRatings.butterfly +
          career.strokeRatings.backstroke +
          career.strokeRatings.breaststroke +
          career.strokeRatings.freestyle) /
        4
      : career.strokeRatings[ev.primaryStroke];

  const baseStrokeVal =
    eventId === '200-im'
      ? (base.strokeRatings.butterfly +
          base.strokeRatings.backstroke +
          base.strokeRatings.breaststroke +
          base.strokeRatings.freestyle) /
        4
      : base.strokeRatings[ev.primaryStroke];

  const rawDrop200 =
    (career.speed - base.speed) * w.speedWeight +
    (career.endurance - base.endurance) * w.enduranceWeight +
    (career.underwaters - base.underwaters) * w.underwatersWeight +
    (career.composure - base.composure) * w.composureWeight +
    (strokeVal - baseStrokeVal) * w.strokePrimaryWeight;

  const distScale =
    ev.distanceYards === 50
      ? w.distanceScale50
      : ev.distanceYards === 100
        ? w.distanceScale100
        : 1.0;

  // Taper Peak time drop (0..3.4s on 200yd baseline!)
  const taperDrop =
    (career.taperBonus / 100) * BALANCE.taper.maxProjectedDrop200Sec * distScale;

  // Heavy Legs fatigue penalty when fatigue > 75
  const fatiguePenalty =
    career.fatigue > BALANCE.fatigue.heavyLegsThreshold
      ? ((career.fatigue - BALANCE.fatigue.heavyLegsThreshold) /
          (100 - BALANCE.fatigue.heavyLegsThreshold)) *
        BALANCE.fatigue.projectedPenaltyMaxSec *
        distScale
      : 0;

  // Tech Suit drag reduction from Gear Locker!
  const gearFx = getEquippedSuitEffects(
    career.equippedSuitId ?? 'dynamo-brief',
    career.unlockedGear ?? ['dynamo-brief']
  );
  const gearDrop = gearFx.dragDrop200Sec * distScale;

  const projected =
    ev.baselineScySec -
    Math.max(0, rawDrop200) * distScale -
    taperDrop -
    gearDrop +
    fatiguePenalty;

  // V8 Realistic Floor: keeps peak times physically believable (~1:52.4–1:53.6 LCM, never 1:47!)
  return Number(Math.max(ev.olympicGoldScySec - 0.55, projected).toFixed(2));
}

export function computeProjectedCourseTime(
  career: CareerState,
  eventId: PlayableEventId,
  course: 'SCY' | 'LCM'
): number {
  const scy = computeProjectedScyTime(career, eventId);
  if (course === 'SCY') return scy;
  return Number((scy * PLAYABLE_EVENTS[eventId].lcmFactor).toFixed(2));
}

/**
 * Computes approximate Recruiting Power Points based on Thomas's best event
 * projection + stat growth. Used to gate the Top 25 College Rankings board!
 */
export function computePowerPoints(career: CareerState): number {
  const ev = PLAYABLE_EVENTS[career.primaryEvent];
  const baseScy = ev.baselineScySec;
  const projScy = computeProjectedScyTime(career, career.primaryEvent);
  const fasterSec = Math.max(0, baseScy - projScy);
  const equiv200Faster =
    ev.distanceYards === 50
      ? fasterSec * 4.1
      : ev.distanceYards === 100
        ? fasterSec * 2.05
        : fasterSec;
  const pts =
    ev.baselinePowerPts + equiv200Faster * BALANCE.recruiting.powerPtsPerSecFaster200;

  // Also credit the best of 200 BK baseline if player temporarily switched events
  const bkProj = computeProjectedScyTime(career, '200-bk');
  const bkPts =
    PLAYABLE_EVENTS['200-bk'].baselinePowerPts +
    Math.max(0, PLAYABLE_EVENTS['200-bk'].baselineScySec - bkProj) *
      BALANCE.recruiting.powerPtsPerSecFaster200;

  const basePts = Math.max(pts, bkPts) + (career.powerPtsBonus ?? 0);
  const bloodlineLevel = getPerkLevel(career.activePerkLevels, career.activePerks, 'halligan-bloodline');
  const prestigeMult = 1 + bloodlineLevel * 0.03;
  return Math.round(basePts * prestigeMult);
}

function checkNewlyPassedFamily(state: CareerState): void {
  const pts = computePowerPoints(state);
  // Monotonic high-water mark so passing Ryan/Uncle Tim never disappears after taper expires (B32)
  const bestPts = Math.max(state.bestFamilyPowerPts ?? 0, pts);
  state.bestFamilyPowerPts = bestPts;
  const wonGold = state.outcome === 'olympic-gold';
  const nowPassed = getPassedFamilyIds(bestPts, wonGold);
  const newly = nowPassed.filter((id) => !state.passedFamilyIds.includes(id));
  if (newly.length > 0) {
    state.passedFamilyIds = nowPassed;
    const topMember = HALLIGAN_FAMILY_LADDER.find((m) => newly.includes(m.id));
    if (topMember) {
      const msg = topMember.requiresOlympicGold
        ? '🥇 #1 IN THE HALLIGAN FAMILY: OLYMPIC GOLD MEDALIST!'
        : `🏆 PASSED ${topMember.name.toUpperCase()} ON THE FAMILY LEADERBOARD!`;
      state.pendingFamilyToast = msg;
      pushLog(state, msg, 'accent');
    }
  }
}

function getTrainingMultiplier(career: CareerState): {
  speed: number;
  endurance: number;
  underwaters: number;
  composure: number;
  taperAdd: number;
} {
  let speed = 1;
  let endurance = 1;
  let underwaters = 1;
  let composure = 1;
  let taperAdd = 0;

  if (career.act === 3 && career.committedCollegeId) {
    const college = getCollegeById(career.committedCollegeId);
    if (college) {
      speed = college.buffs.speedMult;
      endurance = college.buffs.enduranceMult;
      underwaters = college.buffs.underwatersMult;
      composure = college.buffs.composureMult;
      taperAdd = college.buffs.taperBonusAdd;
    }
  }

  if (career.act === 4 && career.nationalBranch === 'taiwan') {
    const m = BALANCE.olympics.taiwanTrainingBuffMult;
    speed *= m;
    endurance *= m;
    underwaters *= m;
  }

  return { speed, endurance, underwaters, composure, taperAdd };
}

export function applyTrainingTurn(
  prev: CareerState,
  focus: TrainingFocusId
): CareerState {
  if (prev.trainingTurnsLeft <= 0 || prev.screen !== 'hub') return prev;

  const next: CareerState = {
    ...prev,
    strokeRatings: { ...prev.strokeRatings },
    log: [...prev.log],
  };

  const ev = PLAYABLE_EVENTS[next.primaryEvent];
  const mult = getTrainingMultiplier(next);
  const t = BALANCE.training;
  const parkaLevel = getPerkLevel(next.activePerkLevels, next.activePerks, 'parka-zen');
  const gritLevel = getPerkLevel(next.activePerkLevels, next.activePerks, 'dynamo-grit');
  const fatiguePerkMult = 1 - parkaLevel * 0.06;
  const taperPerkMult = 1 + gritLevel * 0.04;

  const addStroke = (stroke: StrokeId, amt: number) => {
    next.strokeRatings[stroke] = clamp(
      next.strokeRatings[stroke] + amt,
      40,
      BALANCE.maxStat
    );
  };

  if (focus === 'yardage') {
    next.endurance = clamp(
      next.endurance + t.yardage.endurance * mult.endurance,
      40,
      BALANCE.maxStat
    );
    addStroke(ev.primaryStroke, t.yardage.strokePrimary);
    addStroke('freestyle', t.yardage.strokeSecondary);
    if (next.primaryEvent === '200-im') {
      addStroke('breaststroke', 1.4);
      addStroke('butterfly', 1.2);
    }
    next.fatigue = clamp(next.fatigue + t.yardage.fatigue * fatiguePerkMult, 0, 100);
    next.fitnessBank = clamp(next.fitnessBank + t.yardage.fitnessBank, 0, 100);
    next.taperBonus = clamp(next.taperBonus + t.yardage.taperDelta, 0, 100);
    next.gpa = clamp(next.gpa + t.yardage.gpaDelta, 2.0, BALANCE.maxGpa);
    pushLog(next, `Grinded yardage block: +Endurance, +${ev.shortLabel} (Fatigue ${Math.round(next.fatigue)})`, 'good');
  } else if (focus === 'power') {
    next.speed = clamp(
      next.speed + t.power.speed * mult.speed,
      40,
      BALANCE.maxStat
    );
    addStroke(ev.primaryStroke, t.power.strokePrimary);
    addStroke('butterfly', t.power.strokeSecondary);
    next.fatigue = clamp(next.fatigue + t.power.fatigue * fatiguePerkMult, 0, 100);
    next.fitnessBank = clamp(next.fitnessBank + t.power.fitnessBank, 0, 100);
    next.taperBonus = clamp(next.taperBonus + t.power.taperDelta, 0, 100);
    next.gpa = clamp(next.gpa + t.power.gpaDelta, 2.0, BALANCE.maxGpa);
    pushLog(next, `Crushed sprint parachutes: +Speed, +Power (Fatigue ${Math.round(next.fatigue)})`, 'good');
  } else if (focus === 'underwaters') {
    next.underwaters = clamp(
      next.underwaters + t.underwaters.underwaters * mult.underwaters,
      40,
      BALANCE.maxStat
    );
    next.composure = clamp(
      next.composure + t.underwaters.composure * mult.composure,
      40,
      BALANCE.maxStat
    );
    addStroke(ev.primaryStroke, t.underwaters.strokePrimary);
    next.fatigue = clamp(next.fatigue + t.underwaters.fatigue * fatiguePerkMult, 0, 100);
    next.fitnessBank = clamp(next.fitnessBank + t.underwaters.fitnessBank, 0, 100);
    next.taperBonus = clamp(next.taperBonus + t.underwaters.taperDelta, 0, 100);
    pushLog(next, 'Drilled 15m breakouts & flip turns: +Underwaters, +Composure!', 'good');
  } else if (focus === 'taper') {
    const converted = next.fitnessBank * t.taper.taperFromFitnessRatio;
    const gain = (t.taper.taperGainBase + converted * 0.45 + mult.taperAdd) * taperPerkMult;
    next.taperBonus = clamp(next.taperBonus + gain, 0, 100);
    next.fitnessBank = Math.max(0, next.fitnessBank * 0.45);
    next.fatigue = clamp(next.fatigue + t.taper.fatigue, 0, 100);
    next.composure = clamp(
      next.composure + t.taper.composure * mult.composure,
      40,
      BALANCE.maxStat
    );
    next.gpa = clamp(next.gpa + t.taper.gpaDelta, 2.0, BALANCE.maxGpa);
    pushLog(
      next,
      `Taper & rest dialed in: Taper Peak ${Math.round(next.taperBonus)}% • Fatigue ${Math.round(next.fatigue)}`,
      'accent'
    );
  } else {
    // Academics & recharge
    next.gpa = clamp(next.gpa + t.academics.gpaDelta, 2.0, BALANCE.maxGpa);
    next.fatigue = clamp(next.fatigue + t.academics.fatigue, 0, 100);
    next.composure = clamp(
      next.composure + t.academics.composure * mult.composure,
      40,
      BALANCE.maxStat
    );
    next.taperBonus = clamp(next.taperBonus + t.academics.taperGain * taperPerkMult, 0, 100);
    pushLog(next, `Hit the books & slept 9 hours: GPA ${next.gpa.toFixed(2)} • Fatigue ${Math.round(next.fatigue)}`, 'good');
  }

  if (next.fatigue > BALANCE.fatigue.heavyLegsThreshold) {
    pushLog(next, '⚠ Fatigue > 75! Heavy Legs will trigger late in your next race.', 'warn');
  }

  next.trainingTurnsLeft = Math.max(0, next.trainingTurnsLeft - 1);

  // Brief auto-simulated dual-meet recap when 1 turn left
  if (next.trainingTurnsLeft === 1 && next.act <= 3) {
    const dualTime = computeProjectedScyTime(next, next.primaryEvent);
    const fmt = `${Math.floor(dualTime / 60) > 0 ? `${Math.floor(dualTime / 60)}:` : ''}${(
      dualTime % 60
    )
      .toFixed(2)
      .padStart(Math.floor(dualTime / 60) > 0 ? 5 : 4, '0')}`;
    next.lastDualRecap = `Dual meet check-in (${PLAYABLE_EVENTS[next.primaryEvent].shortLabel}): projected ${fmt} SCY`;
  } else {
    next.lastDualRecap = null;
  }

  // Trigger a personalized BitLife story card ~55% of training turns
  // (guaranteed at least 1 event per meet cycle so the floating stat pop shines cleanly!)
  if (!next.activeEvent) {
    const roll = ((next.createdAt + next.meetOrder * 97 + next.trainingTurnsLeft * 53 + next.seenEventIds.length * 19) % 100) / 100;
    const mustFire = next.eventsThisMeet === 0 && next.trainingTurnsLeft === 0;
    if (mustFire || roll < 0.55) {
      const evCard = pickNextStoryEvent({
        act: next.act,
        seenIds: next.seenEventIds,
        committedCollegeId: next.committedCollegeId,
        branch: next.nationalBranch,
        seed: next.createdAt + next.meetOrder * 31 + next.seenEventIds.length * 17,
      });
      if (evCard) {
        next.activeEvent = evCard;
        next.eventsThisMeet += 1;
      }
    }
  }

  checkNewlyPassedFamily(next);
  return next;
}

export function applyEventChoice(
  prev: CareerState,
  choiceIndex: number
): CareerState {
  const card = prev.activeEvent;
  if (!card) return prev;
  const choice = card.choices[choiceIndex] ?? card.choices[0];
  const ef = choice.effect;

  const next: CareerState = {
    ...prev,
    strokeRatings: { ...prev.strokeRatings },
    seenEventIds: [...prev.seenEventIds, card.id],
    activeEvent: null,
    log: [...prev.log],
  };

  if (ef.speed) next.speed = clamp(next.speed + ef.speed, 40, BALANCE.maxStat);
  if (ef.endurance) next.endurance = clamp(next.endurance + ef.endurance, 40, BALANCE.maxStat);
  if (ef.underwaters) next.underwaters = clamp(next.underwaters + ef.underwaters, 40, BALANCE.maxStat);
  if (ef.composure) next.composure = clamp(next.composure + ef.composure, 40, BALANCE.maxStat);
  if (ef.gpa) next.gpa = clamp(next.gpa + ef.gpa, 2.0, BALANCE.maxGpa);
  if (ef.fatigue) next.fatigue = clamp(next.fatigue + ef.fatigue, 0, 100);
  if (ef.taperBonus) next.taperBonus = clamp(next.taperBonus + ef.taperBonus, 0, 100);
  if (ef.fitnessBank) next.fitnessBank = clamp(next.fitnessBank + ef.fitnessBank, 0, 100);
  if (ef.powerPtsBonus) next.powerPtsBonus = (next.powerPtsBonus ?? 0) + ef.powerPtsBonus;
  if (ef.stroke) {
    next.strokeRatings[ef.stroke.id] = clamp(
      next.strokeRatings[ef.stroke.id] + ef.stroke.delta,
      40,
      BALANCE.maxStat
    );
  }
  if (ef.strokeAll) {
    (['backstroke', 'freestyle', 'butterfly', 'breaststroke'] as StrokeId[]).forEach((s) => {
      next.strokeRatings[s] = clamp(next.strokeRatings[s] + ef.strokeAll!, 40, BALANCE.maxStat);
    });
  }

  pushLog(next, `${card.icon} ${ef.resultText}`, 'accent');
  checkNewlyPassedFamily(next);
  return next;
}

export function clearFamilyToast(prev: CareerState): CareerState {
  if (!prev.pendingFamilyToast) return prev;
  return { ...prev, pendingFamilyToast: null };
}

export function switchPrimaryEvent(
  prev: CareerState,
  eventId: PlayableEventId
): CareerState {
  // Block switching once a Trials or Olympic schedule is locked (B15 / V8) or story card is open (B05)
  if (prev.meetOrder === 12 && prev.trialsSchedule.length > 0) return prev;
  if (prev.meetOrder === 13 && prev.olympicSchedule.length > 0) return prev;
  if (prev.activeEvent !== null) return prev;
  if (prev.primaryEvent === eventId) return prev;
  const next: CareerState = {
    ...prev,
    primaryEvent: eventId,
    log: [...prev.log],
  };
  pushLog(next, `Switched focus event to ${PLAYABLE_EVENTS[eventId].label}.`, 'neutral');
  return next;
}

/**
 * Computes the benchmark leader time for a given meet & event
 * (interpolates smoothly between Age-14 baseline and Olympic Gold!).
 */
export function getMeetLeaderTargetSec(
  meet: MeetDefinition,
  eventId: PlayableEventId
): number {
  const ev = PLAYABLE_EVENTS[eventId];
  const baseScy = ev.baselineScySec;
  const goldScy = ev.olympicGoldScySec;
  const scyLeader = baseScy - (baseScy - goldScy) * meet.difficultyFactor;
  if (meet.course === 'LCM') {
    return Number((scyLeader * ev.lcmFactor).toFixed(2));
  }
  return Number(scyLeader.toFixed(2));
}

export function buildRaceConfigForMeet(career: CareerState, secretBoost = false): RaceConfig {
  const meet = getCurrentMeet(career);
  const activeEventId = getActiveEventId(career);
  const ev = PLAYABLE_EVENTS[activeEventId];
  const theme = getActiveTheme(career);
  const college: CollegeDef | null = getCollegeById(career.committedCollegeId);

  const playerTargetSec = computeProjectedCourseTime(
    career,
    activeEventId,
    meet.course
  );
  const leaderTargetSec = getMeetLeaderTargetSec(meet, activeEventId);

  const stats: SwimmerStats = {
    speed: career.speed,
    endurance: career.endurance,
    underwaters: career.underwaters,
    composure: career.composure,
    strokeRatings: { ...career.strokeRatings },
  };

  // Real stamina carry-over for Multi-Event Trials & Olympic Gauntlet!
  let startingStamina = 100;
  if (meet.order === 12 && career.trialsSchedule.length > 0) {
    const count = Math.min(3, Math.max(1, career.trialsSchedule.length)) as 1 | 2 | 3;
    const energies = BALANCE.olympics.scheduleEnergyByCount[count];
    startingStamina = energies[career.trialsEventIndex] ?? 74;
  } else if (meet.order === 13 && career.olympicSchedule.length > 0) {
    const count = Math.min(3, Math.max(1, career.olympicSchedule.length)) as 1 | 2 | 3;
    const energies = BALANCE.olympics.scheduleEnergyByCount[count];
    startingStamina = energies[career.olympicEventIndex] ?? 74;
  }

  const gearFx = getEquippedSuitEffects(
    career.equippedSuitId ?? 'dynamo-brief',
    career.unlockedGear ?? ['dynamo-brief']
  );

  // V7: NBC Broadcast Virtual Record/Pace Line target per meet
  const ladder = EVENT_CUT_LADDERS[activeEventId];
  const cutTimeForCourse = (id: string): number => {
    const c = ladder.find((x) => x.id === id) ?? ladder[0];
    return Number((meet.course === 'LCM' ? c.scySec * ev.lcmFactor : c.scySec).toFixed(2));
  };
  const recordLine =
    meet.order <= 2
      ? { label: 'AAAA', targetTimeSec: cutTimeForCourse('aaaa') }
      : meet.order === 3
        ? { label: 'FUTURES', targetTimeSec: cutTimeForCourse('futures') }
        : meet.order <= 7
          ? { label: 'WINTER JR', targetTimeSec: cutTimeForCourse('winter-jr') }
          : meet.order <= 11
            ? { label: 'NCAA A', targetTimeSec: cutTimeForCourse('ncaa-a') }
            : meet.order === 12
              ? career.nationalBranch === 'taiwan'
                ? { label: 'TWN STD', targetTimeSec: getTaiwanOlympicStandardLcm(activeEventId) }
                : { label: 'TRIALS', targetTimeSec: cutTimeForCourse('trials') }
              : {
                  label: 'GOLD PACE',
                  targetTimeSec: leaderTargetSec,
                };

  const rawRivals = buildRivalsForMeet(meet, activeEventId, leaderTargetSec, college);
  const customRival = career.swimmerProfile?.isCustom ? career.swimmerProfile.rivalName.trim() : '';
  const rivals = customRival
    ? rawRivals.map((r) => {
        if (!r.name.includes('Parker Wheeler')) return r;
        const parts = customRival.split(/\s+/);
        const shortName = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : customRival.slice(0, 10);
        return { ...r, name: customRival, shortName };
      })
    : rawRivals;

  return {
    id: `${meet.id}-${activeEventId}-${career.olympicEventIndex}`,
    title: meet.name,
    subtitle: `${meet.ageLabel} • ${meet.venue}`,
    eventLabel: `${ev.label} (${meet.course})`,
    distanceYards: ev.distanceYards,
    strokeProfile: ev.strokeProfile,
    poolCourse: meet.course,
    visualLengths: ev.visualLengths,
    gameplayTargetSec: ev.gameplayTargetSec,
    playerTargetTimeSec: playerTargetSec,
    yardsPerVisualLength: ev.yardsPerVisualLength,
    playerName: getSwimmerDisplayName(career),
    playerTeam: getTeamTagForCareer(career),
    playerCapColor: theme.capColor,
    playerSuitColor: theme.suitColor,
    playerAccentColor: theme.accent,
    playerLaneNumber: meet.playerLaneNumber,
    laneCount: meet.laneCount,
    stats,
    fatigue: career.fatigue,
    taperBonus: career.taperBonus,
    startingStamina,
    goldTurnBoostMult: 1 + getPerkLevel(career.activePerkLevels, career.activePerks, 'bowman-underwaters') * 0.05,
    staminaRecoveryMult: 1 + getPerkLevel(career.activePerkLevels, career.activePerks, 'uncle-tim-mindset') * 0.04,
    startBoostMult: gearFx.startBoostMult,
    hasMirroredGoggles: gearFx.hasMirroredGoggles,
    suitVisualTier: gearFx.suitVisualTier,
    isOlympicArena: meet.order === 13,
    recordLine,
    secretBoost,
    rivals,
    seed: career.createdAt + career.meetOrder * 997 + career.olympicEventIndex * 131,
  };
}

function unlockGearItem(state: CareerState, gearId: GearId): void {
  if (!state.unlockedGear) state.unlockedGear = ['dynamo-brief'];
  if (state.unlockedGear.includes(gearId)) return;
  state.unlockedGear = [...state.unlockedGear, gearId];
  const item = getGearById(gearId);
  if (item.slot === 'suit') {
    state.equippedSuitId = gearId;
  }
  state.pendingGearToast = `${item.icon} UNLOCKED: ${item.name.toUpperCase()}!`;
  pushLog(state, `${item.icon} Unlocked ${item.name} (${item.bonusLabel})!`, 'accent');
}

export function equipSuit(prev: CareerState, suitId: GearId): CareerState {
  if (!prev.unlockedGear.includes(suitId)) return prev;
  return { ...prev, equippedSuitId: suitId };
}

export function clearGearToast(prev: CareerState): CareerState {
  if (!prev.pendingGearToast) return prev;
  return { ...prev, pendingGearToast: null };
}

export function buildDynamo400MedleyRelaySpec(career: CareerState, secretBoost = false): RelaySpec {
  const theme = getActiveTheme(career);
  const leadoffProj = computeProjectedScyTime(career, '100-bk');
  const gearFx = getEquippedSuitEffects(career.equippedSuitId, career.unlockedGear);
  const goldTurnBoostMult = 1 + getPerkLevel(career.activePerkLevels, career.activePerks, 'bowman-underwaters') * 0.05;
  const staminaRecoveryMult = 1 + getPerkLevel(career.activePerkLevels, career.activePerks, 'uncle-tim-mindset') * 0.04;
  const saRivalLeadoff = Number((leadoffProj + 0.12).toFixed(2));
  const swimmerName = getSwimmerDisplayName(career);
  const teamTag = getTeamTagForCareer(career);
  const customRival = career.swimmerProfile?.isCustom && career.swimmerProfile.rivalName.trim()
    ? career.swimmerProfile.rivalName.trim()
    : 'Parker Wheeler';
  const customRivalParts = customRival.split(/\s+/);
  const customRivalShort = customRivalParts.length > 1
    ? `${customRivalParts[0]} ${customRivalParts[1][0]}.`
    : customRival.slice(0, 10);
  const clubTitle = career.swimmerProfile?.isCustom ? career.swimmerProfile.clubName : 'Dynamo';
  return {
    id: 'dynamo-400mr',
    title: `${clubTitle} 400 Medley Relay`,
    subtitle: career.swimmerProfile?.isCustom
      ? `Club Showdown — Lead off 100 Back vs. ${customRival}!`
      : 'Avenge the real-life 0.28s loss to SwimAtlanta!',
    ourTeam: teamTag,
    rivalTeam: 'SA',
    course: 'SCY',
    leadoffConfig: {
      id: 'relay-dynamo-leadoff',
      title: `${clubTitle} 400 MR — Leadoff`,
      subtitle: `Leg 1/4: ${swimmerName.split(/\s+/)[0]} vs. ${customRival}`,
      eventLabel: '100 Back Leadoff (SCY)',
      distanceYards: 100,
      strokeProfile: 'backstroke',
      poolCourse: 'SCY',
      visualLengths: 2,
      gameplayTargetSec: 14.5,
      playerTargetTimeSec: leadoffProj,
      yardsPerVisualLength: 50,
      playerName: swimmerName,
      playerTeam: teamTag,
      playerCapColor: theme.capColor,
      playerSuitColor: theme.suitColor,
      playerAccentColor: theme.accent,
      secretBoost,
      playerLaneNumber: 4,
      laneCount: 6,
      stats: {
        speed: career.speed,
        endurance: career.endurance,
        underwaters: career.underwaters,
        composure: career.composure,
        strokeRatings: { ...career.strokeRatings },
      },
      fatigue: career.fatigue,
      taperBonus: career.taperBonus,
      goldTurnBoostMult,
      staminaRecoveryMult,
      startBoostMult: gearFx.startBoostMult,
      hasMirroredGoggles: gearFx.hasMirroredGoggles,
      suitVisualTier: gearFx.suitVisualTier,
      rivals: [
        { id: 'sa-chatt', name: 'Ethan Cole', shortName: 'E. Cole', team: 'CHAT', capColor: '#0284C7', suitColor: '#0F172A', targetTimeSec: Number((leadoffProj + 2.25).toFixed(2)), pacing: 'frontHalf', laneNumber: 1 },
        { id: 'rl-1', name: 'Owen Brooks', shortName: 'O. Brooks', team: 'SPAC', capColor: '#7C3AED', suitColor: '#1E293B', targetTimeSec: Number((leadoffProj + 1.45).toFixed(2)), pacing: 'even', laneNumber: 2 },
        { id: 'sa-pw', name: customRival, shortName: customRivalShort, team: 'SA', capColor: '#EF4444', suitColor: '#0F172A', targetTimeSec: saRivalLeadoff, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
        { id: 'rl-2', name: 'Mason Reyes', shortName: 'M. Reyes', team: 'GSC', capColor: '#EA580C', suitColor: '#1E293B', targetTimeSec: Number((leadoffProj + 1.1).toFixed(2)), pacing: 'negative', laneNumber: 5 },
        { id: 'rl-3', name: 'Caleb Park', shortName: 'C. Park', team: 'MARI', capColor: '#0D9488', suitColor: '#0F172A', targetTimeSec: Number((leadoffProj + 2.6).toFixed(2)), pacing: 'even', laneNumber: 6 },
      ],
      seed: career.createdAt + 400,
    },
    legs2to4: [
      { strokeLabel: 'BREAST', ourName: 'Johnny Kucek', ourSplitTargetSec: 63.4, rivalName: 'Tyler Lyu', rivalSplitTargetSec: 63.2 },
      { strokeLabel: 'FLY', ourName: 'Colin Wintermeyer', ourSplitTargetSec: 58.6, rivalName: 'John Horback', rivalSplitTargetSec: 58.5 },
      { strokeLabel: 'FREE', ourName: 'Yong King Tan', ourSplitTargetSec: 52.8, rivalName: 'Preston Wheeler', rivalSplitTargetSec: 52.7 },
    ],
    rivalTeamTotals: [
      { team: 'SA', label: 'SwimAtlanta', totalSec: Number((saRivalLeadoff + 63.2 + 58.5 + 52.7).toFixed(2)) },
      { team: 'GSC', label: 'Gwinnett', totalSec: Number((leadoffProj + 176.2).toFixed(2)) },
      { team: 'SPAC', label: 'Spartans', totalSec: Number((leadoffProj + 177.9).toFixed(2)) },
      { team: 'CHAT', label: 'Chattahoochee', totalSec: Number((leadoffProj + 179.4).toFixed(2)) },
      { team: 'MARI', label: 'Marietta', totalSec: Number((leadoffProj + 181.2).toFixed(2)) },
    ],
  };
}

export function buildOlympic4x100MedleyRelaySpec(career: CareerState, secretBoost = false): RelaySpec {
  const theme = getActiveTheme(career);
  const isTaiwan = career.nationalBranch === 'taiwan';
  const leadoffLcm = computeProjectedCourseTime(career, '100-bk', 'LCM');
  const gearFx = getEquippedSuitEffects(career.equippedSuitId, career.unlockedGear);
  const goldTurnBoostMult = 1 + getPerkLevel(career.activePerkLevels, career.activePerks, 'bowman-underwaters') * 0.05;
  const staminaRecoveryMult = 1 + getPerkLevel(career.activePerkLevels, career.activePerks, 'uncle-tim-mindset') * 0.04;

  // V9: Single synchronized 7-rival roster so lane walkout & final standings match 1-to-1
  const olympicRivalRoster = isTaiwan
    ? [
        { id: 'oly-rl-hun', name: 'Hubert Kós', shortName: 'H. Kós', team: 'HUN', label: 'Hungary', capColor: '#16A34A', suitColor: '#111827', targetTimeSec: 52.35, pacing: 'negative' as const, laneNumber: 1, totalSec: 208.8 },
        { id: 'oly-rl-gbr', name: 'Oliver Morgan', shortName: 'O. Morgan', team: 'GBR', label: 'Great Britain', capColor: '#1D4ED8', suitColor: '#DC2626', targetTimeSec: 52.65, pacing: 'frontHalf' as const, laneNumber: 2, totalSec: 210.2 },
        { id: 'oly-rl-usa', name: 'Jay Litherland', shortName: 'J. Litherland', team: 'USA', label: 'United States', capColor: '#DC2626', suitColor: '#111827', targetTimeSec: 52.1, pacing: 'negative' as const, laneNumber: 3, isMainRival: true, totalSec: 207.7 },
        { id: 'oly-rl-rsa', name: 'Pieter Coetze', shortName: 'P. Coetze', team: 'RSA', label: 'South Africa', capColor: '#15803D', suitColor: '#FACC15', targetTimeSec: 52.5, pacing: 'frontHalf' as const, laneNumber: 5, totalSec: 211.6 },
        { id: 'oly-rl-fra', name: 'Yohann Ndoye', shortName: 'Y. Ndoye', team: 'FRA', label: 'France', capColor: '#2563EB', suitColor: '#1E293B', targetTimeSec: 52.8, pacing: 'even' as const, laneNumber: 6, totalSec: 210.8 },
        { id: 'oly-rl-aus', name: 'Isaac Cooper', shortName: 'I. Cooper', team: 'AUS', label: 'Australia', capColor: '#EAB308', suitColor: '#14532D', targetTimeSec: 52.95, pacing: 'frontHalf' as const, laneNumber: 7, totalSec: 209.5 },
        { id: 'oly-rl-jpn', name: 'Riku Matsuyama', shortName: 'R. Matsuyama', team: 'JPN', label: 'Japan', capColor: '#E11D48', suitColor: '#0F172A', targetTimeSec: 53.2, pacing: 'negative' as const, laneNumber: 8, totalSec: 212.9 },
      ]
    : [
        { id: 'oly-rl-ger', name: 'Lukas Märtens', shortName: 'L. Märtens', team: 'GER', label: 'Germany', capColor: '#F59E0B', suitColor: '#111827', targetTimeSec: 53.35, pacing: 'even' as const, laneNumber: 1, totalSec: 212.8 },
        { id: 'oly-rl-gbr', name: 'Oliver Morgan', shortName: 'O. Morgan', team: 'GBR', label: 'Great Britain', capColor: '#1D4ED8', suitColor: '#DC2626', targetTimeSec: 52.65, pacing: 'frontHalf' as const, laneNumber: 2, totalSec: 209.9 },
        { id: 'oly-rl-hun', name: 'Hubert Kós', shortName: 'H. Kós', team: 'HUN', label: 'Hungary', capColor: '#DC2626', suitColor: '#111827', targetTimeSec: 52.1, pacing: 'negative' as const, laneNumber: 3, isMainRival: true, totalSec: 208.7 },
        { id: 'oly-rl-rsa', name: 'Pieter Coetze', shortName: 'P. Coetze', team: 'RSA', label: 'South Africa', capColor: '#15803D', suitColor: '#FACC15', targetTimeSec: 52.5, pacing: 'frontHalf' as const, laneNumber: 5, totalSec: 211.1 },
        { id: 'oly-rl-fra', name: 'Yohann Ndoye', shortName: 'Y. Ndoye', team: 'FRA', label: 'France', capColor: '#2563EB', suitColor: '#1E293B', targetTimeSec: 52.8, pacing: 'even' as const, laneNumber: 6, totalSec: 210.3 },
        { id: 'oly-rl-aus', name: 'Isaac Cooper', shortName: 'I. Cooper', team: 'AUS', label: 'Australia', capColor: '#EAB308', suitColor: '#14532D', targetTimeSec: 52.95, pacing: 'frontHalf' as const, laneNumber: 7, totalSec: 209.4 },
        { id: 'oly-rl-jpn', name: 'Riku Matsuyama', shortName: 'R. Matsuyama', team: 'JPN', label: 'Japan', capColor: '#E11D48', suitColor: '#0F172A', targetTimeSec: 53.2, pacing: 'negative' as const, laneNumber: 8, totalSec: 212.0 },
      ];

  return {
    id: 'olympic-4x100mr',
    title: isTaiwan ? 'Team Taiwan 4×100 Medley Relay' : 'Team USA 4×100 Medley Relay',
    subtitle: 'Brisbane 2032 Bonus Final! Lead off Backstroke for another medal!',
    ourTeam: isTaiwan ? 'TWN' : 'USA',
    rivalTeam: isTaiwan ? 'USA' : 'HUN',
    course: 'LCM',
    leadoffConfig: {
      id: 'relay-olympic-leadoff',
      title: 'Olympic 4×100 Medley Relay',
      subtitle: 'Leg 1/4: Backstroke Leadoff',
      eventLabel: '100 Back Leadoff (LCM)',
      distanceYards: 100,
      strokeProfile: 'backstroke',
      poolCourse: 'LCM',
      visualLengths: 2,
      gameplayTargetSec: 15,
      playerTargetTimeSec: leadoffLcm,
      yardsPerVisualLength: 50,
      playerName: getSwimmerDisplayName(career),
      playerTeam: isTaiwan ? 'TWN' : 'USA',
      playerCapColor: theme.capColor,
      playerSuitColor: theme.suitColor,
      playerAccentColor: theme.accent,
      playerLaneNumber: 4,
      laneCount: 8,
      stats: {
        speed: career.speed,
        endurance: career.endurance,
        underwaters: career.underwaters,
        composure: career.composure,
        strokeRatings: { ...career.strokeRatings },
      },
      fatigue: Math.min(72, career.fatigue),
      taperBonus: 92,
      goldTurnBoostMult,
      staminaRecoveryMult,
      startBoostMult: gearFx.startBoostMult,
      hasMirroredGoggles: gearFx.hasMirroredGoggles,
      suitVisualTier: gearFx.suitVisualTier,
      isOlympicArena: true,
      secretBoost,
      rivals: olympicRivalRoster.map(({ label: _l, totalSec: _t, ...rival }) => rival),
      seed: career.createdAt + 4100,
    },
    legs2to4: isTaiwan
      ? [
          { strokeLabel: 'BREAST', ourName: 'Wang Hsing-Yu', ourSplitTargetSec: 59.8, rivalName: 'USA Breast', rivalSplitTargetSec: 58.6 },
          { strokeLabel: 'FLY', ourName: 'Lin Wei-Ting', ourSplitTargetSec: 51.9, rivalName: 'USA Fly', rivalSplitTargetSec: 50.1 },
          { strokeLabel: 'FREE', ourName: 'Chuang Mu-Lun', ourSplitTargetSec: 48.2, rivalName: 'USA Free', rivalSplitTargetSec: 46.9 },
        ]
      : [
          { strokeLabel: 'BREAST', ourName: 'Nic Fink', ourSplitTargetSec: 58.6, rivalName: 'HUN Breast', rivalSplitTargetSec: 58.9 },
          { strokeLabel: 'FLY', ourName: 'Caeleb Dressel', ourSplitTargetSec: 50.2, rivalName: 'HUN Fly', rivalSplitTargetSec: 50.4 },
          { strokeLabel: 'FREE', ourName: 'Hunter Armstrong', ourSplitTargetSec: 47.2, rivalName: 'HUN Free', rivalSplitTargetSec: 47.3 },
        ],
    rivalTeamTotals: olympicRivalRoster.map((r) => ({
      team: r.team,
      label: r.label,
      totalSec: r.totalSec,
    })),
  };
}

export function recordRelayOutcome(prev: CareerState, relayId: 'dynamo-400mr' | 'olympic-4x100mr', outcome: RelayOutcome): CareerState {
  const next: CareerState = {
    ...prev,
    activeEvent: null,
    olympicMedals: [...prev.olympicMedals],
    log: [...prev.log],
  };
  if (relayId === 'dynamo-400mr') {
    next.dynamoRelayDone = true;
    if (outcome.ourTotalSec < outcome.rivalTotalSec) {
      next.composure = clamp(next.composure + 3, 40, BALANCE.maxStat);
      pushLog(next, '🔥 Dynamo avenged SwimAtlanta in the 400 Medley Relay!', 'accent');
    } else {
      pushLog(next, 'Close finish in the Dynamo 400 Medley Relay — fuel for State!', 'neutral');
    }
    const college = getCollegeById(next.committedCollegeId);
    next.meetOrder = 3;
    next.trainingTurnsLeft = getMeetForStep(3, next.nationalBranch, college).trainingTurnsBefore;
    next.eventsThisMeet = 0;
    next.screen = 'hub';
    return next;
  }

  // Olympic 4x100 Medley Relay Bonus Finale!
  next.olympicRelayDone = true;
  const medal =
    outcome.rank === 1 ? 'gold' : outcome.rank === 2 ? 'silver' : outcome.rank === 3 ? 'bronze' : null;
  next.olympicMedals.push({
    eventId: '100-bk',
    eventLabel: '4×100 MR',
    rank: outcome.rank,
    officialTimeSec: outcome.ourTotalSec,
    medal,
  });
  if (outcome.rank === 1) next.outcome = 'olympic-gold';
  else if (outcome.rank <= 3 && next.outcome !== 'olympic-gold') next.outcome = 'olympic-podium';
  pushLog(
    next,
    outcome.won
      ? '🥇 OLYMPIC GOLD in the 4×100 Medley Relay!!'
      : `🏅 Olympic 4×100 MR finish (#${outcome.rank})!`,
    'accent'
  );
  next.screen = 'career-complete';
  return next;
}

export function recordMeetResult(
  prev: CareerState,
  result: RaceResult
): CareerState {
  const meet = getCurrentMeet(prev);
  const racedEventId = getActiveEventId(prev);
  const ev = PLAYABLE_EVENTS[racedEventId];

  const next: CareerState = {
    ...prev,
    activeEvent: null,
    strokeRatings: { ...prev.strokeRatings },
    bestTimesScy: { ...prev.bestTimesScy },
    bestTimesLcm: { ...(prev.bestTimesLcm ?? {}) },
    qualifiedOlympicEvents: [...(prev.qualifiedOlympicEvents ?? [])],
    meetHistory: [...prev.meetHistory],
    olympicMedals: [...(prev.olympicMedals ?? [])],
    log: [...prev.log],
  };

  // Track course-specific PBs cleanly (B18): LCM compares to LCM; SCY compares to SCY
  const scyEquiv =
    meet.course === 'LCM' ? result.officialTimeSec / ev.lcmFactor : result.officialTimeSec;
  let prDropSec: number | null = null;
  const prevBestScy = next.bestTimesScy[racedEventId];
  if (meet.course === 'LCM') {
    const prevBestLcm = next.bestTimesLcm[racedEventId];
    if (prevBestLcm === undefined || result.officialTimeSec < prevBestLcm) {
      if (prevBestLcm !== undefined) {
        prDropSec = Number((prevBestLcm - result.officialTimeSec).toFixed(2));
      }
      next.bestTimesLcm[racedEventId] = Number(result.officialTimeSec.toFixed(2));
    }
  } else {
    if (prevBestScy === undefined || result.officialTimeSec < prevBestScy) {
      if (prevBestScy !== undefined) {
        prDropSec = Number((prevBestScy - result.officialTimeSec).toFixed(2));
      }
      next.bestTimesScy[racedEventId] = Number(result.officialTimeSec.toFixed(2));
    }
  }
  const newCut = getNewlyAchievedCut(racedEventId, prevBestScy, scyEquiv);
  // V9: Suppress obsolete age-group/NCAA/Trials cut badges at the Olympic Finals (#13)
  const newCutLabel = meet.order === 13 ? null : (newCut?.label ?? null);

  // Auto-unlock Gear Locker upgrades by milestone & Futures threshold even if skipped straight past (B26)
  const futuresCutScy =
    EVENT_CUT_LADDERS[racedEventId].find((c) => c.id === 'futures')?.scySec ?? 112.79;
  next.unlockedGear = [...(prev.unlockedGear ?? ['dynamo-brief'])];
  if (meet.order >= 1) unlockGearItem(next, 'mirrored-goggles');
  if (scyEquiv <= futuresCutScy || meet.act >= 2) unlockGearItem(next, 'fastskin-suit');
  if (meet.act >= 2) unlockGearItem(next, 'dynamo-parka');
  if (meet.act >= 3) unlockGearItem(next, 'carbon-pro-suit');

  let qualified = true;
  let message = `Finished ${result.rank}/${result.laneCount} at ${meet.shortName}!`;

  if (meet.hasJackpot && result.beatMainRival) {
    next.jackpotWins += 1;
    next.composure = clamp(next.composure + 3, 40, BALANCE.maxStat);
    message = `JACKPOT SWIM! You beat ${result.mainRivalName ?? 'Luke Sandberg'}!`;
  }

  if (meet.order === 11) {
    // V8 Roguelite Cutoff: Top 6 at NCAA D1 advance to Olympic Trials; #7 or #8 ends run!
    qualified = result.rank <= BALANCE.olympics.ncaaAdvanceTopN;
    if (qualified) {
      message = `NCAA #${result.rank}/${result.laneCount}! Top 6 finishes punch your ticket to Olympic Trials!`;
    } else {
      message = `NCAA Finalist (#${result.rank}/${result.laneCount}) — just short of the Top 6 Olympic Trials cutoff.`;
    }
  } else if (meet.order === 12) {
    // V8 Authentic Multi-Event Trials: USA requires Top 2; Taiwan requires beating Olympic Standard!
    if (next.nationalBranch === 'taiwan') {
      const stdLcm = getTaiwanOlympicStandardLcm(racedEventId);
      qualified = result.officialTimeSec <= stdLcm;
      message = qualified
        ? `Hit Team Taiwan Standard in ${ev.shortLabel}! Qualified for Brisbane 2032!`
        : `Missed Taiwan Standard in ${ev.shortLabel} (needed ≤ ${(stdLcm / 60 >= 1 ? `${Math.floor(stdLcm / 60)}:${(stdLcm % 60).toFixed(2).padStart(5, '0')}` : stdLcm.toFixed(2))}).`;
    } else {
      qualified = result.rank <= BALANCE.olympics.usTrialsTopN;
      message = qualified
        ? `MADE TEAM USA IN ${ev.shortLabel.toUpperCase()}!! Heading to Brisbane 2032!`
        : `Finished ${result.rank}/${result.laneCount} in ${ev.shortLabel} Trials — Top 2 qualify.`;
    }
    if (qualified && !next.qualifiedOlympicEvents.includes(racedEventId)) {
      next.qualifiedOlympicEvents.push(racedEventId);
      unlockGearItem(next, 'olympic-gold-suit');
    }
  } else if (meet.order === 13) {
    const medal: OlympicMedalEntry['medal'] =
      result.rank === 1 ? 'gold' : result.rank === 2 ? 'silver' : result.rank === 3 ? 'bronze' : null;
    next.olympicMedals.push({
      eventId: racedEventId,
      eventLabel: ev.shortLabel,
      rank: result.rank,
      officialTimeSec: result.officialTimeSec,
      medal,
    });

    if (result.rank === 1) {
      next.outcome = 'olympic-gold';
      message = `🥇 BRISBANE 2032 GOLD IN ${ev.shortLabel.toUpperCase()}!! #1 in the Halligan Family!`;
    } else if (result.rank <= 3) {
      if (next.outcome !== 'olympic-gold') next.outcome = 'olympic-podium';
      message = `🏅 BRISBANE 2032 ${result.rank === 2 ? 'SILVER' : 'BRONZE'} in ${ev.shortLabel}!`;
    } else {
      if (!next.outcome) next.outcome = 'olympic-finalist';
      message = `Brisbane 2032 Finalist in ${ev.shortLabel} (${result.rank}/${result.laneCount})!`;
    }
  }

  next.meetHistory.push({
    meetId: meet.id,
    meetName: meet.order === 13 ? `Olympic ${ev.shortLabel}` : meet.shortName,
    act: meet.act,
    eventId: racedEventId,
    eventLabel: ev.shortLabel,
    rank: result.rank,
    laneCount: result.laneCount,
    officialTimeSec: result.officialTimeSec,
    course: meet.course,
    beatMainRival: result.beatMainRival,
    mainRivalName: result.mainRivalName,
    isOlympicGold: meet.order === 13 && result.rank === 1,
    isJackpotWin: Boolean(meet.hasJackpot && result.beatMainRival),
  });

  // Post-meet recovery & small taper spend (-8% extra with Dynamo Team Parka!)
  const gearFx = getEquippedSuitEffects(next.equippedSuitId, next.unlockedGear);
  next.taperBonus = Math.max(12, next.taperBonus * 0.45);
  next.fatigue = Math.max(14, next.fatigue - (16 + gearFx.postMeetFatigueSave));

  next.lastMeetResult = {
    meet,
    eventId: racedEventId,
    result,
    qualified,
    message,
    prDropSec,
    newCutLabel,
    taiwanStandardSec:
      meet.order === 12 && next.nationalBranch === 'taiwan'
        ? getTaiwanOlympicStandardLcm(racedEventId)
        : null,
  };
  next.screen = 'meet-result';

  pushLog(next, message, result.rank <= 2 ? 'accent' : 'neutral');
  checkNewlyPassedFamily(next);
  return next;
}

function applyActGrowth(
  state: CareerState,
  bonus: { speed: number; endurance: number; underwaters: number; composure: number; strokeAll: number }
): void {
  state.speed = clamp(state.speed + bonus.speed, 40, BALANCE.maxStat);
  state.endurance = clamp(state.endurance + bonus.endurance, 40, BALANCE.maxStat);
  state.underwaters = clamp(state.underwaters + bonus.underwaters, 40, BALANCE.maxStat);
  state.composure = clamp(state.composure + bonus.composure, 40, BALANCE.maxStat);
  (['backstroke', 'freestyle', 'butterfly', 'breaststroke'] as StrokeId[]).forEach((s) => {
    state.strokeRatings[s] = clamp(state.strokeRatings[s] + bonus.strokeAll, 40, BALANCE.maxStat);
  });
}

export function advanceAfterMeet(prev: CareerState): CareerState {
  const last = prev.lastMeetResult;
  if (!last) return { ...prev, screen: 'hub' };

  const next: CareerState = {
    ...prev,
    activeEvent: null,
    strokeRatings: { ...prev.strokeRatings },
    log: [...prev.log],
  };

  // After Meet #2 (Dynamo vs SwimAtlanta Dual) -> Playable Dynamo 400 Medley Relay!
  if (last.meet.order === 2 && !prev.dynamoRelayDone) {
    next.screen = 'relay-dynamo';
    pushLog(next, 'BONUS RELAY: Dynamo 400 Medley Relay vs. SwimAtlanta!', 'accent');
    return next;
  }

  // Multi-event Olympic Finals loop + Bonus Olympic 4x100 Medley Relay!
  if (last.meet.order === 13) {
    const nextIdx = prev.olympicEventIndex + 1;
    if (nextIdx < prev.olympicSchedule.length) {
      next.olympicEventIndex = nextIdx;
      next.primaryEvent = prev.olympicSchedule[nextIdx];
      next.trainingTurnsLeft = 0; // Back-to-back Olympic finals!
      const count = Math.min(3, Math.max(1, prev.olympicSchedule.length)) as 1 | 2 | 3;
      const nextEnergy = BALANCE.olympics.scheduleEnergyByCount[count][nextIdx] ?? 70;
      next.fatigue = 100 - nextEnergy;
      next.screen = 'hub';
      return next;
    }
    if (!prev.olympicRelayDone) {
      next.screen = 'relay-olympic';
      pushLog(next, 'FINALE: Olympic 4×100 Medley Relay!', 'accent');
      return next;
    }
    next.screen = 'career-complete';
    return next;
  }

  // V8 Multi-Event Olympic Trials loop (#12) -> Swim ONLY events qualified in at Brisbane 2032!
  if (last.meet.order === 12) {
    const nextTrialsIdx = (prev.trialsEventIndex ?? 0) + 1;
    const sched = prev.trialsSchedule ?? [];
    if (sched.length > 0 && nextTrialsIdx < sched.length) {
      next.trialsEventIndex = nextTrialsIdx;
      next.primaryEvent = sched[nextTrialsIdx];
      next.trainingTurnsLeft = 0; // Back-to-back Trials finals!
      const count = Math.min(3, Math.max(1, sched.length)) as 1 | 2 | 3;
      const nextEnergy = BALANCE.olympics.scheduleEnergyByCount[count][nextTrialsIdx] ?? 74;
      next.fatigue = 100 - nextEnergy;
      next.screen = 'hub';
      return next;
    }

    const qEvents = Array.isArray(prev.qualifiedOlympicEvents) ? prev.qualifiedOlympicEvents : [];
    if (qEvents.length === 0) {
      next.outcome = 'trials-finalist';
      next.screen = 'career-complete';
      pushLog(next, 'Olympic Trials complete — earn Legacy Perks & come back stronger!', 'neutral');
      return next;
    }

    const count = Math.min(3, Math.max(1, qEvents.length)) as 1 | 2 | 3;
    const startEnergy = BALANCE.olympics.scheduleEnergyByCount[count][0] ?? 100;
    next.meetOrder = 13;
    next.age = 20; // Brisbane 2032 Olympic Games
    next.olympicSchedule = [...qEvents];
    next.olympicEventIndex = 0;
    next.olympicMedals = [];
    next.primaryEvent = qEvents[0];
    next.trainingTurnsLeft = 1; // One final Olympic taper session!
    next.fatigue = 100 - startEnergy;
    next.taperBonus = Math.max(next.taperBonus, count === 1 ? 92 : count === 2 ? 86 : 80);
    next.screen = 'hub';
    pushLog(next, `Heading to Brisbane 2032 in ${qEvents.length} event${qEvents.length === 1 ? '' : 's'}!`, 'accent');
    return next;
  }

  // Finished Winter Juniors (#7) -> Open Top 25 Recruiting Portal!
  if (last.meet.order === 7 && !next.committedCollegeId) {
    next.screen = 'recruiting';
    pushLog(next, 'Recruiting Portal open! Pick your NCAA program.', 'accent');
    return next;
  }

  // Finished NCAA D1 (#11) -> Top 6 advance to Olympic Path; #7 or #8 ends run!
  if (last.meet.order === 11) {
    if (!last.qualified) {
      next.outcome = 'ncaa-finalist';
      next.screen = 'career-complete';
      pushLog(next, 'NCAA D1 Finalist! Finish Top 6 next run to reach Olympic Trials.', 'neutral');
      return next;
    }
    if (!next.taiwanDecisionMade) {
      next.screen = 'taiwan-choice';
      pushLog(next, 'Team Taiwan sent a surprise Olympic offer!', 'accent');
      return next;
    }
  }

  // Advance to next milestone meet
  const nextOrder = last.meet.order + 1;
  next.meetOrder = nextOrder;
  const college = getCollegeById(next.committedCollegeId);
  const nextMeet = getMeetForStep(nextOrder, next.nationalBranch, college);
  next.trainingTurnsLeft = nextMeet.trainingTurnsBefore;
  next.eventsThisMeet = 0;

  if (nextMeet.act !== prev.act) {
    next.act = nextMeet.act;
    if (nextMeet.act === 2) {
      next.age = 15;
      applyActGrowth(next, BALANCE.actGrowthBonus.toAct2);
      next.unlockedGear = [...(prev.unlockedGear ?? ['dynamo-brief'])];
      unlockGearItem(next, 'dynamo-parka');
      unlockGearItem(next, 'fastskin-suit');
      const customProfile = next.swimmerProfile?.isCustom ? next.swimmerProfile : null;
      next.pendingStageTransition = {
        badge: 'Act 2 • High School Varsity',
        headline: customProfile
          ? `WELCOME TO ${customProfile.schoolName.toUpperCase()}!`
          : 'WELCOME TO DUNWOODY HIGH SCHOOL!',
        subtitle: customProfile
          ? `${customProfile.schoolMascot} Varsity • Metro Atlanta GHSA Swimming • First up: Region Dual!`
          : 'Wildcats Varsity • Coached by Dad (Michael Halligan) • First up: vs. Chamblee!',
        ctaLabel: "LET'S GO →",
        theme: customProfile ? getActiveTheme(next) : DUNWOODY_THEME,
      };
      next.screen = 'stage-transition';
      pushLog(
        next,
        customProfile
          ? `Act 2: Welcome to ${customProfile.schoolName} (${customProfile.schoolMascot}) Varsity Swimming!`
          : 'Act 2: Welcome to Dunwoody High School — swimming for Coach Michael Halligan (Dad)!',
        'accent'
      );
      return next;
    }
  } else if (nextMeet.order === 5 || nextMeet.order === 6) {
    next.age = 16;
  } else if (nextMeet.order === 7) {
    next.age = 17;
  } else if (nextMeet.order === 9 || nextMeet.order === 10 || nextMeet.order === 11) {
    next.age = 19;
  }

  next.screen = 'hub';
  return next;
}

export function recordOfficialVisit(
  prev: CareerState,
  collegeId: string
): CareerState {
  const existing = Array.isArray(prev.visitedCollegeIds) ? prev.visitedCollegeIds : [];
  if (existing.includes(collegeId) || existing.length >= 3) return prev;
  return {
    ...prev,
    visitedCollegeIds: [...existing, collegeId],
  };
}

export function commitToCollege(
  prev: CareerState,
  collegeId: string,
  officialVisitsTaken?: number
): CareerState {
  const college = getCollegeById(collegeId);
  if (!college) return prev;

  const persistedVisits = Array.isArray(prev.visitedCollegeIds) ? prev.visitedCollegeIds.length : 0;
  const visitBonus = Math.min(3, persistedVisits > 0 ? persistedVisits : officialVisitsTaken ?? 0);

  const next: CareerState = {
    ...prev,
    committedCollegeId: college.id,
    act: 3,
    age: 18,
    meetOrder: 8,
    trainingTurnsLeft: getMeetForStep(8, prev.nationalBranch, college).trainingTurnsBefore,
    eventsThisMeet: 0,
    composure: clamp(prev.composure + visitBonus, 40, BALANCE.maxStat),
    screen: 'stage-transition',
    pendingStageTransition: {
      badge: `Act 3 • Committed #${college.rank}`,
      extraPill: college.conference,
      headline: `WELCOME TO ${college.name.toUpperCase()}!`,
      subtitle: 'Congratulations on your commitment! First up: College Rival Dual Meet!',
      ctaLabel: "LET'S GO →",
      theme: college.theme,
    },
    strokeRatings: { ...prev.strokeRatings },
    unlockedGear: [...(prev.unlockedGear ?? ['dynamo-brief'])],
    log: [...prev.log],
  };

  applyActGrowth(next, BALANCE.actGrowthBonus.toAct3);
  unlockGearItem(next, 'carbon-pro-suit');
  next.taperBonus = clamp(next.taperBonus + college.buffs.taperBonusAdd * 0.5, 0, 100);
  pushLog(next, `COMMITTED to #${college.rank} ${college.name}! (${college.conference})`, 'accent');
  return next;
}

export function finishMissedRecruiting(prev: CareerState): CareerState {
  const next: CareerState = {
    ...prev,
    outcome: 'missed-recruiting',
    screen: 'career-complete',
    log: [...prev.log],
  };
  pushLog(
    next,
    'Missed Top 25 D1 recruiting cutoff this run — boost stats & GPA for Act 3!',
    'warn'
  );
  return next;
}

export function chooseNationalBranch(
  prev: CareerState,
  branch: 'usa' | 'taiwan'
): CareerState {
  const next: CareerState = {
    ...prev,
    nationalBranch: branch,
    taiwanDecisionMade: true,
    act: 4,
    age: 19,
    meetOrder: 12,
    trainingTurnsLeft: getMeetForStep(12, branch).trainingTurnsBefore,
    eventsThisMeet: 0,
    trialsSchedule: [],
    trialsEventIndex: 0,
    qualifiedOlympicEvents: [],
    // V8: Pick 1–3 events to attempt at Olympic Trials!
    screen: 'trials-schedule',
    strokeRatings: { ...prev.strokeRatings },
    log: [...prev.log],
  };
  applyActGrowth(next, BALANCE.actGrowthBonus.toAct4);
  pushLog(
    next,
    branch === 'taiwan'
      ? 'Accepted Team Taiwan offer! Pick your 1–3 Olympic Trials events.'
      : 'Staying with Team USA! Pick your 1–3 U.S. Olympic Trials events.',
    'accent'
  );
  return next;
}

export function confirmTrialsSchedule(
  prev: CareerState,
  events: PlayableEventId[]
): CareerState {
  const schedule = events.slice(0, 3);
  const count = Math.min(3, Math.max(1, schedule.length)) as 1 | 2 | 3;
  const startEnergy = BALANCE.olympics.scheduleEnergyByCount[count][0] ?? 100;
  const isTaiwan = prev.nationalBranch === 'taiwan';
  return {
    ...prev,
    activeEvent: null,
    meetOrder: 12,
    age: 19,
    trialsSchedule: schedule,
    trialsEventIndex: 0,
    qualifiedOlympicEvents: [],
    primaryEvent: schedule[0] ?? prev.primaryEvent,
    trainingTurnsLeft: getMeetForStep(12, prev.nationalBranch).trainingTurnsBefore,
    fatigue: Math.max(10, 100 - startEnergy),
    screen: 'stage-transition',
    pendingStageTransition: {
      badge: 'Act 4 • Olympic Trials',
      headline: isTaiwan ? 'WELCOME TO TEAM TAIWAN!' : 'WELCOME TO TEAM USA!',
      subtitle: isTaiwan
        ? `Qualify by hitting the Olympic Standard in your ${count} event${count === 1 ? '' : 's'}! (-28% funding)`
        : `Finish Top 2 at U.S. Trials in each event to earn your Brisbane 2032 spot!`,
      ctaLabel: "LET'S GO →",
      theme: isTaiwan ? TAIWAN_THEME : TEAM_USA_THEME,
    },
    log: [...prev.log],
  };
}

export function confirmOlympicSchedule(
  prev: CareerState,
  events: PlayableEventId[]
): CareerState {
  const schedule = events.slice(0, 3);
  const count = Math.min(3, Math.max(1, schedule.length)) as 1 | 2 | 3;
  const startEnergy = BALANCE.olympics.scheduleEnergyByCount[count][0] ?? 100;
  return {
    ...prev,
    activeEvent: null,
    meetOrder: 13,
    age: 20, // Brisbane 2032 Olympic Games (Aug 16, 2012 -> Age 20!)
    olympicSchedule: schedule,
    olympicEventIndex: 0,
    olympicMedals: [],
    primaryEvent: schedule[0] ?? prev.primaryEvent,
    trainingTurnsLeft: 0, // Straight into Olympic Finals!
    fatigue: 100 - startEnergy,
    taperBonus: count === 1 ? 100 : count === 2 ? 95 : 88,
    screen: 'hub',
    log: [...prev.log],
  };
}

export function dismissStageTransition(prev: CareerState): CareerState {
  return {
    ...prev,
    activeEvent: null,
    pendingStageTransition: null,
    screen: 'hub',
  };
}

export function saveCareerToStorage(career: CareerState): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(career));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function loadCareerFromStorage(): CareerState | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CareerState;
    if (parsed && parsed.version === 1 && typeof parsed.meetOrder === 'number') {
      let safeScreen = parsed.screen;
      if (
        safeScreen === 'racing' ||
        (safeScreen === 'meet-result' && !parsed.lastMeetResult) ||
        (safeScreen === 'stage-transition' && !parsed.pendingStageTransition)
      ) {
        safeScreen = 'hub';
      }
      return {
        ...parsed,
        screen: safeScreen,
        activePerks: Array.isArray(parsed.activePerks) ? parsed.activePerks : [],
        activePerkLevels: normalizePerkLevels(parsed.activePerkLevels, parsed.activePerks),
        seenEventIds: Array.isArray(parsed.seenEventIds) ? parsed.seenEventIds : [],
        activeEvent: safeScreen === 'hub' ? (parsed.activeEvent ?? null) : null,
        eventsThisMeet: typeof parsed.eventsThisMeet === 'number' ? parsed.eventsThisMeet : 0,
        powerPtsBonus: typeof parsed.powerPtsBonus === 'number' ? parsed.powerPtsBonus : 0,
        bestFamilyPowerPts:
          typeof parsed.bestFamilyPowerPts === 'number' ? parsed.bestFamilyPowerPts : 0,
        bestTimesLcm:
          parsed.bestTimesLcm && typeof parsed.bestTimesLcm === 'object' ? parsed.bestTimesLcm : {},
        passedFamilyIds: Array.isArray(parsed.passedFamilyIds) ? parsed.passedFamilyIds : [],
        visitedCollegeIds: Array.isArray(parsed.visitedCollegeIds)
          ? parsed.visitedCollegeIds.slice(0, 3)
          : [],
        // Clear stale one-shot toast flags on restore (B30)
        pendingFamilyToast: null,
        pendingStageTransition: parsed.pendingStageTransition ?? null,
        trialsSchedule: Array.isArray(parsed.trialsSchedule) ? parsed.trialsSchedule : [],
        trialsEventIndex: typeof parsed.trialsEventIndex === 'number' ? parsed.trialsEventIndex : 0,
        qualifiedOlympicEvents: Array.isArray(parsed.qualifiedOlympicEvents)
          ? parsed.qualifiedOlympicEvents
          : [],
        olympicSchedule: Array.isArray(parsed.olympicSchedule) ? parsed.olympicSchedule : [],
        olympicEventIndex: typeof parsed.olympicEventIndex === 'number' ? parsed.olympicEventIndex : 0,
        olympicMedals: Array.isArray(parsed.olympicMedals) ? parsed.olympicMedals : [],
        dynamoRelayDone: Boolean(parsed.dynamoRelayDone),
        olympicRelayDone: Boolean(parsed.olympicRelayDone),
        unlockedGear: Array.isArray(parsed.unlockedGear) ? parsed.unlockedGear : ['dynamo-brief'],
        equippedSuitId: parsed.equippedSuitId ?? 'dynamo-brief',
        pendingGearToast: null,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearCareerStorage(): void {
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
