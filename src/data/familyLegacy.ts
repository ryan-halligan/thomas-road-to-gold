export interface FamilyMemberEntry {
  rank: number; // 1 = Olympic Gold, 10 = starting benchmark
  id: string;
  name: string;
  schoolOrNote: string;
  /** Power Points required to pass this family member (or Olympic Gold flag for #1) */
  powerThreshold: number;
  requiresOlympicGold?: boolean;
  highlight?: string;
}

/**
 * Ranked Halligan Family Swimming Dynasty Ladder (exact order from spec).
 * Thomas climbs from #10 all the way to #1 upon winning Olympic Gold!
 */
export const HALLIGAN_FAMILY_LADDER: FamilyMemberEntry[] = [
  {
    rank: 1,
    id: 'thomas-gold',
    name: 'THOMAS HALLIGAN',
    schoolOrNote: 'Olympic Gold Medalist',
    powerThreshold: 9999,
    requiresOlympicGold: true,
    highlight: 'From The Branches age-5 ribbons to the top of the Olympic podium!',
  },
  {
    rank: 2,
    id: 'uncle-tim',
    name: 'Uncle Tim',
    schoolOrNote: 'Georgia Tech • Trials • 200 Fly',
    powerThreshold: 940,
    highlight: 'The Halligan gold standard—reach Trials Finals to tie him, qualify for Brisbane 2032 to pass him!',
  },
  {
    rank: 3,
    id: 'cousin-alex',
    name: 'Cousin Alex BeMiller',
    schoolOrNote: 'University of Georgia (UGA)',
    powerThreshold: 905,
    highlight: 'SEC Bulldog legacy right up the road in Athens.',
  },
  {
    rank: 4,
    id: 'aunt-amy',
    name: 'Aunt Amy',
    schoolOrNote: 'Duke University',
    powerThreshold: 878,
    highlight: 'ACC academic & swimming excellence.',
  },
  {
    rank: 5,
    id: 'aunt-moira',
    name: 'Aunt Moira',
    schoolOrNote: 'Wake Forest University',
    powerThreshold: 856,
    highlight: 'Demon Deacon grit and family legend on the deck!',
  },
  {
    rank: 6,
    id: 'aunt-kathleen',
    name: 'Aunt Kathleen',
    schoolOrNote: 'Auburn University',
    powerThreshold: 836,
    highlight: 'SEC powerhouse sprint energy on the Plains.',
  },
  {
    rank: 7,
    id: 'aunt-trisha',
    name: 'Aunt Trisha',
    schoolOrNote: 'Vanderbilt University',
    powerThreshold: 818,
    highlight: 'SEC scholar-athlete standard in Nashville.',
  },
  {
    rank: 8,
    id: 'ryan-halligan',
    name: 'Ryan Halligan',
    schoolOrNote: 'Brother • Top Brother to Beat',
    powerThreshold: 800,
    highlight: 'Ultimate bragging rights at the dinner table—bring your A-game!',
  },
  {
    rank: 9,
    id: 'andrew-halligan',
    name: 'Andrew Halligan',
    schoolOrNote: 'Brother • Halligan Family Pool',
    powerThreshold: 775,
    highlight: 'Older brother pace—keep sharpening your walls to catch him!',
  },
  {
    rank: 10,
    id: 'nicholas-halligan',
    name: 'Nicholas Halligan',
    schoolOrNote: 'Brother • Family Starting Line',
    powerThreshold: 755,
    highlight: 'First brother to beat on your climb up the Halligan ladder.',
  },
];

export function isFamilyMemberPassed(
  member: FamilyMemberEntry,
  powerPts: number,
  wonOlympicGold: boolean
): boolean {
  if (member.requiresOlympicGold) return wonOlympicGold;
  return powerPts >= member.powerThreshold;
}

export function getPassedFamilyIds(
  powerPts: number,
  wonOlympicGold: boolean
): string[] {
  return HALLIGAN_FAMILY_LADDER.filter((m) =>
    isFamilyMemberPassed(m, powerPts, wonOlympicGold)
  ).map((m) => m.id);
}

/** Returns Thomas's current family rank (10 = just starting, 1 = Olympic Gold!) */
export function getCurrentFamilyRank(
  powerPts: number,
  wonOlympicGold: boolean
): number {
  if (wonOlympicGold) return 1;
  const unpassed = HALLIGAN_FAMILY_LADDER.filter(
    (m) => !isFamilyMemberPassed(m, powerPts, wonOlympicGold)
  );
  if (unpassed.length === 0) return 1;
  // Return lowest rank number still ahead + 1 (e.g., if #2 Uncle Tim is unpassed -> #2 spot when passed? Better: rank equals highest unpassed? Wait: show Thomas right above highest passed!)
  const highestPassed = HALLIGAN_FAMILY_LADDER.filter((m) =>
    isFamilyMemberPassed(m, powerPts, wonOlympicGold)
  ).sort((a, b) => a.rank - b.rank)[0];
  return highestPassed ? highestPassed.rank : 10;
}
