import type { RaceResult } from '../engine/raceEngine';
import type { CareerState } from '../engine/sim';
import { formatSwimTime } from '../engine/raceEngine';

function getHeadlineNames(swimmerName?: string): { fullUpper: string; lastUpper: string } {
  const clean = (swimmerName ?? '').trim();
  if (!clean) {
    return { fullUpper: 'THOMAS HALLIGAN', lastUpper: 'HALLIGAN' };
  }
  const parts = clean.split(/\s+/);
  const last = parts[parts.length - 1] ?? clean;
  return {
    fullUpper: clean.toUpperCase(),
    lastUpper: last.toUpperCase(),
  };
}

/**
 * V8/V9/V16: Dynamic SwimSwam-style post-meet breaking headlines
 * reacting to what actually happened in the race (works for Thomas & Custom Swimmers!).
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
  swimmerName?: string;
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
    swimmerName,
  } = params;
  const { fullUpper, lastUpper } = getHeadlineNames(swimmerName);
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
    return `MIRACLE IN BRISBANE: ${lastUpper} WINS HISTORIC GOLD FOR TEAM TAIWAN!`;
  }
  if (isOlympicFinal && result.rank === 1 && isNegSplit) {
    return `${lastUpper} SHOCKS BRISBANE — NEGATIVE-SPLITS FIELD FOR OLYMPIC GOLD!`;
  }
  if (isOlympicFinal && result.rank === 1) {
    return `OLYMPIC CHAMPION: ${fullUpper} RULES THE ${eventLabel.toUpperCase()}!`;
  }
  if (isOlympicFinal && result.rank <= 3) {
    return `PODIUM IN BRISBANE: ${lastUpper} TAKES ${result.rank === 2 ? 'SILVER' : 'BRONZE'}!`;
  }
  if (isOlympicFinal) {
    if (prDropSec && prDropSec >= 0.3) {
      return `OLYMPIC FINALIST: ${lastUpper} DROPS ${prDropSec.toFixed(2)}s FOR #${result.rank} IN BRISBANE!`;
    }
    return `OLYMPIC FINALIST: ${lastUpper} TAKES #${result.rank} IN BRISBANE ${eventLabel.toUpperCase()}!`;
  }
  if (isTrialsMeet) {
    const didQualify = qualified ?? result.rank <= 2;
    if (didQualify && isTaiwanBranch) {
      return `TEAM TAIWAN STANDARD HIT: ${lastUpper} BOOKS BRISBANE 2032 IN ${eventLabel.toUpperCase()}!`;
    }
    if (didQualify) {
      return `TICKET PUNCHED: ${lastUpper} QUALIFIES FOR BRISBANE 2032 IN ${eventLabel.toUpperCase()}!`;
    }
    if (isTaiwanBranch) {
      return `SHORT OF TAIWAN STANDARD — ${lastUpper} EYES NEXT EVENT`;
    }
    return `HEARTBREAK AT TRIALS — ${lastUpper} VOWS UNFINISHED BUSINESS`;
  }
  if (meetTitle.toLowerCase().includes('ncaa') && result.rank >= 7) {
    return `SO CLOSE AT NCAAs — TOP-6 TRIALS CUTOFF ESCAPES IN FINAL 50`;
  }
  if (result.rank === 1 && perfectWalls) {
    return `UNDERWATER MASTERCLASS: 3/3 GOLD WALLS STEAL THE SHOW`;
  }
  if (result.beatMainRival && result.mainRivalName) {
    const rivalLast = result.mainRivalName.trim().split(/\s+/).slice(-1)[0]?.toUpperCase() ?? 'RIVAL';
    return `REVENGE SERVED: ${lastUpper} TOPS ${rivalLast} IN ELECTRIC FINISH`;
  }
  if (newCutLabel) {
    return `STATEMENT SWIM: ${lastUpper} SMASHES ${newCutLabel.toUpperCase()} STANDARD`;
  }
  if (prDropSec && prDropSec >= 0.5) {
    return `BIG DROP: ${lastUpper} SHAVES ${prDropSec.toFixed(2)}s OFF ${eventLabel.toUpperCase()} BEST`;
  }
  if (result.rank === 1 && isNegSplit) {
    return `CLOSING SPEED: ${lastUpper} NEGATIVE-SPLITS FIELD FOR VICTORY`;
  }
  if (result.rank === 1) {
    return `${lastUpper} TAKES TOP HONORS AT ${meetTitle.toUpperCase()}`;
  }
  return `${lastUpper} LOGS #${result.rank} FINISH AT ${meetTitle.toUpperCase()}`;
}

/** V9/V16: Career-ending Championship Newspaper front page generator */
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
  const isCustom = Boolean(career.swimmerProfile?.isCustom);
  const { lastUpper } = getHeadlineNames(career.swimmerProfile?.name);
  const isTaiwan = career.nationalBranch === 'taiwan';
  const branchLabel = isTaiwan ? 'TEAM TAIWAN' : 'TEAM USA';
  const golds = career.olympicMedals.filter((m) => m.medal === 'gold').length;
  const totalMedals = career.olympicMedals.filter((m) => m.medal !== null).length;
  const rivalWins = career.meetHistory.filter((m) => m.beatMainRival).length;
  const schoolShort = career.swimmerProfile?.schoolShortName ?? 'DUNWOODY';
  const clubName = career.swimmerProfile?.clubName ?? 'Dynamo Swim Club';

  const headline =
    career.outcome === 'olympic-gold'
      ? isTaiwan
        ? `HISTORY IN BRISBANE: ${lastUpper} DELIVERS GOLD FOR TEAM TAIWAN`
        : golds > 1
          ? `GOLDEN DYNASTY: ${lastUpper} CLAIMS ${golds} OLYMPIC TITLES IN BRISBANE`
          : isCustom
            ? `${lastUpper} CLAIMS BRISBANE 2032 OLYMPIC GOLD FOR ${schoolShort}!`
            : 'HALLIGAN CLAIMS BRISBANE 2032 GOLD, TOPS FAMILY LEGACY'
      : career.outcome === 'olympic-podium'
        ? `OLYMPIC MEDALIST: ${lastUpper} STANDS ON THE BRISBANE PODIUM FOR ${branchLabel}`
        : career.outcome === 'olympic-finalist'
          ? `WORLD-CLASS: ${lastUpper} REACHES BRISBANE 2032 OLYMPIC FINALS`
          : career.outcome === 'trials-finalist' || career.outcome === 'trials-miss'
            ? `SO CLOSE TO BRISBANE: ${lastUpper} BATTLES AT OLYMPIC TRIALS`
            : career.outcome === 'ncaa-finalist'
              ? `NCAA FINALIST: ${lastUpper} SHINES FOR ${(collegeName ?? 'D1').toUpperCase()}`
              : `${clubName.toUpperCase()} TO ${schoolShort}: ${lastUpper} BUILDS MOMENTUM FOR NEXT RUN`;

  const podium = career.olympicMedals.filter((m) => m.medal).sort((a, b) => a.rank - b.rank)[0];
  const bestEntry = [...career.meetHistory].reverse().sort(
    (a, b) => a.rank - b.rank || b.act - a.act
  )[0];
  const bestSwim = podium
    ? `${podium.eventLabel} · ${formatSwimTime(podium.officialTimeSec)} · Brisbane ${podium.medal}`
    : bestEntry
      ? `${bestEntry.eventLabel} (${bestEntry.course}) · ${formatSwimTime(bestEntry.officialTimeSec)} at ${bestEntry.meetName}`
      : `200 Backstroke · ${clubName}`;

  const highlight =
    totalMedals > 0
      ? `${totalMedals} Olympic medal${totalMedals === 1 ? '' : 's'} in Brisbane 2032 (${branchLabel})`
      : career.jackpotWins > 0
        ? `Took down Luke Sandberg in ${career.jackpotWins} Jackpot showdown${career.jackpotWins === 1 ? '' : 's'}`
        : collegeName
          ? `Committed to ${collegeName} • ${career.meetHistory.length} milestone meets raced`
          : `${career.meetHistory.length} milestone meets raced • ${schoolShort}`;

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
    masthead: isCustom ? 'THE ATLANTA SWIM CHRONICLE' : 'THE HALLIGAN CHRONICLE',
    dateline: `${isCustom ? `${schoolShort}, GA` : 'DUNWOODY, GA'} • ${career.age >= 20 ? 'BRISBANE 2032 SPECIAL EDITION' : `AGE ${career.age} CAREER EDITION`}`,
    headline,
    bestSwim,
    highlight,
    distinction,
  };
}
