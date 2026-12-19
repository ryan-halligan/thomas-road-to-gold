export type AchievementId =
  | 'swimmer-of-the-week'
  | 'avenged-028'
  | 'aaaa-club'
  | 'king-of-dekalb'
  | 'blue-chip-recruit'
  | 'academic-all-american'
  | 'beat-ryan'
  | 'perfect-walls'
  | 'negative-split-master'
  | 'underdog-legend'
  | 'multi-event-monster'
  | 'dynasty-1';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
}

export const HALLIGAN_ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'swimmer-of-the-week',
    title: 'Swimmer of the Week',
    description: 'Win Meet 1 (Woodie B Malone Invitational).',
    icon: '🐊',
  },
  {
    id: 'avenged-028',
    title: 'Avenged the 0.28s',
    description: 'Beat SwimAtlanta in the Dynamo 400 Medley Relay.',
    icon: '🔥',
  },
  {
    id: 'aaaa-club',
    title: 'AAAA Club',
    description: 'Break 1:55.99 in the 200 Back (SCY).',
    icon: '⏱️',
  },
  {
    id: 'king-of-dekalb',
    title: 'King of DeKalb',
    description: 'Win GHSA State @ McAuley Aquatic Center.',
    icon: '👑',
  },
  {
    id: 'blue-chip-recruit',
    title: 'Blue-Chip Recruit',
    description: 'Unlock 10+ Top 25 D1 scholarship offers.',
    icon: '🎓',
  },
  {
    id: 'academic-all-american',
    title: 'Academic All-American',
    description: 'Reach a 3.90+ GPA.',
    icon: '📚',
  },
  {
    id: 'beat-ryan',
    title: 'Beat Ryan',
    description: 'Pass brother Ryan on the Halligan Family Leaderboard.',
    icon: '🥊',
  },
  {
    id: 'perfect-walls',
    title: 'Perfect Walls',
    description: 'Hit 100% Gold Turns in any 200m/200yd race.',
    icon: '🚀',
  },
  {
    id: 'negative-split-master',
    title: 'Negative Split Master',
    description: 'Win a 200m/200yd race with a negative split.',
    icon: '🦈',
  },
  {
    id: 'underdog-legend',
    title: 'Underdog Legend',
    description: 'Win Brisbane 2032 Gold for Team Taiwan.',
    icon: '🇹🇼',
  },
  {
    id: 'multi-event-monster',
    title: 'Multi-Event Monster',
    description: 'Win 2+ Medals at Brisbane 2032.',
    icon: '🏅',
  },
  {
    id: 'dynasty-1',
    title: 'Dynasty #1',
    description: 'Capture Brisbane 2032 Olympic Gold.',
    icon: '🥇',
  },
];

export function getAchievementById(id: string): AchievementDef | undefined {
  return HALLIGAN_ACHIEVEMENTS.find((a) => a.id === id);
}
