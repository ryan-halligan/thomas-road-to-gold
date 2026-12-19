import type { RaceResult } from '../engine/raceEngine';
import type { CareerState } from '../engine/sim';
import { formatSwimTime } from '../engine/raceEngine';

/**
 * V8/V9: Dynamic SwimSwam-style post-meet breaking headlines
 * reacting to what actually happened in Thomas's race.
 */
export function buildMeetHeadline(params: {
  meetTitle: string;
  eventLabel: string;
  result: RaceResult;
  isOlympicFinal: boolean;
  isTrialsMeet: boolean;
  isTaiwanBranch: boolean;
  qualified?: boolean;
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
    qualified,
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
  if (isOlympicFinal) {
    if (prDropSec && prDropSec >= 0.3) {
      return `OLYMPIC FINALIST: HALLIGAN DROPS ${prDropSec.toFixed(2)}s FOR #${result.rank} IN BRISBANE!`;
    }
    return `OLYMPIC FINALIST: HALLIGAN TAKES #${result.rank} IN BRISBANE ${eventLabel.toUpperCase()}!`;
  }
  if (isTrialsMeet) {
    const didQualify = qualified ?? result.rank <= 2;
    if (didQualify && isTaiwanBranch) {
      return `TEAM TAIWAN STANDARD HIT: HALLIGAN BOOKS BRISBANE 2032 IN ${eventLabel.toUpperCase()}!`;
    }
    if (didQualify) {
      return `TICKET PUNCHED: HALLIGAN QUALIFIES FOR BRISBANE 2032 IN ${eventLabel.toUpperCase()}!`;
    }
    if (isTaiwanBranch) {
      return `SHORT OF TAIWAN STANDARD — HALLIGAN EYES NEXT EVENT`;
    }
    return `HEARTBREAK AT TRIALS — HALLIGAN VOWS UNFINISHED BUSINESS`;
  }
  if (meetTitle.toLowerCase().includes('ncaa') && result.rank >= 7) {
    return `SO CLOSE AT NCAAs — TOP-6 TRIALS CUTOFF ESCAPES IN FINAL 50`;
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

/** V9: Career-ending Championship Newspaper front page generator */
export interface CareerNewspaperData {
  masthead: string;
  dateline: string;
  headline: string;
  bestSwim: string;
  highlight: string;
  distinction: string;
}

export function buildCareerNewspaper(
  career: CareerState,
  collegeName: string | null
): CareerNewspaperData {
  const isTaiwan = career.nationalBranch === 'taiwan';
  const branchLabel = isTaiwan ? 'TEAM TAIWAN' : 'TEAM USA';
  const golds = career.olympicMedals.filter((m) => m.medal === 'gold').length;
  const totalMedals = career.olympicMedals.filter((m) => m.medal !== null).length;
  const rivalWins = career.meetHistory.filter((m) => m.beatMainRival).length;

  const headline =
    career.outcome === 'olympic-gold'
      ? isTaiwan
        ? 'HISTORY IN BRISBANE: HALLIGAN DELIVERS GOLD FOR TEAM TAIWAN'
        : golds > 1
          ? `GOLDEN DYNASTY: HALLIGAN CLAIMS ${golds} OLYMPIC TITLES IN BRISBANE`
          : 'HALLIGAN CLAIMS BRISBANE 2032 GOLD, TOPS FAMILY LEGACY'
      : career.outcome === 'olympic-podium'
        ? `OLYMPIC MEDALIST: HALLIGAN STANDS ON THE BRISBANE PODIUM FOR ${branchLabel}`
        : career.outcome === 'olympic-finalist'
          ? `WORLD-CLASS: HALLIGAN REACHES BRISBANE 2032 OLYMPIC FINALS`
          : career.outcome === 'trials-finalist' || career.outcome === 'trials-miss'
            ? 'SO CLOSE TO BRISBANE: HALLIGAN BATTLES AT OLYMPIC TRIALS'
            : career.outcome === 'ncaa-finalist'
              ? `NCAA FINALIST: HALLIGAN SHINES FOR ${(collegeName ?? 'D1').toUpperCase()}`
              : 'DYNAMO TO DUNWOODY: HALLIGAN BUILDS MOMENTUM FOR NEXT RUN';

  // A 100 time is not comparable to a 200. Honor the biggest stage reached.
  const podium = career.olympicMedals.filter(m => m.medal).sort((a, b) => a.rank - b.rank)[0];
  const bestEntry = [...career.meetHistory].reverse().sort((a,b) =>
    (a.rank - b.rank) || (b.act - a.act)
  )[0];
  const bestSwim = podium
    ? `${podium.eventLabel} · ${formatSwimTime(podium.officialTimeSec)} · Brisbane ${podium.medal}`
    : bestEntry
      ? `${bestEntry.eventLabel} (${bestEntry.course}) · ${formatSwimTime(bestEntry.officialTimeSec)} at ${bestEntry.meetName}`
      : '200 Backstroke · Dynamo Swim Club';

  const highlight =
    totalMedals > 0
      ? `${totalMedals} Olympic medal${totalMedals === 1 ? '' : 's'} in Brisbane 2032 (${branchLabel})`
      : career.jackpotWins > 0
        ? `Took down Luke Sandberg in ${career.jackpotWins} Jackpot showdown${career.jackpotWins === 1 ? '' : 's'}`
        : collegeName
          ? `Committed to ${collegeName} • ${career.meetHistory.length} milestone meets raced`
          : `${career.meetHistory.length} milestone meets raced • #DynaDNA`;

  const distinction =
    career.underwaters >= 90
      ? 'King of the Underwaters'
      : rivalWins >= 7
        ? 'Rival Hunter'
        : career.composure >= 88
          ? 'Wall-Turn Surgeon'
          : career.endurance >= 88
            ? 'Negative-Split Assassin'
            : career.speed >= 88
              ? 'Pure Sprint Rocket'
              : 'Iron Swimmer';

  return {
    masthead: 'THE HALLIGAN CHRONICLE',
    dateline: `DUNWOODY, GA • ${career.age >= 20 ? 'BRISBANE 2032 SPECIAL EDITION' : `AGE ${career.age} CAREER EDITION`}`,
    headline,
    bestSwim,
    highlight,
    distinction,
  };
}
