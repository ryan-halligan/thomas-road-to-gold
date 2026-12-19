import type { RaceResult } from '../engine/raceEngine';

/**
 * V8 Director's Cut — Idea 3: Dynamic SwimSwam-style post-meet breaking headlines
 * reacting to what actually happened in Thomas's race.
 */
export function buildMeetHeadline(params: {
  meetTitle: string;
  eventLabel: string;
  result: RaceResult;
  isOlympicFinal: boolean;
  isTrialsMeet: boolean;
  isTaiwanBranch: boolean;
  newCutLabel?: string | null;
  prDropSec?: number | null;
}): string {
  const {
    meetTitle,
    eventLabel,
    result,
    isOlympicFinal,
    isTrialsMeet,
    isTaiwanBranch,
    newCutLabel,
    prDropSec,
  } = params;
  const totalTurns =
    result.tracker.turnsGold + result.tracker.turnsGood + result.tracker.turnsMiss;
  const perfectWalls = totalTurns >= 3 && result.tracker.turnsGold === totalTurns;
  const isNegSplit = (() => {
    if (result.splits.length < 2) return false;
    const mid = Math.floor(result.splits.length / 2);
    const front = Math.round(
      result.splits.slice(0, mid).reduce((a, s) => a + s.splitSec, 0) * 100
    );
    const back = Math.round(
      result.splits.slice(mid).reduce((a, s) => a + s.splitSec, 0) * 100
    );
    return back > 0 && back < front;
  })();

  if (isOlympicFinal && result.rank === 1 && isTaiwanBranch) {
    return `MIRACLE IN BRISBANE: HALLIGAN WINS HISTORIC GOLD FOR TEAM TAIWAN!`;
  }
  if (isOlympicFinal && result.rank === 1 && isNegSplit) {
    return `HALLIGAN SHOCKS BRISBANE — NEGATIVE-SPLITS FIELD FOR OLYMPIC GOLD!`;
  }
  if (isOlympicFinal && result.rank === 1) {
    return `OLYMPIC CHAMPION: THOMAS HALLIGAN RULES THE ${eventLabel.toUpperCase()}!`;
  }
  if (isOlympicFinal && result.rank <= 3) {
    return `PODIUM IN BRISBANE: HALLIGAN TAKES ${result.rank === 2 ? 'SILVER' : 'BRONZE'}!`;
  }
  if (isTrialsMeet && result.rank <= 2) {
    return `TICKET PUNCHED: HALLIGAN QUALIFIES FOR BRISBANE 2032 IN ${eventLabel.toUpperCase()}!`;
  }
  if (isTrialsMeet && result.rank > 2 && result.deltaToMainRivalSec !== null) {
    return `HEARTBREAK AT TRIALS — HALLIGAN VOWS UNFINISHED BUSINESS`;
  }
  if (meetTitle.toLowerCase().includes('ncaa') && result.rank >= 7) {
    return `SO CLOSE AT NCAAs — TOP-6 TRIALS CUTOUT ESCAPES IN FINAL 50`;
  }
  if (result.rank === 1 && perfectWalls) {
    return `UNDERWATER MASTERCLASS: 3/3 GOLD WALLS STEAL THE SHOW`;
  }
  if (result.beatMainRival && (result.mainRivalName ?? '').toLowerCase().includes('parker')) {
    return `REVENGE SERVED: HALLIGAN TOPS WHEELER IN ELECTRIC FINISH`;
  }
  if (newCutLabel) {
    return `STATEMENT SWIM: HALLIGAN SMASHES ${newCutLabel.toUpperCase()} STANDARD`;
  }
  if (prDropSec && prDropSec >= 0.5) {
    return `BIG DROP: HALLIGAN SHAVES ${prDropSec.toFixed(2)}s OFF ${eventLabel.toUpperCase()} BEST`;
  }
  if (result.rank === 1 && isNegSplit) {
    return `CLOSING SPEED: HALLIGAN NEGATIVE-SPLITS FIELD FOR VICTORY`;
  }
  if (result.rank === 1) {
    return `HALLIGAN TAKES TOP HONORS AT ${meetTitle.toUpperCase()}`;
  }
  return `HALLIGAN LOGS #${result.rank} FINISH AT ${meetTitle.toUpperCase()}`;
}
