import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { getReadyRoomQuote } from '../data/rivalQuotes';
import { swimAudio } from '../engine/audio';
import {
  FIXED_DT,
  STROKE_PROFILES,
  formatSwimTime,
  getGapToMainRival,
  getLivePlayerRank,
  getPlayerSwimmer,
  getStrokeForLength,
  setRaceStrategy,
  stepRace,
  triggerActionButton,
  triggerStrokeInput,
  type RaceSoundEvent,
  type RaceState,
  type RaceStrategy,
  type StrokeId,
  type SwimmerState,
} from '../engine/raceEngine';
import { DYNAMO_THEME, type StageTheme } from '../theme/stageTheme';

interface PoolCanvasProps {
  raceStateRef: React.MutableRefObject<RaceState>;
  raceVersion: number;
  onFinish: (state: RaceState) => void;
  theme?: StageTheme;
  /** When true, freezes RAF simulation, audio loop, and keyboard listeners (B06/B23) */
  paused?: boolean;
}

interface HudSnapshot {
  phase: RaceState['phase'];
  officialClockSec: number;
  realElapsedSec: number;
  distanceDone: number;
  totalDistance: number;
  progressFraction: number;
  currentStroke: StrokeId;
  currentLength: number;
  totalLengths: number;
  isIM: boolean;
  rank: number;
  laneCount: number;
  playerLaneNumber: number;
  strategy: RaceStrategy;
  aheadOfPace: boolean;
  recordLineLabel: string | null;
  stamina: number;
  startingStamina: number;
  combo: number;
  expectedSide: 'L' | 'R' | null;
  stumbling: boolean;
  tapRate: number;
  turnWindowOpen: boolean;
  turnInGoldWindow: boolean;
  turnsGold: number;
  totalTurns: number;
  isFinalLength: boolean;
  isBackstrokeStart: boolean;
  reactionTimeSec: number | null;
  underwater: boolean;
  nextStrokeLabel: string | null;
  rivalGap: { name: string; gapSec: number } | null;
  lastSplitText: string | null;
  isTaperPeaked: boolean;
  heavyLegsActive: boolean;
  photoFinishActive: boolean;
  eventLabel: string;
  compactEventLabel: string;
  meetTitle: string;
  meetVenue: string;
  strokeSwitchBanner: string | null;
}

function makeCompactEventLabel(eventLabel: string, course: 'SCY' | 'LCM'): string {
  const short = eventLabel
    .replace(/\s*\((SCY|LCM)\)\s*/i, '')
    .replace(/Backstroke/i, 'BK')
    .replace(/\bBack\b/i, 'BK')
    .replace(/Freestyle/i, 'FR')
    .replace(/\bFree\b/i, 'FR')
    .replace(/Butterfly/i, 'FL')
    .replace(/\bFly\b/i, 'FL')
    .replace(/Individual Medley/i, 'IM')
    .replace(/Leadoff/i, 'LO')
    .trim();
  return `${short} • ${course}`;
}

function buildHudSnapshot(s: RaceState): HudSnapshot {
  const player = getPlayerSwimmer(s);
  const lastSplit =
    player.splits.length > 0 ? player.splits[player.splits.length - 1] : null;
  const distDone = Math.min(
    s.config.distanceYards,
    Math.round(player.progress * s.config.yardsPerVisualLength)
  );
  const subtitleParts = s.config.subtitle.split('•').map((p) => p.trim()).filter(Boolean);
  const meetVenue =
    subtitleParts.length > 1
      ? subtitleParts[subtitleParts.length - 1]
      : s.config.subtitle;
  const rec = s.config.recordLine;
  const recProgress = rec ? (s.officialClockSec / Math.max(1, rec.targetTimeSec)) * s.config.visualLengths : 0;
  const aheadOfPace = Boolean(rec && s.phase === 'racing' && player.progress > recProgress + 0.01);
  return {
    phase: s.phase,
    officialClockSec: s.officialClockSec,
    realElapsedSec: s.realElapsedSec,
    distanceDone: distDone,
    totalDistance: s.config.distanceYards,
    progressFraction: Math.min(1, Math.max(0, player.progress / s.config.visualLengths)),
    currentStroke: s.currentStroke,
    currentLength: Math.min(s.config.visualLengths, player.lengthIndex + 1),
    totalLengths: s.config.visualLengths,
    isIM: s.config.strokeProfile === 'im',
    rank: getLivePlayerRank(s),
    laneCount: s.config.laneCount,
    playerLaneNumber: s.config.playerLaneNumber,
    strategy: s.strategy ?? 'balanced',
    aheadOfPace,
    recordLineLabel: rec?.label ?? null,
    stamina: player.stamina,
    startingStamina: Math.max(35, Math.min(100, s.config.startingStamina ?? 100)),
    combo: s.tracker.combo,
    expectedSide: s.expectedSide,
    stumbling: s.stumbleTimer > 0,
    tapRate: s.currentTapRate,
    turnWindowOpen: s.turnWindowOpen,
    turnInGoldWindow: s.turnInGoldWindow,
    turnsGold: s.tracker.turnsGold,
    totalTurns: Math.max(0, s.config.visualLengths - 1),
    isFinalLength: player.lengthIndex >= s.config.visualLengths - 1,
    isBackstrokeStart: s.isBackstrokeStart,
    reactionTimeSec: player.reactionTimeSec,
    underwater: player.underwater,
    nextStrokeLabel:
      s.config.strokeProfile === 'im' && player.lengthIndex < s.config.visualLengths - 1
        ? (player.lengthIndex === 0
            ? 'BACK'
            : player.lengthIndex === 1
              ? 'BREAST'
              : 'FREE')
        : null,
    rivalGap: getGapToMainRival(s),
    lastSplitText: lastSplit
      ? `${lastSplit.distanceLabel}: ${formatSwimTime(lastSplit.officialTimeSec)}`
      : null,
    isTaperPeaked: s.isTaperPeaked,
    heavyLegsActive: s.heavyLegsActive,
    photoFinishActive: s.photoFinishActive,
    eventLabel: s.config.eventLabel,
    compactEventLabel: makeCompactEventLabel(s.config.eventLabel, s.config.poolCourse),
    meetTitle: s.config.title,
    meetVenue,
    strokeSwitchBanner: s.strokeSwitchBanner,
  };
}

function formatOrdinal(n: number): string {
  if (n === 1) return '1ST';
  if (n === 2) return '2ND';
  if (n === 3) return '3RD';
  return `${n}TH`;
}

function drainSoundQueue(queue: RaceSoundEvent[], isOlympic = false): void {
  while (queue.length > 0) {
    const ev = queue.shift()!;
    switch (ev) {
      case 'set':
        swimAudio.setTakeYourMarkSilence(true);
        swimAudio.playSetTone();
        break;
      case 'beep':
        swimAudio.setTakeYourMarkSilence(false);
        swimAudio.playStartBeep(isOlympic);
        break;
      case 'splash-light':
        swimAudio.playSplash('light');
        break;
      case 'splash-power':
        swimAudio.playSplash('power');
        break;
      case 'splash-uw':
        swimAudio.playSplash('underwater');
        break;
      case 'stumble':
        swimAudio.playStumble();
        break;
      case 'turn-gold':
        swimAudio.playGoldTurn();
        break;
      case 'turn-good':
        swimAudio.playGoodTurn();
        break;
      case 'perfect-breakout':
        swimAudio.playPerfectBreakout();
        break;
      case 'photo-finish':
        swimAudio.playPhotoFinish();
        break;
      case 'roar-start':
        swimAudio.startCrowdRoar();
        break;
      case 'roar-stop':
        swimAudio.stopCrowdRoar();
        break;
      case 'finish':
        swimAudio.stopCrowdRoar();
        swimAudio.playFanfare('pr');
        break;
    }
  }
}

interface ProjectedPt {
  x: number;
  y: number;
  scale: number;
}

/**
 * Projects a 3D pool coordinate (laneFloat, xNorm, elevationZ) onto 2D canvas
 * using an elevated broadcast-camera trapezoid perspective!
 */
function makeProjector(W: number, H: number, laneCount: number) {
  const poolTopY = H * 0.25;
  const poolBottomY = H * 0.93;
  const topWidthFrac = 0.68;
  const bottomWidthFrac = 0.95;

  const project = (laneFloat: number, xNorm: number, zElev = 0): ProjectedPt => {
    const v = Math.max(-0.4, Math.min(1.2, laneFloat / laneCount));
    // Slight perspective curve so near lanes look larger and deeper
    const perspV = Math.pow(Math.max(0, v), 1.18) * (v < 0 ? -1 : 1) + (v < 0 ? v * 0.65 : 0);
    const yBase = poolTopY + (poolBottomY - poolTopY) * perspV;
    const widthAtRow = W * (topWidthFrac + (bottomWidthFrac - topWidthFrac) * Math.max(0, Math.min(1.1, perspV)));
    const leftEdge = (W - widthAtRow) / 2;
    const x = leftEdge + xNorm * widthAtRow;
    const scale = 0.66 + Math.max(0, perspV) * 0.44;
    const y = yBase - zElev * (H * 0.14) * scale;
    return { x, y, scale };
  };

  return { project, poolTopY, poolBottomY, topWidthFrac, bottomWidthFrac };
}

/**
 * Renders an articulated, perspective-scaled swimmer with distinct stroke animations:
 * Freestyle (over-water arcs + breath), Backstroke (windmill), Butterfly (double sweep + wave),
 * Breaststroke (outward pull + glide + frog kick).
 */
function drawBroadcastSwimmer(
  ctx: CanvasRenderingContext2D,
  s: SwimmerState,
  pt: ProjectedPt,
  stroke: StrokeId,
  animTime: number,
  accentColor: string,
  liveRankLabel: string | null,
  hasMirroredGoggles = false,
  suitVisualTier: 'standard' | 'mirrored' | 'fastskin' | 'carbon' | 'gold' = 'standard'
) {
  ctx.save();
  if (s.isGhost) {
    // V7: Translucent golden PB Ghost swimmer styling
    ctx.globalAlpha = 0.52;
  }
  ctx.translate(pt.x, pt.y);

  const depthScale = pt.scale * 0.92;
  ctx.scale(depthScale, depthScale);

  // Flip turn tumble rotation
  if (s.flipAnim > 0.05) {
    const sx = Math.cos(s.flipAnim * Math.PI * 0.85);
    ctx.scale(Math.max(0.32, Math.abs(sx)), 1 + s.flipAnim * 0.22);
  }

  // Flip horizontally by swim direction
  ctx.scale(s.direction, 1);

  // Body undulation for butterfly / subtle roll for free & back
  const bodyBob =
    stroke === 'butterfly' && !s.underwater
      ? Math.sin(s.strokePhase * 1.15) * 4.5
      : stroke === 'breaststroke' && !s.underwater
        ? -Math.max(0, Math.sin(s.strokePhase)) * 3.5
        : s.underwater
          ? Math.sin(animTime * 20 + s.laneIndex) * 2.2
          : Math.sin(animTime * 14 + s.laneIndex) * 1.2;

  ctx.translate(0, bodyBob);

  // Waterline drop shadow / submerged glow
  if (s.underwater) {
    const goldBreakout = Boolean(s.isPlayer && s.perfectBreakoutActive);
    ctx.save();
    ctx.globalAlpha = goldBreakout ? 0.62 : 0.42;
    ctx.fillStyle = goldBreakout ? '#FACC15' : '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(-4, 2, goldBreakout ? 40 : 34, goldBreakout ? 11 : 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 0.78;
  } else {
    ctx.fillStyle = 'rgba(4, 28, 48, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 26, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // V8 Director's Cut Idea 2: Momentum aura when player chains 2+ Gold Turns!
  const hasWallStreakAura =
    s.isPlayer && (s.surgeGlow > 0.05 || (s.lengthIndex >= 2 && s.underwater));
  if (hasWallStreakAura) {
    ctx.save();
    ctx.globalAlpha = s.surgeGlow > 0.05 ? s.surgeGlow * 0.52 : 0.34;
    const g = ctx.createRadialGradient(0, 0, 4, -6, 0, 42);
    g.addColorStop(0, '#FACC15');
    g.addColorStop(0.55, accentColor);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(-4, 0, 42, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Stumble red flash
  if (s.isPlayer && s.slipFlash > 0.05) {
    ctx.save();
    ctx.globalAlpha = s.slipFlash * 0.58;
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // V6: Richer velocity-scaled whitewater wake, foam bubbles & sleek 15m underwater dolphin-kick stream
  const speedRatio = Math.min(1.5, s.speed / Math.max(0.05, s.baseSpeed));
  if (s.speed > 0.01) {
    ctx.save();
    if (s.underwater) {
      const goldBreakout = Boolean(s.isPlayer && s.perfectBreakoutActive);
      const boostReach = goldBreakout ? 12 + (s.underwaterBoost ?? 0) * 18 : 0;
      // Sleek trailing aqua/white (or golden-cyan on Perfect Breakout!) streamline dolphin-kick bubble stream
      ctx.strokeStyle = goldBreakout ? 'rgba(250, 204, 21, 0.78)' : 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = goldBreakout ? 2.8 : 2.1;
      ctx.beginPath();
      ctx.moveTo(-18, -3);
      ctx.quadraticCurveTo(-36, Math.sin(animTime * 22 + s.laneIndex) * 5, -56 - boostReach - speedRatio * 18, -2);
      ctx.moveTo(-18, 4);
      ctx.quadraticCurveTo(-36, Math.cos(animTime * 22 + s.laneIndex) * 5, -56 - boostReach - speedRatio * 18, 5);
      ctx.stroke();

      const bCount = goldBreakout ? 9 : 7;
      for (let b = 0; b < bCount; b++) {
        const bx = -22 - b * (7 + speedRatio * 2.5) - ((animTime * 68 + b * 11) % 14);
        const by = Math.sin(animTime * 19 + b * 1.3 + s.laneIndex) * (3 + b * 0.65);
        const r = Math.max(1.2, (goldBreakout ? 4.1 : 3.6) - b * 0.32);
        ctx.fillStyle = goldBreakout
          ? b % 2 === 0
            ? 'rgba(250, 204, 21, 0.85)'
            : 'rgba(56, 189, 248, 0.72)'
          : b % 2 === 0
            ? 'rgba(224, 242, 254, 0.72)'
            : 'rgba(56, 189, 248, 0.52)';
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Layered whitewater foam V-wake scaling with velocity
      const wakeLen = 46 + speedRatio * 28;
      ctx.strokeStyle = s.isPlayer ? `${accentColor}AA` : 'rgba(255,255,255,0.52)';
      ctx.lineWidth = 2.2 + speedRatio * 0.65;
      ctx.beginPath();
      ctx.moveTo(-16, 1);
      ctx.lineTo(-wakeLen, -7 - speedRatio * 2.5);
      ctx.moveTo(-16, 5);
      ctx.lineTo(-wakeLen, 12 + speedRatio * 2.5);
      ctx.stroke();

      // Secondary outer ripple + churning kick whitewater trail
      ctx.strokeStyle = 'rgba(240, 249, 255, 0.36)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(-wakeLen * 1.18, -11 - speedRatio * 3.5);
      ctx.moveTo(-20, 6);
      ctx.lineTo(-wakeLen * 1.18, 16 + speedRatio * 3.5);
      ctx.stroke();

      const bubbles = Math.min(8, Math.max(3, Math.round(speedRatio * 5.5)));
      for (let b = 0; b < bubbles; b++) {
        const bx = -20 - b * (5.5 + speedRatio * 2.2) - ((animTime * 42 + b * 7) % 10);
        const by = 2 + Math.sin(animTime * 16 + b * 2.1 + s.laneIndex) * (3.5 + b * 0.6);
        const br = Math.max(1.0, 2.8 - b * 0.25) * (0.85 + speedRatio * 0.2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.18, 0.62 - b * 0.06)})`;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Legs / kick splash
  const kickWave = s.underwater
    ? Math.sin(animTime * 22 + s.laneIndex) * 4.2
    : stroke === 'butterfly'
      ? Math.sin(s.strokePhase * 1.15 - 1.2) * 5.0
      : stroke === 'breaststroke'
        ? Math.sin(s.strokePhase) * 7.5
        : Math.sin(animTime * 20 + s.laneIndex) * 3.4;

  ctx.strokeStyle = '#FCD9B6';
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(-27, -2 + (stroke === 'breaststroke' ? -Math.abs(kickWave) * 0.65 : kickWave));
  ctx.moveTo(-12, 3);
  ctx.lineTo(-27, 3 + (stroke === 'breaststroke' ? Math.abs(kickWave) * 0.65 : -kickWave));
  ctx.stroke();

  // White kick boil behind feet
  if (s.speed > 0.02 && !s.underwater) {
    ctx.fillStyle = 'rgba(240, 249, 255, 0.72)';
    const boilR = 3 + Math.abs(Math.sin(animTime * 19 + s.laneIndex)) * 3.5;
    ctx.beginPath();
    ctx.arc(-28, 1, boilR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Torso / shoulders (face-up slightly wider for backstroke)
  ctx.fillStyle = s.suitColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14.5, stroke === 'backstroke' ? 6.2 : 5.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Suit stripe (metallic Carbon Pro or glowing Olympic Gold trim!)
  ctx.strokeStyle =
    s.isPlayer && suitVisualTier === 'gold'
      ? '#FFD700'
      : s.isPlayer && suitVisualTier === 'carbon'
        ? '#CBD5E1'
        : s.isPlayer && suitVisualTier === 'fastskin'
          ? '#38BDF8'
          : s.isPlayer
            ? accentColor
            : s.capColor;
  ctx.lineWidth = s.isPlayer && suitVisualTier === 'gold' ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(-8, -1);
  ctx.lineTo(6, -1);
  ctx.stroke();

  // Stroke-specific exaggerated arm recovery animations!
  ctx.strokeStyle = '#FCD9B6';
  ctx.lineWidth = stroke === 'butterfly' ? 4.3 : 3.9;
  if (s.underwater) {
    // Tight streamline arrow
    ctx.beginPath();
    ctx.moveTo(10, -2.5);
    ctx.lineTo(28, -1);
    ctx.moveTo(10, 2.5);
    ctx.lineTo(28, 1);
    ctx.stroke();
  } else if (stroke === 'butterfly') {
    // Wide synchronized double-arm over-water sweep + big forward spray!
    const arc = Math.sin(s.strokePhase * 1.15);
    const lift = Math.max(0, Math.cos(s.strokePhase * 1.15)) * 18;
    ctx.beginPath();
    ctx.moveTo(8, -4);
    ctx.quadraticCurveTo(10 + arc * 9, -16 - lift, 14 + arc * 20, -4 - lift * 0.55);
    ctx.moveTo(8, 4);
    ctx.quadraticCurveTo(10 + arc * 9, 13 - lift * 0.65, 14 + arc * 20, 4 - lift * 0.45);
    ctx.stroke();
    if (arc > 0.65) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(24, -2, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stroke === 'breaststroke') {
    // Wide outward arm sweep pull -> forward streamline glide + wide frog-kick splash!
    const sweep = Math.sin(s.strokePhase);
    const outSpread = 12 + Math.max(0, -sweep * 9);
    ctx.beginPath();
    ctx.moveTo(9, -3);
    ctx.quadraticCurveTo(12, -outSpread, 17 + Math.max(-3, sweep * 12), -3);
    ctx.moveTo(9, 3);
    ctx.quadraticCurveTo(12, outSpread, 17 + Math.max(-3, sweep * 12), 3);
    ctx.stroke();
    if (sweep < -0.5) {
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-26, 0, 9.5, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
    }
  } else if (stroke === 'backstroke') {
    // Face-up straight-arm alternating windmill arcs over the chest!
    const a1 = s.strokePhase;
    const a2 = s.strokePhase + Math.PI;
    const lift1 = Math.max(0, Math.sin(a1)) * 19;
    const lift2 = Math.max(0, Math.sin(a2)) * 19;
    ctx.beginPath();
    ctx.moveTo(7, -3.5);
    ctx.lineTo(7 + Math.cos(a1) * 18, -3 - lift1);
    ctx.moveTo(7, 3.5);
    ctx.lineTo(7 + Math.cos(a2) * 18, 3.5 - lift2);
    ctx.stroke();
  } else {
    // Freestyle: high-elbow alternating over-water recovery arc
    const a1 = s.strokePhase;
    const a2 = s.strokePhase + Math.PI;
    const lift1 = Math.max(0, Math.sin(a1)) * 13;
    const lift2 = Math.max(0, Math.sin(a2)) * 13;
    ctx.beginPath();
    ctx.moveTo(8, -3);
    ctx.quadraticCurveTo(10 + Math.cos(a1) * 7, -9 - lift1, 10 + Math.cos(a1) * 18, -2 - lift1 * 0.35);
    ctx.moveTo(8, 3);
    ctx.quadraticCurveTo(10 + Math.cos(a2) * 7, 7 - lift2 * 0.55, 10 + Math.cos(a2) * 18, 3 - lift2 * 0.25);
    ctx.stroke();
  }

  // Head + Swim Cap (with freestyle side-breathing head turn & breaststroke lift!)
  const headBreathLift =
    stroke === 'breaststroke' && !s.underwater
      ? -Math.max(0, Math.sin(s.strokePhase)) * 4.5
      : 0;
  const freeBreathTurn =
    stroke === 'freestyle' && !s.underwater && Math.sin(s.strokePhase * 0.5) > 0.72
      ? Math.sin(s.strokePhase * 0.5 - 0.72) * 3.8
      : 0;
  ctx.fillStyle = s.capColor;
  ctx.beginPath();
  ctx.arc(14.5, headBreathLift - 1 + freeBreathTurn * 0.45, 5.8, 0, Math.PI * 2);
  ctx.fill();
  if (freeBreathTurn > 0.6) {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.beginPath();
    ctx.arc(17, 5 + freeBreathTurn * 0.9, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = s.isPlayer ? accentColor : 'rgba(255,255,255,0.65)';
  ctx.lineWidth = s.isPlayer ? 2.0 : 1.0;
  ctx.stroke();

  // Goggles (Mirrored reflective gold/cyan when unlocked!)
  ctx.fillStyle =
    s.isPlayer && hasMirroredGoggles
      ? '#67E8F9'
      : stroke === 'backstroke'
        ? '#111827'
        : '#0EA5E9';
  if (stroke === 'backstroke') {
    ctx.fillRect(12.2, headBreathLift - 4.2, 4.2, 2.2);
  } else {
    const breathRoll = stroke === 'freestyle' ? Math.sin(s.strokePhase * 0.5) * 2.1 : 0;
    ctx.fillRect(17.5, headBreathLift - 2.6 + breathRoll, 2.4, 4.4);
  }

  // Un-flip direction before drawing crisp floating player tag!
  ctx.scale(s.direction, 1);
  if (s.isPlayer && liveRankLabel) {
    ctx.save();
    ctx.translate(0, -24);
    const pillW = 66;
    const pillH = 16;
    ctx.fillStyle = 'rgba(4, 12, 20, 0.86)';
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-pillW / 2, -pillH / 2, pillW, pillH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.font = '900 8.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accentColor;
    ctx.fillText(`THOMAS ${liveRankLabel}`, 0, 0.5);
    ctx.restore();
  }

  ctx.restore();
}

export function PoolCanvas({
  raceStateRef,
  raceVersion,
  onFinish,
  theme = DYNAMO_THEME,
  paused = false,
}: PoolCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const finishNotifiedRef = useRef(false);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const [hud, setHud] = useState<HudSnapshot>(() =>
    buildHudSnapshot(raceStateRef.current)
  );
  const [activePress, setActivePress] = useState<'L' | 'R' | 'ACTION' | null>(null);
  const [tapRipple, setTapRipple] = useState<{ side: 'L' | 'R' | 'ACTION'; id: number } | null>(null);
  const [commentary, setCommentary] = useState<{ id: number; text: string } | null>(null);
  const [splitFlash, setSplitFlash] = useState<{ id: number; splitSec: number; deltaSec: number; distanceLabel: string } | null>(null);
  const rippleIdRef = useRef(0);
  const lastSplitIdRef = useRef(0);
  const cadenceChimeTimerRef = useRef(0);
  const cadenceChimeStepRef = useRef(0);
  const commCooldownRef = useRef(0);
  const commFlagsRef = useRef<{ dive: boolean; lastGoldCount: number; surged: boolean; photo: boolean; halliganKick: boolean }>({
    dive: false,
    lastGoldCount: 0,
    surged: false,
    photo: false,
    halliganKick: false,
  });

  const postCommentary = (text: string, nowSec: number) => {
    if (nowSec - commCooldownRef.current < 1.9) return;
    commCooldownRef.current = nowSec;
    setCommentary({ id: Date.now() + Math.random(), text });
  };

  useEffect(() => {
    if (!commentary) return;
    const t = setTimeout(() => setCommentary(null), 1850);
    return () => clearTimeout(t);
  }, [commentary]);

  useEffect(() => {
    if (!splitFlash) return;
    const t = setTimeout(() => setSplitFlash(null), 1700);
    return () => clearTimeout(t);
  }, [splitFlash]);

  useEffect(() => {
    commFlagsRef.current = { dive: false, lastGoldCount: 0, surged: false, photo: false, halliganKick: false };
    commCooldownRef.current = -10;
    lastSplitIdRef.current = 0;
    setCommentary(null);
    setSplitFlash(null);
  }, [raceVersion]);

  const fireTapRipple = (side: 'L' | 'R' | 'ACTION') => {
    rippleIdRef.current += 1;
    setTapRipple({ side, id: rippleIdRef.current });
  };

  useEffect(() => {
    finishNotifiedRef.current = false;
    setHud(buildHudSnapshot(raceStateRef.current));
  }, [raceVersion, raceStateRef]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current || e.repeat) return;
      swimAudio.unlock();
      const code = e.code;
      const state = raceStateRef.current;

      if (code === 'ArrowLeft' || code === 'KeyA') {
        e.preventDefault();
        triggerStrokeInput(state, 'L');
        setActivePress('L');
        fireTapRipple('L');
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        e.preventDefault();
        triggerStrokeInput(state, 'R');
        setActivePress('R');
        fireTapRipple('R');
      } else if (code === 'Space' || code === 'Enter') {
        e.preventDefault();
        triggerActionButton(state);
        setActivePress('ACTION');
        fireTapRipple('ACTION');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (
        e.code === 'ArrowLeft' ||
        e.code === 'KeyA' ||
        e.code === 'ArrowRight' ||
        e.code === 'KeyD' ||
        e.code === 'Space' ||
        e.code === 'Enter'
      ) {
        setActivePress(null);
      }
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [raceStateRef]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    let hudTimer = 0;
    let animTime = 0;
    let cameraZoom = 1.02;
    let cameraPan = 0;
    let previousFrame = 0;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const renderArena = (state: RaceState) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const activeTheme = themeRef.current;
      const W = rect.width;
      const H = rect.height;
      const laneCount = state.config.laneCount;
      const { project, poolTopY, poolBottomY } = makeProjector(W, H, laneCount);

      ctx.save();
      ctx.scale(dpr, dpr);

      // Pack 1: Subtle dynamic broadcast camera zoom-in on SET + horizontal tracking pan!
      const playerCam = getPlayerSwimmer(state);
      const playerVisX = playerCam
        ? playerCam.direction === 1
          ? playerCam.lengthProgress
          : 1 - playerCam.lengthProgress
        : 0.5;
      const targetZoom =
        state.phase === 'set'
          ? 1.08
          : state.photoFinishActive
            ? 1.07
            : commFlagsRef.current.halliganKick && state.phase === 'racing'
              ? 1.06
              : 1.02;
      const targetPanX =
        state.phase === 'set'
          ? W * 0.032
          : (0.5 - playerVisX) * W * 0.028;
      // Ease cuts between the start, the final kick and the touch. Physics stays fixed-step.
      const blend = 1 - Math.exp(-9 * (animTime - previousFrame));
      previousFrame = animTime;
      cameraZoom += (targetZoom - cameraZoom) * blend;
      cameraPan += (targetPanX - cameraPan) * blend;
      const scale = motion.matches ? 1 : cameraZoom;
      ctx.translate(W / 2 + (motion.matches ? 0 : cameraPan), H / 2);
      ctx.scale(scale, scale);
      ctx.translate(-W / 2, -H / 2);

      if (!motion.matches && state.shake > 0.01) {
        // V6: Crisp brief micro screen-shake (2–4px, <140ms)
        const mag = Math.min(4.2, state.shake * 10.5);
        ctx.translate(
          Math.sin(animTime * 110) * mag,
          Math.cos(animTime * 98) * mag * 0.6
        );
      }

      // ===== 1. STADIUM BACKDROP & UPPER DECK SEATING =====
      const arenaGrad = ctx.createLinearGradient(0, 0, 0, H);
      arenaGrad.addColorStop(0, activeTheme.bgDark);
      arenaGrad.addColorStop(0.28, activeTheme.surface);
      arenaGrad.addColorStop(1, activeTheme.bgDark);
      ctx.fillStyle = arenaGrad;
      ctx.fillRect(0, 0, W, H);

      // Tiered stadium seating silhouettes behind the pool
      ctx.save();
      for (let tier = 0; tier < 4; tier++) {
        const ty = H * (0.04 + tier * 0.042);
        ctx.fillStyle = tier % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.28)';
        ctx.fillRect(0, ty, W, H * 0.038);
        // Subtle animated crowd speckles
        for (let c = 0; c < 34; c++) {
          const cx = ((c * W) / 33 + (tier % 2) * 9) % W;
          const bob = Math.sin(animTime * 3.5 + c * 1.7 + tier) * 1.1;
          ctx.fillStyle =
            c % 7 === 0
              ? `${activeTheme.accent}44`
              : c % 5 === 0
                ? `${activeTheme.primary}55`
                : 'rgba(255,255,255,0.14)';
          ctx.fillRect(cx, ty + 4 + bob, 4, 4);
        }
      }
      ctx.restore();

      // Overhead stadium spotlight cones
      const spotXs = [W * 0.22, W * 0.5, W * 0.78];
      for (const sx of spotXs) {
        const cone = ctx.createRadialGradient(sx, 0, 8, sx, H * 0.42, W * 0.28);
        cone.addColorStop(0, 'rgba(255,255,255,0.14)');
        cone.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cone;
        ctx.fillRect(0, 0, W, H * 0.75);
      }

      // ===== 2. IN-ARENA DIGITAL SCOREBOARD BANNER (Zero clock collision!) =====
      const boardW = Math.min(W * 0.88, 480);
      const boardH = Math.max(28, H * 0.11);
      const boardX = (W - boardW) / 2;
      const boardY = H * 0.03;
      ctx.fillStyle = 'rgba(4, 10, 18, 0.9)';
      ctx.strokeStyle = `${activeTheme.accent}AA`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(boardX, boardY, boardW, boardH, 8);
      ctx.fill();
      ctx.stroke();

      // Single clock source of truth (B28): canvas board shows lap/course context, top Omega HUD owns live clock
      const ctxFontSize = Math.max(9.5, Math.min(12.5, boardH * 0.4));
      ctx.font = `900 ${ctxFontSize}px ui-monospace, monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FDE047';
      const activeSw = getPlayerSwimmer(state);
      const lapNum = Math.min(state.config.visualLengths, (activeSw?.lengthIndex ?? 0) + 1);
      const boardRightText = `LAP ${lapNum}/${state.config.visualLengths} • ${state.config.poolCourse}`;
      ctx.fillText(boardRightText, boardX + boardW - 10, boardY + boardH * 0.5);

      // Cap left meet title width to strictly avoid colliding with the right-aligned lap badge!
      const titleFontSize = Math.max(8.5, Math.min(11, boardH * 0.34));
      ctx.font = `900 ${titleFontSize}px system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillStyle = activeTheme.accent;
      const maxTitleW = Math.max(60, boardW - 128);
      let titleText = state.config.title.toUpperCase();
      if (ctx.measureText(titleText).width > maxTitleW) {
        while (titleText.length > 4 && ctx.measureText(`${titleText}…`).width > maxTitleW) {
          titleText = titleText.slice(0, -1);
        }
        titleText = `${titleText.trim()}…`;
      }
      ctx.fillText(titleText, boardX + 10, boardY + boardH * 0.5);

      // ===== 3. 3D RECESSED POOL DECK APRON =====
      const flFar = project(0, 0);
      const frFar = project(0, 1);
      const flNear = project(laneCount, 0);
      const frNear = project(laneCount, 1);

      // Far deck ribbon behind lane 1
      ctx.fillStyle = activeTheme.primary;
      ctx.beginPath();
      ctx.moveTo(flFar.x - 16, flFar.y - 16);
      ctx.lineTo(frFar.x + 16, frFar.y - 16);
      ctx.lineTo(frFar.x + 8, frFar.y - 2);
      ctx.lineTo(flFar.x - 8, flFar.y - 2);
      ctx.closePath();
      ctx.fill();

      // Side concrete deck surround trapezoid
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(flFar.x - 22, flFar.y - 4);
      ctx.lineTo(frFar.x + 22, frFar.y - 4);
      ctx.lineTo(frNear.x + 28, frNear.y + 10);
      ctx.lineTo(flNear.x - 28, flNear.y + 10);
      ctx.closePath();
      ctx.fill();

      // ===== 4. LAYERED TRANSLUCENT COMPETITION WATER =====
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(flFar.x, flFar.y);
      ctx.lineTo(frFar.x, frFar.y);
      ctx.lineTo(frNear.x, frNear.y);
      ctx.lineTo(flNear.x, flNear.y);
      ctx.closePath();
      ctx.clip();

      const waterGrad = ctx.createLinearGradient(0, poolTopY, 0, poolBottomY);
      waterGrad.addColorStop(0, '#0369A1');
      waterGrad.addColorStop(0.35, '#0284C7');
      waterGrad.addColorStop(0.72, '#0EA5E9');
      waterGrad.addColorStop(1, '#0284C7');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, poolTopY - 2, W, poolBottomY - poolTopY + 8);

      // Highlight Thomas's lane subtly
      const pL0 = project(state.playerLaneIndex, 0);
      const pR0 = project(state.playerLaneIndex, 1);
      const pR1 = project(state.playerLaneIndex + 1, 1);
      const pL1 = project(state.playerLaneIndex + 1, 0);
      ctx.fillStyle = `${activeTheme.accent}24`;
      ctx.beginPath();
      ctx.moveTo(pL0.x, pL0.y);
      ctx.lineTo(pR0.x, pR0.y);
      ctx.lineTo(pR1.x, pR1.y);
      ctx.lineTo(pL1.x, pL1.y);
      ctx.closePath();
      ctx.fill();

      // Distorted underwater floor T-lines per lane
      for (let i = 0; i < laneCount; i++) {
        const lMid = i + 0.5;
        const a = project(lMid, 0.05);
        const b = project(lMid, 0.95);
        ctx.strokeStyle = 'rgba(4, 24, 48, 0.42)';
        ctx.lineWidth = Math.max(2.5, a.scale * 5.2);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // T-crossbars
        const lt1 = project(i + 0.25, 0.05);
        const lt2 = project(i + 0.75, 0.05);
        const rt1 = project(i + 0.25, 0.95);
        const rt2 = project(i + 0.75, 0.95);
        ctx.beginPath();
        ctx.moveTo(lt1.x, lt1.y);
        ctx.lineTo(lt2.x, lt2.y);
        ctx.moveTo(rt1.x, rt1.y);
        ctx.lineTo(rt2.x, rt2.y);
        ctx.stroke();
      }

      // V6: Dual-layer animated caustic shimmer ribbons & drifting light dapples across the water
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.2)';
      ctx.lineWidth = 2.1;
      for (let k = -2; k < 14; k++) {
        const xOff = ((k * 0.095 + animTime * 0.028) % 1.2) - 0.1;
        const topP = project(0, xOff);
        const midP = project(laneCount * 0.5, xOff + Math.sin(animTime * 2 + k) * 0.025);
        const botP = project(laneCount, xOff - 0.015);
        ctx.beginPath();
        ctx.moveTo(topP.x, topP.y);
        ctx.quadraticCurveTo(midP.x, midP.y, botP.x, botP.y);
        ctx.stroke();
      }
      // Second counter-drifting soft caustic wave layer
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.13)';
      ctx.lineWidth = 1.4;
      for (let k = 0; k < 11; k++) {
        const xOff = ((k * 0.115 - animTime * 0.019 + 2) % 1.2) - 0.1;
        const topP = project(0, xOff + 0.02);
        const midP = project(laneCount * 0.5, xOff - Math.cos(animTime * 1.7 + k) * 0.02);
        const botP = project(laneCount, xOff + 0.015);
        ctx.beginPath();
        ctx.moveTo(topP.x, topP.y);
        ctx.quadraticCurveTo(midP.x, midP.y, botP.x, botP.y);
        ctx.stroke();
      }
      // Golden stadium spotlight reflections on the water during Brisbane 2032 Olympic Finals!
      const isOlympicPool = Boolean(
        state.config.isOlympicArena || state.config.title.includes('Brisbane 2032')
      );
      if (isOlympicPool) {
        ctx.save();
        for (const sx of [0.22, 0.5, 0.78]) {
          const spot = project(laneCount * 0.45, sx + Math.sin(animTime * 0.9 + sx * 8) * 0.02);
          const shimmerR = 68 * spot.scale;
          const g = ctx.createRadialGradient(spot.x, spot.y, 4, spot.x, spot.y, shimmerR);
          g.addColorStop(0, 'rgba(253, 224, 71, 0.24)');
          g.addColorStop(0.55, 'rgba(250, 204, 21, 0.09)');
          g.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(spot.x, spot.y, shimmerR * 1.3, shimmerR * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 15m Underwater breakout guide lines (LCM 50m = 0.30/0.70, SCY 25yd = 0.25/0.75 — B34)
      const markerFrac = state.config.poolCourse === 'LCM' ? 0.3 : 0.25;
      for (const xMark of [markerFrac, 1 - markerFrac]) {
        const topM = project(0, xMark);
        const botM = project(laneCount, xMark);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = `${activeTheme.accent}66`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(topM.x, topM.y);
        ctx.lineTo(botM.x, botM.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '800 9px ui-monospace, monospace';
        ctx.fillStyle = `${activeTheme.accent}DD`;
        ctx.textAlign = 'center';
        ctx.fillText('15m', topM.x, topM.y + 10);
      }

      // V7: NBC Broadcast Virtual Record/Pace Line gliding across the water in real time!
      const recLine = state.config.recordLine;
      if (recLine && (state.phase === 'racing' || state.phase === 'finished')) {
        const recTotalProg =
          (state.officialClockSec / Math.max(1, recLine.targetTimeSec)) * state.config.visualLengths;
        if (recTotalProg <= state.config.visualLengths + 0.08) {
          const recLenIdx = Math.min(
            state.config.visualLengths - 1,
            Math.floor(Math.max(0, recTotalProg))
          );
          const recLenProg = Math.min(1, Math.max(0, recTotalProg - recLenIdx));
          const recDir = recLenIdx % 2 === 0 ? 1 : -1;
          const recVisX = recDir === 1 ? recLenProg : 1 - recLenProg;
          const recX = 0.03 + recVisX * 0.94;
          const topR = project(0, recX);
          const botR = project(laneCount, recX);
          const activePl = getPlayerSwimmer(state);
          const isAhead = Boolean(activePl && activePl.progress > recTotalProg + 0.01);
          const lineColor = isAhead ? '#34D399' : '#FACC15';

          ctx.save();
          ctx.shadowColor = lineColor;
          ctx.shadowBlur = isAhead ? 10 : 6;
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = isAhead ? 3.2 : 2.6;
          ctx.beginPath();
          ctx.moveTo(topR.x, topR.y);
          ctx.lineTo(botR.x, botR.y);
          ctx.stroke();
          ctx.shadowBlur = 0;

          // Tiny crisp floating tag on the top lane rope
          const tagLabel = isAhead ? `${recLine.label} ▲` : recLine.label;
          ctx.font = '900 9px ui-monospace, monospace';
          const tw = ctx.measureText(tagLabel).width + 10;
          ctx.fillStyle = lineColor;
          ctx.beginPath();
          ctx.roundRect(topR.x - tw / 2, topR.y + 3, tw, 14, 4);
          ctx.fill();
          ctx.fillStyle = '#051610';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tagLabel, topR.x, topR.y + 10);
          ctx.restore();
        }
      }

      // Recessed inner far wall shadow
      ctx.fillStyle = 'rgba(4, 18, 36, 0.42)';
      ctx.fillRect(flFar.x, flFar.y, frFar.x - flFar.x, 6);

      ctx.restore();

      // ===== 5. V8 ANIMATED 3D STARTING BLOCKS, TRACK WEDGES & BACKSTROKE LEDGES =====
      for (let i = 0; i < laneCount; i++) {
        const isPlayerLane = i === state.playerLaneIndex;
        const lMid = i + 0.5;
        const wallL = project(lMid, 0);
        const wallR = project(lMid, 1);

        const bw = 16 * wallL.scale;
        const bh = 13 * wallL.scale;
        const bx = wallL.x - bw - 4;
        const by = wallL.y - bh * 0.78;

        // Cast shadow & angled concrete/steel pedestal
        ctx.fillStyle = 'rgba(2, 6, 12, 0.55)';
        ctx.fillRect(bx + 2, wallL.y - bh * 0.12, bw + 3, bh * 0.85);
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.moveTo(bx + 3, by + bh * 0.58);
        ctx.lineTo(wallL.x - 1, by + bh * 0.58);
        ctx.lineTo(wallL.x - 1, wallL.y + bh * 0.52);
        ctx.lineTo(bx + 5, wallL.y + bh * 0.45);
        ctx.closePath();
        ctx.fill();

        // Top tilted competition block deck
        ctx.fillStyle = isPlayerLane ? activeTheme.accent : '#E2E8F0';
        ctx.beginPath();
        ctx.moveTo(bx - 1, by + 2);
        ctx.lineTo(wallL.x, by - 1);
        ctx.lineTo(wallL.x + 1, by + bh * 0.62);
        ctx.lineTo(bx, by + bh * 0.7);
        ctx.closePath();
        ctx.fill();

        // Angled track-start rear kick wedge (red/dark grip strip)
        ctx.fillStyle = isPlayerLane ? '#0F172A' : '#334155';
        ctx.beginPath();
        ctx.moveTo(bx - 1, by + 2);
        ctx.lineTo(bx + bw * 0.34, by + 1);
        ctx.lineTo(bx + bw * 0.24, by + bh * 0.68);
        ctx.lineTo(bx, by + bh * 0.7);
        ctx.closePath();
        ctx.fill();

        // Lane number on front plate
        ctx.fillStyle = isPlayerLane ? activeTheme.accentText : '#0F172A';
        ctx.font = `900 ${Math.max(8, Math.round(9.5 * wallL.scale))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${i + 1}`, bx + bw * 0.64, by + bh * 0.34);

        // Backstroke starting handgrips & submerged wedge ledge on backstroke races!
        if (state.isBackstrokeStart) {
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = Math.max(1.5, 2.2 * wallL.scale);
          ctx.beginPath();
          ctx.moveTo(wallL.x - 1, wallL.y - bh * 0.34);
          ctx.lineTo(wallL.x + 4 * wallL.scale, wallL.y - bh * 0.34);
          ctx.moveTo(wallL.x - 1, wallL.y + bh * 0.28);
          ctx.lineTo(wallL.x + 4 * wallL.scale, wallL.y + bh * 0.28);
          ctx.stroke();
          // Submerged red backstroke ledge strap
          ctx.fillStyle = 'rgba(239, 68, 68, 0.75)';
          ctx.fillRect(wallL.x + 2 * wallL.scale, wallL.y - bh * 0.38, 2.2 * wallL.scale, bh * 0.72);
        }

        // Glowing Omega Touchpads on BOTH walls
        const padH = 14 * wallL.scale;
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(wallL.x - 1, wallL.y - padH / 2, 4 * wallL.scale, padH);
        ctx.fillRect(wallR.x - 3 * wallR.scale, wallR.y - padH / 2, 4 * wallR.scale, padH);
      }

      // ===== 6. LANE LINES, PARTICLES, SWIMMERS (Painter's Order Back -> Front!) =====
      const liveRank = getLivePlayerRank(state);
      const rankLabel = formatOrdinal(liveRank);
      const ropeColors = ['#FFFFFF', activeTheme.flagPrimary, activeTheme.flagSecondary, '#FFFFFF'];

      for (let i = 0; i < laneCount; i++) {
        // Draw particles belonging to this lane
        for (const p of state.particles) {
          if (Math.floor(p.y + 0.5) !== i) continue;
          const pt = project(p.y + 0.5, p.x);
          const alpha = Math.max(0, 1 - p.life / p.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha * 0.85;
          ctx.fillStyle = p.kind === 'gold' ? activeTheme.accent : p.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, p.size * pt.scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Draw swimmer in lane `i` strictly by physical laneIndex (B01!)
        const swimmer = state.swimmers.find((sw) => sw.laneIndex === i);
        if (swimmer) {
          const visualX =
            swimmer.direction === 1 ? swimmer.lengthProgress : 1 - swimmer.lengthProgress;
          const onStartWall =
            swimmer.lengthIndex === 0 && swimmer.reactionTimeSec === null;
          let clampedX = 0.03 + visualX * 0.94;
          let zElev = 0;

          if (!state.isBackstrokeStart) {
            if (onStartWall) {
              // Crouched track-start stance on top of raised 3D block (leans forward during SET!)
              clampedX = state.phase === 'set' ? -0.004 : -0.016;
              zElev = state.phase === 'set' ? 0.52 : 0.48;
            } else if (swimmer.lengthIndex === 0 && swimmer.diveProgress < 1) {
              // Explosive parabolic dive arc through the air into splash plume!
              const t = swimmer.diveProgress;
              zElev = Math.sin(t * Math.PI) * 0.58 * (1 - t * 0.35);
            }
          } else if (onStartWall) {
            // Backstroke: tucked in the water gripping the bars, arched upward on SET!
            clampedX = state.phase === 'set' ? 0.014 : 0.022;
            zElev = state.phase === 'set' ? 0.14 : 0.05;
          } else if (swimmer.lengthIndex === 0 && swimmer.diveProgress < 1) {
            // Arched backward push-off arc into clean entry splash!
            const t = swimmer.diveProgress;
            zElev = Math.sin(t * Math.PI) * 0.34;
          }

          const pt = project(i + 0.5, clampedX, zElev);
          const stroke = getStrokeForLength(
            state.config.strokeProfile,
            swimmer.lengthIndex,
            state.config.visualLengths
          );
          drawBroadcastSwimmer(
            ctx,
            swimmer,
            pt,
            stroke,
            animTime,
            activeTheme.accent,
            swimmer.isPlayer ? rankLabel : swimmer.isGhost ? 'GHOST' : null,
            Boolean(state.config.hasMirroredGoggles),
            state.config.suitVisualTier ?? 'standard'
          );
        }

        // Draw floating buoy lane rope in front of lane `i`
        if (i < laneCount - 1) {
          const ropeLane = i + 1;
          const discs = 38;
          for (let d = 0; d < discs; d++) {
            const xNorm = d / discs;
            const p1 = project(ropeLane, xNorm);
            const p2 = project(ropeLane, (d + 0.82) / discs);
            const in5m = xNorm < 0.1 || xNorm > 0.9;
            ctx.strokeStyle = in5m ? '#EF4444' : ropeColors[d % ropeColors.length];
            ctx.lineWidth = Math.max(2.2, p1.scale * 4.1);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // ===== 7. OVERHEAD 3D BACKSTROKE FLAGS (5m from both walls) =====
      for (const fxNorm of [0.1, 0.9]) {
        const farBase = project(0, fxNorm, 0);
        const farTop = project(0, fxNorm, 0.88);
        const nearBase = project(laneCount, fxNorm, 0);
        const nearTop = project(laneCount, fxNorm, 0.88);

        // Vertical stanchion poles
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(farBase.x, farBase.y);
        ctx.lineTo(farTop.x, farTop.y);
        ctx.moveTo(nearBase.x, nearBase.y);
        ctx.lineTo(nearTop.x, nearTop.y);
        ctx.stroke();

        // Flag wire
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(farTop.x, farTop.y);
        ctx.lineTo(nearTop.x, nearTop.y);
        ctx.stroke();

        // Pennants hanging down in perspective
        const pennants = 12;
        for (let p = 0; p < pennants; p++) {
          const t0 = p / pennants;
          const t1 = (p + 0.88) / pennants;
          const pt0 = project(t0 * laneCount, fxNorm, 0.88);
          const pt1 = project(t1 * laneCount, fxNorm, 0.88);
          const tip = project(((t0 + t1) * 0.5) * laneCount, fxNorm, 0.62);
          ctx.fillStyle = p % 2 === 0 ? activeTheme.flagPrimary : activeTheme.flagSecondary;
          ctx.beginPath();
          ctx.moveTo(pt0.x, pt0.y);
          ctx.lineTo(pt1.x, pt1.y);
          ctx.lineTo(tip.x, tip.y);
          ctx.closePath();
          ctx.fill();
        }
      }

      // ===== 8. CONTRACTING WALL FLIP-TURN TIMING RING =====
      const player = getPlayerSwimmer(state);
      if (state.turnWindowOpen && player && !player.finished) {
        const wallPt = project(
          player.laneIndex + 0.5,
          player.direction === 1 ? 0.965 : 0.035,
          0.18
        );
        const inGold = state.turnInGoldWindow;
        const outerR = Math.max(12, 48 - state.turnRingProgress * 32) * wallPt.scale;
        const GOLD_COLOR = '#FACC15'; // Unified championship gold across all school themes (B10)
        // Shift target circle slightly inside the wall so ring never blends into lane labels (W03)
        const targetX = wallPt.x + (player.direction === 1 ? -10 : 10) * wallPt.scale;

        ctx.save();
        ctx.strokeStyle = inGold ? GOLD_COLOR : 'rgba(255,255,255,0.9)';
        ctx.lineWidth = inGold ? 3.5 : 2;
        ctx.beginPath();
        ctx.arc(targetX, wallPt.y, 16 * wallPt.scale, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = inGold ? GOLD_COLOR : '#38BDF8';
        ctx.lineWidth = inGold ? 4.5 : 3;
        ctx.beginPath();
        ctx.arc(targetX, wallPt.y, outerR, 0, Math.PI * 2);
        ctx.stroke();

        if (inGold) {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.30)';
          ctx.beginPath();
          ctx.arc(targetX, wallPt.y, 24 * wallPt.scale, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = '900 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = inGold ? GOLD_COLOR : '#BAE6FD';
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 3;
        const isTouchTurn =
          state.currentStroke === 'butterfly' || state.currentStroke === 'breaststroke';
        const ringLabel = inGold
          ? isTouchTurn
            ? 'TOUCH!'
            : 'TURN NOW!'
          : state.config.strokeProfile === 'im' && player.lengthIndex < state.config.visualLengths - 1
            ? `NEXT: ${player.lengthIndex === 0 ? 'BACK' : player.lengthIndex === 1 ? 'BREAST' : 'FREE'}`
            : 'READY';
        ctx.strokeText(ringLabel, targetX, wallPt.y - 24 * wallPt.scale);
        ctx.fillText(ringLabel, targetX, wallPt.y - 24 * wallPt.scale);
        ctx.restore();
      }

      // ===== 9. FLOATING FEEDBACK POPUPS =====
      for (const pop of state.popups) {
        const pt = project(pop.laneIndex + 0.5, pop.x, 0.35 + pop.age * 0.45);
        const alpha = Math.max(0, 1 - pop.age / pop.maxAge);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '900 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(4, 10, 16, 0.92)';
        ctx.lineWidth = 4;
        ctx.strokeText(pop.text, pt.x, pt.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pt.x, pt.y);
        if (pop.subtext) {
          ctx.font = '800 9.5px ui-monospace, monospace';
          ctx.strokeText(pop.subtext, pt.x, pt.y + 13);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(pop.subtext, pt.x, pt.y + 13);
        }
        ctx.restore();
      }

      // ===== 10. PHASE OVERLAYS (SET / GO / IM STROKE SWITCH) =====
      if (state.phase === 'set') {
        ctx.save();
        ctx.fillStyle = 'rgba(4, 10, 18, 0.56)';
        ctx.fillRect(0, 0, W, H);
        ctx.font = '900 26px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = activeTheme.accent;
        ctx.fillText('TAKE YOUR MARK...', W / 2, H * 0.52);
        ctx.font = '700 12px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.fillText('WAIT FOR THE BEEP!', W / 2, H * 0.62);
        ctx.restore();
      } else if (state.goBannerTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, state.goBannerTimer * 2);
        ctx.font = '900 54px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = activeTheme.primaryDark;
        ctx.lineWidth = 8;
        ctx.strokeText('GO!', W / 2, H * 0.55);
        ctx.fillStyle = activeTheme.accent;
        ctx.fillText('GO!', W / 2, H * 0.55);
        ctx.restore();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const state = raceStateRef.current;
      if (!pausedRef.current) {
        animTime += dt;
        accumulator += dt;
        while (accumulator >= FIXED_DT) {
          stepRace(state, FIXED_DT);
          accumulator -= FIXED_DT;
        }
        drainSoundQueue(
          state.soundQueue,
          Boolean(state.config.isOlympicArena || state.config.title.includes('Brisbane 2032'))
        );
        const activePlayer = getPlayerSwimmer(state);
        // V9: Chase the Red Split flash (takes priority over commentary pill)
        if (state.lastSplitFlash && state.lastSplitFlash.id !== lastSplitIdRef.current) {
          lastSplitIdRef.current = state.lastSplitFlash.id;
          setSplitFlash(state.lastSplitFlash);
          setCommentary(null);
        }
        // V7 + V9: Dynamic Live Broadcast Commentary & Halligan Kick
        if (state.phase === 'racing' && activePlayer) {
          const cf = commFlagsRef.current;
          if (
            !cf.halliganKick &&
            activePlayer.progress >= state.config.visualLengths - 0.5 &&
            activePlayer.stamina >= 22 &&
            state.swimmers.some(
              (s) => !s.isPlayer && !s.isGhost && !s.finished && Math.abs(s.progress - activePlayer.progress) <= 0.18
            )
          ) {
            cf.halliganKick = true;
            swimAudio.boostCrowdRoar();
            commCooldownRef.current = -10;
            postCommentary('BRING IT HOME, THOMAS!', animTime);
          } else if (!cf.dive && activePlayer.reactionTimeSec !== null && activePlayer.reactionTimeSec <= 0.22 && activePlayer.underwater) {
            cf.dive = true;
            postCommentary('Rocket underwater off the wall!', animTime);
          } else if (state.tracker.turnsGold > cf.lastGoldCount) {
            cf.lastGoldCount = state.tracker.turnsGold;
            postCommentary('TEXTBOOK TURN! Stole half a body length!', animTime);
          } else if (state.photoFinishActive && !cf.photo) {
            cf.photo = true;
            postCommentary('TOUCH FOR THE WALL — PHOTO FINISH!', animTime);
          } else if (
            !cf.surged &&
            activePlayer.lengthIndex >= state.config.visualLengths - 1 &&
            getLivePlayerRank(state) === 1 &&
            state.currentTapRate >= 4.2
          ) {
            cf.surged = true;
            postCommentary('HALLIGAN LEADS • HOLD IT TO THE WALL!', animTime);
          }
        }
        // V6: Subtle pitch-rising cadence chime when holding optimal final-50 sprint!
        if (
          state.phase === 'racing' &&
          activePlayer &&
          activePlayer.lengthIndex >= state.config.visualLengths - 1 &&
          !activePlayer.underwater &&
          !activePlayer.finished &&
          state.currentTapRate >= 4.6
        ) {
          cadenceChimeTimerRef.current += dt;
          if (cadenceChimeTimerRef.current >= 0.48) {
            cadenceChimeTimerRef.current = 0;
            swimAudio.playCadenceChime(cadenceChimeStepRef.current);
            cadenceChimeStepRef.current += 1;
          }
        } else {
          cadenceChimeTimerRef.current = 0.28;
          if (state.currentTapRate < 4.0) cadenceChimeStepRef.current = 0;
        }
      }

      renderArena(state);

      hudTimer += dt;
      if (hudTimer >= 0.04) {
        hudTimer = 0;
        setHud(buildHudSnapshot(state));
      }

      if (state.phase === 'finished' && !finishNotifiedRef.current) {
        finishNotifiedRef.current = true;
        setHud(buildHudSnapshot(state));
        onFinish(state);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      swimAudio.stopCrowdRoar();
      swimAudio.setTakeYourMarkSilence(false);
    };
  }, [raceStateRef, onFinish]);

  const handleStrokePointer = (side: 'L' | 'R') => (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    swimAudio.unlock();
    triggerStrokeInput(raceStateRef.current, side);
    setActivePress(side);
    fireTapRipple(side);
  };

  const handleActionPointer = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    swimAudio.unlock();
    triggerActionButton(raceStateRef.current);
    setActivePress('ACTION');
    fireTapRipple('ACTION');
  };

  const releasePress = () => setActivePress(null);

  const strokeProf = STROKE_PROFILES[hud.currentStroke];
  const isStartAction =
    hud.phase === 'ready' ||
    hud.phase === 'set' ||
    (hud.phase === 'racing' && hud.reactionTimeSec === null);
  const actionLabel =
    hud.phase === 'ready'
      ? hud.isBackstrokeStart
        ? 'GRIPS'
        : 'START'
      : hud.phase === 'set'
        ? 'HOLD...'
        : hud.reactionTimeSec === null
          ? hud.isBackstrokeStart
            ? 'PUSH!'
            : 'DIVE!'
          : hud.turnInGoldWindow
            ? hud.currentStroke === 'butterfly' || hud.currentStroke === 'breaststroke'
              ? 'TOUCH!'
              : 'TURN NOW!'
            : hud.turnWindowOpen
              ? 'READY'
              : hud.underwater
                ? '15m'
                : 'TURN';

  const actionHot =
    hud.phase === 'ready' ||
    (hud.phase === 'racing' && (hud.reactionTimeSec === null || hud.turnInGoldWindow));
  const actionReady = hud.phase === 'racing' && hud.turnWindowOpen && !hud.turnInGoldWindow;

  const beforeHorn = hud.phase === 'ready' || hud.phase === 'set';
  const rivalDeltaText = !hud.rivalGap || beforeHorn
    ? null
    : Math.abs(hud.rivalGap.gapSec) < 0.005
      ? `${hud.rivalGap.name} EVEN`
      : `${hud.rivalGap.name} ${hud.rivalGap.gapSec > 0 ? '+' : ''}${hud.rivalGap.gapSec.toFixed(2)}s`;

  const [commFlagsRefObj] = useState(() => ({ perfWallsCelebrated: false }));
  const readyQuote = getReadyRoomQuote({
    meetTitle: hud.meetTitle,
    mainRivalName: raceStateRef.current.swimmers.find((s) => s.isMainRival)?.name ?? null,
    playerTeam: raceStateRef.current.config.playerTeam,
  });

  // V8 Director's Cut Idea 2: Golden momentum chime on hitting 3/3 Perfect Walls!
  useEffect(() => {
    if (
      hud.phase === 'racing' &&
      hud.totalTurns >= 3 &&
      hud.turnsGold === hud.totalTurns &&
      !commFlagsRefObj.perfWallsCelebrated
    ) {
      commFlagsRefObj.perfWallsCelebrated = true;
      swimAudio.playGoldTurn();
      postCommentary('PERFECT WALLS! 3/3 GOLD TURNS!', hud.realElapsedSec + 50);
    }
    if (hud.phase === 'ready') {
      commFlagsRefObj.perfWallsCelebrated = false;
    }
  }, [hud.phase, hud.turnsGold, hud.totalTurns, hud.realElapsedSec, commFlagsRefObj]);

  const showOpeningHint = hud.phase === 'racing' && hud.realElapsedSec < 2.6;
  const tapLabelL = strokeProf.isBreastGlide ? 'PULL' : 'LEFT';
  const tapLabelR = strokeProf.isBreastGlide ? 'KICK' : 'RIGHT';

  return (
    <div className="flex flex-col w-full h-full gap-2">
      {/* Compact Omega Scoreboard Strip */}
      <div
        className="rounded-xl border px-3 py-2 shadow-lg"
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: strokeProf.color }}
              />
              <span
                className="text-[11px] font-black uppercase tracking-wider whitespace-nowrap truncate"
                style={{ color: theme.accent }}
              >
                {hud.compactEventLabel}
              </span>
            </div>
            <div className="flex items-center flex-nowrap overflow-hidden whitespace-nowrap gap-1.5 mt-0.5 h-[18px] text-[11px] text-white/80 font-semibold">
              <span className="omega-digits">
                {hud.distanceDone}/{hud.totalDistance}
              </span>
              <span className="opacity-40">•</span>
              <span
                className="px-1.5 rounded text-[10px] font-black tracking-wide"
                style={{
                  backgroundColor: `${strokeProf.color}26`,
                  color: strokeProf.color,
                }}
              >
                {strokeProf.shortLabel}
              </span>
              {hud.combo >= 6 && (
                <span className="text-[10px] font-black" style={{ color: theme.accent }}>
                  x{hud.combo}
                </span>
              )}
              {hud.isTaperPeaked && (
                <span className="px-1.5 rounded text-[9px] font-black bg-emerald-500/25 text-emerald-300 border border-emerald-400/40">
                  PEAKED
                </span>
              )}
              {hud.heavyLegsActive && (
                <span className="px-1.5 rounded text-[9px] font-black bg-red-500/30 text-red-200 border border-red-400/60 animate-pulse">
                  HEAVY LEGS
                </span>
              )}
            </div>
          </div>

          <div className="text-center shrink-0">
            <div
              className="omega-digits text-2xl sm:text-3xl font-black tracking-tight leading-none"
              style={{ color: theme.accent }}
            >
              {formatSwimTime(hud.officialClockSec)}
            </div>
            <div className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/60 mt-0.5">
              {hud.lastSplitText ?? 'OMEGA CLOCK'}
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="flex items-center justify-end gap-1.5">
              {/* V8 Director's Cut Idea 2: Live Gold Wall-Streak Diamond Pips */}
              {hud.totalTurns > 0 && hud.phase === 'racing' && (
                <div
                  className="flex items-center gap-0.5 mr-0.5"
                  title={`Gold Turns: ${hud.turnsGold}/${hud.totalTurns}`}
                >
                  {Array.from({ length: hud.totalTurns }).map((_, i) => (
                    <span
                      key={i}
                      className={`inline-block w-2 h-2 rotate-45 border transition-all duration-200 ${
                        i < hud.turnsGold
                          ? 'bg-[#FACC15] border-white shadow-[0_0_6px_rgba(250,204,21,0.9)] scale-110'
                          : 'bg-white/10 border-white/30'
                      }`}
                    />
                  ))}
                </div>
              )}
              <div className="omega-digits text-lg sm:text-xl font-black leading-none text-white">
                {beforeHorn ? (
                  <span className="text-sm">LANE {hud.playerLaneNumber}</span>
                ) : (
                  <>
                    {formatOrdinal(hud.rank)}
                    <span className="text-[10px] text-white/55 font-bold">/{hud.laneCount}</span>
                  </>
                )}
              </div>
            </div>
            {rivalDeltaText && (
              <div
                className={`omega-digits text-[10px] font-bold mt-0.5 ${
                  (hud.rivalGap?.gapSec ?? 0) <= 0 ? 'text-emerald-300' : 'text-red-300'
                }`}
              >
                {rivalDeltaText}
              </div>
            )}
          </div>
        </div>

        {/* Stamina Bar + White Moving "Ideal Stamina Pace" Tick Mark */}
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[9px] font-black uppercase tracking-wider text-white/65 w-10">
            STM
          </span>
          <div className="relative flex-1 h-2.5 rounded-full bg-black/45 overflow-hidden border border-white/15">
            <div
              className="h-full rounded-full transition-[width] duration-75"
              style={{
                width: `${Math.max(2, hud.stamina)}%`,
                background:
                  hud.heavyLegsActive || hud.stamina < 20
                    ? 'linear-gradient(90deg, #991B1B, #F87171)'
                    : hud.stamina > 50
                      ? `linear-gradient(90deg, ${theme.primary}, ${theme.accent})`
                      : 'linear-gradient(90deg, #D97706, #FACC15)',
              }}
            />
            {/* Moving ideal pace target tick scaled from actual startingStamina -> 12% (B22) */}
            <div
              className="absolute top-0 bottom-0 w-1 -ml-0.5 bg-white shadow-[0_0_6px_rgba(255,255,255,0.95)] pointer-events-none"
              style={{
                left: `${Math.max(
                  12,
                  Math.min(
                    hud.startingStamina,
                    hud.startingStamina - hud.progressFraction * Math.max(0, hud.startingStamina - 12)
                  )
                )}%`,
              }}
              title="Ideal Stamina Pace"
            />
          </div>
          <span className="omega-digits text-[10px] font-bold text-white/85 w-7 text-right">
            {Math.round(hud.stamina)}
          </span>
        </div>
      </div>

      {/* 2.5D / 3D Broadcast-Perspective Pool Canvas */}
      <div
        className="relative flex-1 min-h-[270px] sm:min-h-[340px] rounded-xl overflow-hidden border shadow-2xl"
        style={{ borderColor: theme.border, backgroundColor: theme.bgDark }}
      >
        <canvas
          ref={canvasRef}
          className="block w-full h-full"
          aria-label="3D broadcast-perspective swimming pool race"
        />

        {/* V6: Underwater Cyan-Blue Vignette + Sleek Aqua Speed-Line Streaking while submerged! */}
        {hud.phase === 'racing' && hud.underwater && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-200 overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(14,165,233,0.03) 34%, rgba(2,132,199,0.38) 100%)',
              boxShadow: 'inset 0 0 42px rgba(56,189,248,0.52)',
            }}
          >
            {[16, 29, 71, 84].map((topPct, idx) => (
              <div
                key={topPct}
                className="absolute h-[2px] rounded-full bg-gradient-to-r from-transparent via-sky-200/65 to-transparent"
                style={{
                  top: `${topPct}%`,
                  left: idx % 2 === 0 ? '4%' : '56%',
                  width: idx % 2 === 0 ? '36%' : '38%',
                }}
              />
            ))}
          </div>
        )}

        {/* Pack 1: Slow-Motion Photo-Finish Banner */}
        {hud.photoFinishActive && (
          <div className="absolute top-2.5 right-2.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 border-2 border-white text-xs font-black uppercase tracking-widest shadow-2xl animate-pulse pointer-events-none">
            📸 PHOTO FINISH!
          </div>
        )}

        {/* Anticipatory 4-Pill 200 IM Stroke Progression Strip (W05) */}
        {hud.isIM && hud.phase === 'racing' && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 rounded-full bg-black/82 border border-white/20 shadow-xl pointer-events-none whitespace-nowrap">
            {(
              [
                ['butterfly', 'FLY'],
                ['backstroke', 'BACK'],
                ['breaststroke', 'BREAST'],
                ['freestyle', 'FREE'],
              ] as const
            ).map(([id, label], idx) => {
              const active = hud.currentStroke === id;
              const done = idx < hud.currentLength - 1;
              return (
                <span key={id} className="flex items-center gap-1">
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wide ${
                      active
                        ? 'text-slate-950 shadow-sm'
                        : done
                          ? 'bg-white/15 text-white/55'
                          : 'text-white/60'
                    }`}
                    style={active ? { backgroundColor: strokeProf.color } : undefined}
                  >
                    {label}
                  </span>
                  {idx < 3 && <span className="text-[8px] text-white/35">→</span>}
                </span>
              );
            })}
          </div>
        )}

        {/* On-Swimmer Gold Turn Celebration Badge during underwater breakout (W03) */}
        {hud.phase === 'racing' && hud.underwater && hud.currentLength > 1 && hud.turnsGold > 0 && (
          <div className="absolute top-11 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 border border-white text-[10px] font-black uppercase tracking-wider shadow-lg pointer-events-none whitespace-nowrap">
            🥇 GOLD {hud.turnsGold}/{hud.totalTurns}!
          </div>
        )}

        {/* Dramatic Mid-Pool IM Stroke Switch Banner */}
        {hud.strokeSwitchBanner && (
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-5 py-2 rounded-2xl bg-black/88 border-2 text-sm sm:text-base font-black tracking-[0.16em] text-white shadow-2xl pointer-events-none whitespace-nowrap"
            style={{
              borderColor: strokeProf.color,
              color: strokeProf.color,
              boxShadow: `0 0 30px ${strokeProf.color}88`,
            }}
          >
            {hud.strokeSwitchBanner}
          </div>
        )}

        {/* V9: Chase the Red Split Live Touchpad Delta Pill (takes priority over commentary) */}
        {splitFlash && hud.phase === 'racing' && (
          <div
            key={`sp-${splitFlash.id}`}
            className={`animate-stat-pop pointer-events-none absolute bottom-10 left-1/2 z-20 max-w-[calc(100%-24px)] px-3 py-1 rounded-full border text-[10px] sm:text-[11px] font-black uppercase tracking-wider omega-digits shadow-2xl whitespace-nowrap truncate ${
              splitFlash.deltaSec <= 0
                ? 'bg-emerald-950/92 border-emerald-400 text-emerald-200'
                : 'bg-rose-950/92 border-rose-400 text-rose-200'
            }`}
          >
            ⏱ {splitFlash.distanceLabel}: {splitFlash.splitSec.toFixed(2)} ({splitFlash.deltaSec <= 0 ? '' : '+'}{splitFlash.deltaSec.toFixed(2)})
          </div>
        )}

        {/* V7: Dynamic Live Broadcast Commentary Callout Pill (auto-fades ~1.8s, never covers swimmers) */}
        {!splitFlash && commentary && hud.phase === 'racing' && (
          <div
            key={commentary.id}
            className="animate-stat-pop pointer-events-none absolute bottom-10 left-1/2 z-20 max-w-[calc(100%-24px)] px-3 py-1 rounded-full bg-black/86 border border-amber-300/80 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-200 shadow-2xl whitespace-nowrap truncate"
          >
            🎙 {commentary.text}
          </div>
        )}

        {/* V7: Ahead-of-Pace tiny emerald pill when ahead of the virtual record line */}
        {hud.phase === 'racing' && hud.aheadOfPace && hud.recordLineLabel && !hud.isIM && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/75 text-[9px] font-black uppercase tracking-wider text-emerald-200 pointer-events-none whitespace-nowrap">
            AHEAD OF {hud.recordLineLabel}!
          </div>
        )}

        {/* Zero-friction 1-line start hint (first 2.5 seconds of race) */}
        {showOpeningHint && (
          <div
            className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/82 border text-[10px] sm:text-xs font-black tracking-wide whitespace-nowrap pointer-events-none"
            style={{ borderColor: theme.accent, color: theme.accent }}
          >
            {hud.totalDistance === 50
              ? 'ALL-OUT 50 SPRINT! HAMMER L/R NONSTOP!'
              : 'Alternate L/R • Cruise at 3–4 taps/s'}
          </div>
        )}

        {hud.phase === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center-safe overflow-y-auto bg-black/60 backdrop-blur-[1px] p-2 sm:p-3 text-center [&>*]:shrink-0">
            <div
              className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] mb-0.5"
              style={{ color: theme.accent }}
            >
              Lane {hud.playerLaneNumber} • {hud.meetVenue}
            </div>
            <div className="text-lg sm:text-2xl font-black text-white leading-tight">
              {hud.meetTitle}
            </div>
            <div className="mt-1.5 rounded-xl border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold leading-snug">
              <span className="sm:hidden">Tap center on the horn · Alternate L / R</span>
              <span className="hidden sm:inline">Space on the horn · Alternate ← / →</span>
              {hud.totalDistance === 50 ? (
                <div className="text-amber-300 font-black">
                  50 FREE SPLASH &amp; DASH — ALL-OUT SPRINT!
                </div>
              ) : (
                <>
                  <div>Cruise 3–4/s · Last 50 <strong className="text-amber-300">5+/s</strong></div>
                  <div className="text-amber-300 font-black">
                    <span className="sm:hidden">Tap center</span><span className="hidden sm:inline">Press Space</span> when the wall ring turns gold
                  </div>
                </>
              )}
            </div>

            {/* V8 Director's Cut Idea 1: 1-Line Ready-Room Rival Trash Talk / Encouragement */}
            <div className="mt-1.5 px-2.5 py-0.5 rounded-full bg-black/55 border border-white/20 text-[10px] font-bold italic text-amber-200 max-w-sm leading-snug">
              <span className="not-italic font-black uppercase text-white/75 mr-1">
                {readyQuote.speaker}:
              </span>
              &ldquo;{readyQuote.quote}&rdquo;
            </div>

            {/* V7: 1-Tap Pre-Race Strategy Selector (defaults to Balanced) */}
            <div className="mt-2 flex items-center justify-center gap-1.5 flex-wrap">
              {(
                [
                  ['front-run', '🔥 Front-Run', '+4% Early'],
                  ['balanced', '⚖️ Balanced', 'Even Split'],
                  ['negative-split', '🦈 Negative', '+5% Kick'],
                ] as [RaceStrategy, string, string][]
              ).map(([strat, label, tip]) => {
                const active = hud.strategy === strat;
                return (
                  <button
                    key={strat}
                    type="button"
                    onClick={() => {
                      swimAudio.unlock();
                      swimAudio.playClick();
                      setRaceStrategy(raceStateRef.current, strat);
                      setHud(buildHudSnapshot(raceStateRef.current));
                    }}
                    className={`touch-btn px-2 py-1 rounded-xl border text-[10px] font-black uppercase tracking-wide cursor-pointer transition-all ${
                      active
                        ? 'bg-amber-300 text-slate-950 border-white shadow-md'
                        : 'bg-black/45 text-white/85 border-white/25 hover:bg-black/65'
                    }`}
                  >
                    <span>{label}</span>
                    <span className={`block text-[8px] font-bold ${active ? 'text-slate-900/80' : 'text-white/55'}`}>
                      {tip}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                swimAudio.unlock();
                triggerActionButton(raceStateRef.current);
              }}
              className="touch-btn mt-2 px-6 py-2.5 rounded-full font-black text-sm sm:text-base tracking-wide cursor-pointer transition-transform active:scale-95 shadow-xl"
              style={{
                backgroundColor: theme.accent,
                color: theme.accentText,
                boxShadow: `0 0 24px ${theme.accent}66`,
              }}
            >
              {hud.isBackstrokeStart ? 'GRAB THE GRIPS' : 'STEP ONTO BLOCKS'}
            </button>
          </div>
        )}
      </div>

      {/* Simple Pure-Sprinter Alternating Status Strip — locked single-line height at 375px (B11) */}
      <div
        className="h-7 shrink-0 flex items-center justify-between px-2.5 rounded-lg border text-[10px] font-black uppercase tracking-wider overflow-hidden"
        style={{ backgroundColor: theme.surface, borderColor: 'rgba(255,255,255,0.12)' }}
      >
        <span
          className="w-12 shrink-0 whitespace-nowrap text-left"
          style={{
            color:
              hud.expectedSide === 'L' || hud.expectedSide === null
                ? '#FACC15'
                : 'rgba(255,255,255,0.4)',
          }}
        >
          {hud.expectedSide === 'L' ? `▶ ${strokeProf.isBreastGlide ? 'PULL' : 'L'}` : strokeProf.isBreastGlide ? 'PULL' : 'L'}
        </span>

        <span
          className={`flex-1 min-w-0 text-center whitespace-nowrap truncate px-1 ${
            hud.stumbling
              ? 'text-red-300 animate-pulse'
              : hud.turnInGoldWindow
                ? 'text-[#FACC15] animate-pulse'
                : hud.turnWindowOpen
                  ? 'text-sky-200'
                  : hud.stamina < 20
                    ? 'text-rose-300 animate-pulse'
                    : hud.underwater
                      ? 'text-sky-300'
                      : hud.isFinalLength
                        ? 'text-amber-300 animate-pulse'
                        : hud.heavyLegsActive
                          ? 'text-red-300'
                          : hud.tapRate >= 4.6
                            ? 'text-amber-300'
                            : hud.tapRate >= 2.8
                              ? 'text-emerald-300'
                              : 'text-white/75'
          }`}
        >
          {hud.stumbling
            ? 'STUMBLE! ALTERNATE!'
            : hud.turnInGoldWindow
              ? hud.currentStroke === 'butterfly' || hud.currentStroke === 'breaststroke'
                ? 'TOUCH & TURN!'
                : 'TURN NOW!'
              : hud.turnWindowOpen
                ? hud.nextStrokeLabel
                  ? `NEXT: ${hud.nextStrokeLabel}`
                  : 'READY TO TURN...'
                : hud.stamina < 20
                  ? 'EASE OFF! RECOVER'
                  : hud.underwater
                    ? hud.turnsGold > 0 && hud.currentLength > 1
                      ? `BREAKOUT • GOLD ${hud.turnsGold}/${hud.totalTurns}`
                      : 'BREAKOUT'
                    : hud.isFinalLength
                      ? hud.tapRate >= 4.6
                        ? `🔥 HOLD IT! ${hud.tapRate.toFixed(1)}/s`
                        : `BUILD TO 5/S! ${hud.tapRate.toFixed(1)}/s`
                      : hud.tapRate >= 4.6
                        ? `🔥 KICK ${hud.tapRate.toFixed(1)}/s`
                        : hud.tapRate >= 2.8
                          ? `🟢 CRUISE ${hud.tapRate.toFixed(1)}/s`
                          : 'White line = target'}
        </span>

        <span
          className="w-12 shrink-0 whitespace-nowrap text-right"
          style={{
            color:
              hud.expectedSide === 'R' || hud.expectedSide === null
                ? '#FACC15'
                : 'rgba(255,255,255,0.4)',
          }}
        >
          {hud.expectedSide === 'R' ? `${strokeProf.isBreastGlide ? 'KICK' : 'R'} ◀` : strokeProf.isBreastGlide ? 'KICK' : 'R'}
        </span>
      </div>

      {/* Oversized Pure-Sprinter Thumb Pads */}
      <div className="grid grid-cols-[1fr_auto_1fr] gap-2.5 safe-bottom">
        <button
          type="button"
          onPointerDown={handleStrokePointer('L')}
          onPointerUp={releasePress}
          onPointerCancel={releasePress}
          onPointerLeave={releasePress}
          aria-label="Left Stroke"
          className="touch-btn relative overflow-hidden h-20 sm:h-16 rounded-2xl border-2 font-black text-xl sm:text-lg tracking-wider flex flex-col items-center justify-center transition-transform cursor-pointer"
          style={
            activePress === 'L'
              ? {
                  backgroundColor: theme.accent,
                  color: theme.accentText,
                  borderColor: theme.accent,
                  transform: 'scale(0.95)',
                }
              : hud.phase === 'racing' &&
                  (hud.expectedSide === 'L' || hud.expectedSide === null) &&
                  !hud.turnWindowOpen
                ? {
                    backgroundColor: theme.primary,
                    color: '#FFFFFF',
                    borderColor: theme.accent,
                    boxShadow: `0 0 18px ${theme.accent}66`,
                  }
                : {
                    backgroundColor: theme.surface,
                    color: 'rgba(255,255,255,0.85)',
                    borderColor: 'rgba(255,255,255,0.18)',
                  }
          }
        >
          {tapRipple?.side === 'L' && (
            <span
              key={tapRipple.id}
              className="animate-tap-ripple pointer-events-none absolute left-1/2 top-1/2 w-16 h-16 rounded-full"
              style={{ backgroundColor: `${theme.accent}77` }}
            />
          )}
          <span className="relative z-10">{tapLabelL}</span>
          <span className="hidden sm:inline text-[9px] font-bold opacity-75 tracking-widest">
            ← / A
          </span>
        </button>

        <button
          type="button"
          onPointerDown={handleActionPointer}
          onPointerUp={releasePress}
          onPointerCancel={releasePress}
          onPointerLeave={releasePress}
          aria-label={isStartAction ? (hud.isBackstrokeStart ? 'Backstroke Start' : 'Dive Start') : 'Wall Turn'}
          className="touch-btn relative overflow-hidden min-w-[104px] sm:min-w-[132px] h-20 sm:h-16 rounded-2xl border-2 font-black text-sm sm:text-base tracking-wider flex flex-col items-center justify-center transition-transform cursor-pointer"
          style={
            actionHot
              ? {
                  backgroundColor: hud.turnInGoldWindow ? '#FACC15' : theme.accent,
                  color: hud.turnInGoldWindow ? '#0F172A' : theme.accentText,
                  borderColor: '#FFFFFF',
                  boxShadow: hud.turnInGoldWindow
                    ? '0 0 24px rgba(250,204,21,0.85)'
                    : `0 0 24px ${theme.accent}88`,
                }
              : actionReady
                ? {
                    backgroundColor: theme.surface,
                    color: '#BAE6FD',
                    borderColor: '#38BDF8',
                  }
                : hud.phase === 'set'
                ? {
                    backgroundColor: '#F59E0B',
                    color: '#0F172A',
                    borderColor: '#FDE68A',
                  }
                : {
                    backgroundColor: theme.bgDark,
                    color: 'rgba(255,255,255,0.6)',
                    borderColor: 'rgba(255,255,255,0.18)',
                  }
          }
        >
          {actionHot && (
            <span
              className="absolute inset-0 rounded-2xl border-2 animate-pulse-ring pointer-events-none"
              style={{ borderColor: theme.accent }}
            />
          )}
          {tapRipple?.side === 'ACTION' && (
            <span
              key={tapRipple.id}
              className="animate-tap-ripple pointer-events-none absolute left-1/2 top-1/2 w-20 h-20 rounded-full bg-white/55"
            />
          )}
          <span className="relative z-10">{actionLabel}</span>
          <span className="hidden sm:inline text-[9px] font-bold opacity-75 tracking-widest">
            SPACE
          </span>
        </button>

        <button
          type="button"
          onPointerDown={handleStrokePointer('R')}
          onPointerUp={releasePress}
          onPointerCancel={releasePress}
          onPointerLeave={releasePress}
          aria-label="Right Stroke"
          className="touch-btn relative overflow-hidden h-20 sm:h-16 rounded-2xl border-2 font-black text-xl sm:text-lg tracking-wider flex flex-col items-center justify-center transition-transform cursor-pointer"
          style={
            activePress === 'R'
              ? {
                  backgroundColor: theme.accent,
                  color: theme.accentText,
                  borderColor: theme.accent,
                  transform: 'scale(0.95)',
                }
              : hud.phase === 'racing' &&
                  hud.expectedSide === 'R' &&
                  !hud.turnWindowOpen
                ? {
                    backgroundColor: theme.primary,
                    color: '#FFFFFF',
                    borderColor: theme.accent,
                    boxShadow: `0 0 18px ${theme.accent}66`,
                  }
                : {
                    backgroundColor: theme.surface,
                    color: 'rgba(255,255,255,0.85)',
                    borderColor: 'rgba(255,255,255,0.18)',
                  }
          }
        >
          {tapRipple?.side === 'R' && (
            <span
              key={tapRipple.id}
              className="animate-tap-ripple pointer-events-none absolute left-1/2 top-1/2 w-16 h-16 rounded-full"
              style={{ backgroundColor: `${theme.accent}77` }}
            />
          )}
          <span className="relative z-10">{tapLabelR}</span>
          <span className="hidden sm:inline text-[9px] font-bold opacity-75 tracking-widest">
            → / D
          </span>
        </button>
      </div>
    </div>
  );
}
