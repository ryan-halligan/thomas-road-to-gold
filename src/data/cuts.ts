import { PLAYABLE_EVENTS, type PlayableEventId } from '../engine/balance';

export interface TimeCutStandard {
  id: string;
  label: string;
  shortLabel: string;
  scySec: number;
}

/**
 * Authentic USA Swimming standards ladder per event (SCY anchors, scaled cleanly to LCM).
 */
export const EVENT_CUT_LADDERS: Record<PlayableEventId, TimeCutStandard[]> = {
  '200-bk': [
    { id: 'aaaa', label: 'AAAA', shortLabel: 'AAAA', scySec: 115.99 },
    { id: 'futures', label: 'TYR Futures', shortLabel: 'Futures', scySec: 112.79 },
    { id: 'winter-jr', label: 'Winter Juniors', shortLabel: 'Winter Jr', scySec: 108.49 },
    { id: 'ncaa-a', label: 'NCAA A Cut', shortLabel: 'NCAA A', scySec: 102.5 },
    { id: 'trials', label: 'Olympic Trials', shortLabel: 'Trials', scySec: 101.6 },
    { id: 'olympic-gold', label: 'Olympic Gold Std', shortLabel: 'Gold Std', scySec: 98.4 },
  ],
  '100-bk': [
    { id: 'aaaa', label: 'AAAA', shortLabel: 'AAAA', scySec: 53.59 },
    { id: 'futures', label: 'TYR Futures', shortLabel: 'Futures', scySec: 51.69 },
    { id: 'winter-jr', label: 'Winter Juniors', shortLabel: 'Winter Jr', scySec: 49.49 },
    { id: 'ncaa-a', label: 'NCAA A Cut', shortLabel: 'NCAA A', scySec: 47.4 },
    { id: 'trials', label: 'Olympic Trials', shortLabel: 'Trials', scySec: 46.85 },
    { id: 'olympic-gold', label: 'Olympic Gold Std', shortLabel: 'Gold Std', scySec: 45.2 },
  ],
  '50-fr': [
    { id: 'aaaa', label: 'AAAA', shortLabel: 'AAAA', scySec: 22.69 },
    { id: 'futures', label: 'TYR Futures', shortLabel: 'Futures', scySec: 21.79 },
    { id: 'winter-jr', label: 'Winter Juniors', shortLabel: 'Winter Jr', scySec: 20.89 },
    { id: 'ncaa-a', label: 'NCAA A Cut', shortLabel: 'NCAA A', scySec: 19.79 },
    { id: 'trials', label: 'Olympic Trials', shortLabel: 'Trials', scySec: 19.45 },
    { id: 'olympic-gold', label: 'Olympic Gold Std', shortLabel: 'Gold Std', scySec: 18.7 },
  ],
  '200-fr': [
    { id: 'aaaa', label: 'AAAA', shortLabel: 'AAAA', scySec: 109.99 },
    { id: 'futures', label: 'TYR Futures', shortLabel: 'Futures', scySec: 104.99 },
    { id: 'winter-jr', label: 'Winter Juniors', shortLabel: 'Winter Jr', scySec: 100.49 },
    { id: 'ncaa-a', label: 'NCAA A Cut', shortLabel: 'NCAA A', scySec: 96.8 },
    { id: 'trials', label: 'Olympic Trials', shortLabel: 'Trials', scySec: 95.8 },
    { id: 'olympic-gold', label: 'Olympic Gold Std', shortLabel: 'Gold Std', scySec: 92.8 },
  ],
  '200-im': [
    { id: 'aaaa', label: 'AAAA', shortLabel: 'AAAA', scySec: 119.99 },
    { id: 'futures', label: 'TYR Futures', shortLabel: 'Futures', scySec: 114.99 },
    { id: 'winter-jr', label: 'Winter Juniors', shortLabel: 'Winter Jr', scySec: 109.49 },
    { id: 'ncaa-a', label: 'NCAA A Cut', shortLabel: 'NCAA A', scySec: 106.0 },
    { id: 'trials', label: 'Olympic Trials', shortLabel: 'Trials', scySec: 105.2 },
    { id: 'olympic-gold', label: 'Olympic Gold Std', shortLabel: 'Gold Std', scySec: 101.9 },
  ],
  '200-fl': [
    { id: 'aaaa', label: 'AAAA', shortLabel: 'AAAA', scySec: 119.99 },
    { id: 'futures', label: 'TYR Futures', shortLabel: 'Futures', scySec: 114.79 },
    { id: 'winter-jr', label: 'Winter Juniors', shortLabel: 'Winter Jr', scySec: 109.99 },
    { id: 'ncaa-a', label: 'NCAA A Cut', shortLabel: 'NCAA A', scySec: 105.4 },
    { id: 'trials', label: 'Olympic Trials', shortLabel: 'Trials', scySec: 104.2 },
    { id: 'olympic-gold', label: 'Olympic Gold Std', shortLabel: 'Gold Std', scySec: 100.8 },
  ],
};

export function getCutCourseTime(
  cut: TimeCutStandard,
  eventId: PlayableEventId,
  course: 'SCY' | 'LCM'
): number {
  if (course === 'SCY') return cut.scySec;
  return Number((cut.scySec * PLAYABLE_EVENTS[eventId].lcmFactor).toFixed(2));
}

export function getNextCutTarget(
  eventId: PlayableEventId,
  currentBestScySec: number,
  course: 'SCY' | 'LCM'
): { cut: TimeCutStandard; targetSec: number; deltaSec: number } | null {
  const ladder = EVENT_CUT_LADDERS[eventId];
  // First cut in ladder that is strictly faster than current best
  const next = ladder.find((c) => currentBestScySec > c.scySec);
  if (!next) return null;
  const targetSec = getCutCourseTime(next, eventId, course);
  const currentCourse =
    course === 'SCY'
      ? currentBestScySec
      : currentBestScySec * PLAYABLE_EVENTS[eventId].lcmFactor;
  return {
    cut: next,
    targetSec,
    deltaSec: Number((targetSec - currentCourse).toFixed(2)), // negative = seconds needed!
  };
}

export function getNewlyAchievedCut(
  eventId: PlayableEventId,
  previousBestScySec: number | undefined,
  newScySec: number
): TimeCutStandard | null {
  const ladder = EVENT_CUT_LADDERS[eventId];
  const prev = previousBestScySec ?? 9999;
  // Find highest (fastest) newly broken cut
  let highest: TimeCutStandard | null = null;
  for (const cut of ladder) {
    if (prev > cut.scySec && newScySec <= cut.scySec) {
      highest = cut;
    }
  }
  return highest;
}
