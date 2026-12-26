import { PLAYABLE_EVENTS, type PlayableEventId } from '../engine/balance';
import type { RaceConfig, RivalConfig } from '../engine/raceEngine';
import { TEAM_USA_THEME } from '../theme/stageTheme';

export type BuildTraitId = 'speed' | 'endurance' | 'underwaters' | 'composure' | 'stroke';

export type LetterGrade =
  | 'S+'
  | 'S'
  | 'S-'
  | 'A+'
  | 'A'
  | 'A-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'C+'
  | 'C'
  | 'C-'
  | 'D+'
  | 'D'
  | 'D-'
  | 'F';

export function ratingToLetterGrade(rating: number): LetterGrade {
  if (rating >= 98) return 'S+';
  if (rating >= 95) return 'S';
  if (rating >= 92) return 'S-';
  if (rating >= 89) return 'A+';
  if (rating >= 86) return 'A';
  if (rating >= 83) return 'A-';
  if (rating >= 79) return 'B+';
  if (rating >= 75) return 'B';
  if (rating >= 71) return 'B-';
  if (rating >= 66) return 'C+';
  if (rating >= 60) return 'C';
  if (rating >= 54) return 'C-';
  if (rating >= 48) return 'D+';
  if (rating >= 40) return 'D';
  if (rating >= 32) return 'D-';
  return 'F';
}

export interface BuildTraitMeta {
  id: BuildTraitId;
  label: string;
  shortLabel: string;
  icon: string;
  hint: string;
}

export const BUILD_TRAITS: BuildTraitMeta[] = [
  { id: 'speed', label: 'Speed', shortLabel: 'SPD', icon: '⚡', hint: 'Top velocity & sprint burst' },
  { id: 'endurance', label: 'Endurance', shortLabel: 'END', icon: '🫁', hint: 'Late-lap hold & stamina' },
  { id: 'underwaters', label: 'Underwaters', shortLabel: 'UW', icon: '🚀', hint: '15m breakouts & Gold turns' },
  { id: 'composure', label: 'Composure', shortLabel: 'CMP', icon: '🧠', hint: 'Start reaction & clutch finish' },
  { id: 'stroke', label: 'Technique', shortLabel: 'TEC', icon: '🏊', hint: 'Stroke efficiency & catch' },
];

export interface LegendSwimmer {
  id: string;
  name: string;
  shortName: string;
  team: string;
  tagline: string;
  tier: 'goat' | 'olympian' | 'wildcard' | 'bust';
  icon: string;
  accentColor: string;
  ratings: Record<BuildTraitId, number>;
}

export const LEGEND_SWIMMERS: LegendSwimmer[] = [
  // ================= GOAT / SUPER GOOD TIER (8 Monsters) =================
  {
    id: 'phelps',
    name: 'Michael Phelps',
    shortName: 'M. Phelps',
    team: 'USA',
    tagline: '23× Olympic Gold • The Undisputed GOAT',
    tier: 'goat',
    icon: '👑',
    accentColor: '#FACC15',
    ratings: { speed: 96, endurance: 99, underwaters: 99, composure: 99, stroke: 99 },
  },
  {
    id: 'marchand',
    name: 'Léon Marchand',
    shortName: 'L. Marchand',
    team: 'FRA',
    tagline: '4× Paris Gold • Underwater Alien',
    tier: 'goat',
    icon: '🇫🇷',
    accentColor: '#60A5FA',
    ratings: { speed: 95, endurance: 98, underwaters: 99, composure: 98, stroke: 99 },
  },
  {
    id: 'ledecky',
    name: 'Katie Ledecky',
    shortName: 'K. Ledecky',
    team: 'USA',
    tagline: '9× Olympic Gold • Infinite Engine',
    tier: 'goat',
    icon: '🔥',
    accentColor: '#F59E0B',
    ratings: { speed: 89, endurance: 99, underwaters: 80, composure: 99, stroke: 98 },
  },
  {
    id: 'dressel',
    name: 'Caeleb Dressel',
    shortName: 'C. Dressel',
    team: 'USA',
    tagline: '9× Olympic Gold • Pure Explosion',
    tier: 'goat',
    icon: '⚡',
    accentColor: '#FDE047',
    ratings: { speed: 99, endurance: 80, underwaters: 99, composure: 96, stroke: 96 },
  },
  {
    id: 'pan-zhanle',
    name: 'Pan Zhanle',
    shortName: 'Pan Zhanle',
    team: 'CHN',
    tagline: '100 Free WR (46.40) • Human Jet Engine',
    tier: 'goat',
    icon: '🚀',
    accentColor: '#FB7185',
    ratings: { speed: 99, endurance: 95, underwaters: 96, composure: 98, stroke: 98 },
  },
  {
    id: 'thorpe',
    name: 'Ian Thorpe',
    shortName: 'I. Thorpe',
    team: 'AUS',
    tagline: 'The Thorpedo • 5× Olympic Gold',
    tier: 'goat',
    icon: '🦈',
    accentColor: '#38BDF8',
    ratings: { speed: 95, endurance: 98, underwaters: 93, composure: 97, stroke: 99 },
  },
  {
    id: 'spitz',
    name: 'Mark Spitz',
    shortName: 'M. Spitz',
    team: 'USA',
    tagline: '7 Golds in ’72 • Legendary Mustache Power',
    tier: 'goat',
    icon: '🥇',
    accentColor: '#FBBF24',
    ratings: { speed: 98, endurance: 96, underwaters: 91, composure: 99, stroke: 98 },
  },
  {
    id: 'titmus',
    name: 'Ariarne Titmus',
    shortName: 'A. Titmus',
    team: 'AUS',
    tagline: 'The Terminator • 400 Free Queen',
    tier: 'goat',
    icon: '🇦🇺',
    accentColor: '#4ADE80',
    ratings: { speed: 94, endurance: 99, underwaters: 91, composure: 98, stroke: 97 },
  },

  // ================= OLYMPIAN TIER (20 Stars) =================
  {
    id: 'murphy',
    name: 'Ryan Murphy',
    shortName: 'R. Murphy',
    team: 'USA',
    tagline: 'Backstroke King • Cal Legend',
    tier: 'olympian',
    icon: '🐻',
    accentColor: '#38BDF8',
    ratings: { speed: 88, endurance: 91, underwaters: 98, composure: 95, stroke: 96 },
  },
  {
    id: 'kos',
    name: 'Hubert Kós',
    shortName: 'H. Kós',
    team: 'HUN',
    tagline: '200 Back Olympic Champ • Texas',
    tier: 'olympian',
    icon: '🇭🇺',
    accentColor: '#4ADE80',
    ratings: { speed: 89, endurance: 94, underwaters: 96, composure: 93, stroke: 95 },
  },
  {
    id: 'mcevoy',
    name: 'Cameron McEvoy',
    shortName: 'C. McEvoy',
    team: 'AUS',
    tagline: '50 Free Olympic Gold • Sprint Lab',
    tier: 'olympian',
    icon: '🇦🇺',
    accentColor: '#FACC15',
    ratings: { speed: 99, endurance: 72, underwaters: 89, composure: 92, stroke: 93 },
  },
  {
    id: 'popovici',
    name: 'David Popovici',
    shortName: 'D. Popovici',
    team: 'ROU',
    tagline: '200 Free Gold • Effortless Glide',
    tier: 'olympian',
    icon: '🌊',
    accentColor: '#38BDF8',
    ratings: { speed: 95, endurance: 93, underwaters: 84, composure: 94, stroke: 99 },
  },
  {
    id: 'finke',
    name: 'Bobby Finke',
    shortName: 'B. Finke',
    team: 'USA',
    tagline: '1500m WR • Final-50 Closer',
    tier: 'olympian',
    icon: '🦈',
    accentColor: '#60A5FA',
    ratings: { speed: 82, endurance: 99, underwaters: 86, composure: 97, stroke: 90 },
  },
  {
    id: 'regan-smith',
    name: 'Regan Smith',
    shortName: 'R. Smith',
    team: 'USA',
    tagline: '100 Back WR • Dolphin Kick Machine',
    tier: 'olympian',
    icon: '🚀',
    accentColor: '#A78BFA',
    ratings: { speed: 91, endurance: 92, underwaters: 98, composure: 93, stroke: 96 },
  },
  {
    id: 'gretchen-walsh',
    name: 'Gretchen Walsh',
    shortName: 'G. Walsh',
    team: 'USA',
    tagline: '100 Fly WR • 15m Underwater Rocket',
    tier: 'olympian',
    icon: '💥',
    accentColor: '#F472B6',
    ratings: { speed: 98, endurance: 84, underwaters: 99, composure: 93, stroke: 95 },
  },
  {
    id: 'chalmers',
    name: 'Kyle Chalmers',
    shortName: 'K. Chalmers',
    team: 'AUS',
    tagline: '100 Free Closer • Final-25 Surge',
    tier: 'olympian',
    icon: '⚡',
    accentColor: '#FACC15',
    ratings: { speed: 97, endurance: 88, underwaters: 90, composure: 96, stroke: 93 },
  },
  {
    id: 'mcintosh',
    name: 'Summer McIntosh',
    shortName: 'S. McIntosh',
    team: 'CAN',
    tagline: '3× Paris Gold • IM Phenom',
    tier: 'olympian',
    icon: '🍁',
    accentColor: '#F87171',
    ratings: { speed: 91, endurance: 97, underwaters: 93, composure: 96, stroke: 96 },
  },
  {
    id: 'milak',
    name: 'Kristóf Milák',
    shortName: 'K. Milák',
    team: 'HUN',
    tagline: '200 Fly WR • Raw Power',
    tier: 'olympian',
    icon: '🦋',
    accentColor: '#34D399',
    ratings: { speed: 95, endurance: 93, underwaters: 91, composure: 88, stroke: 97 },
  },
  {
    id: 'peaty',
    name: 'Adam Peaty',
    shortName: 'A. Peaty',
    team: 'GBR',
    tagline: '100 Breast WR • Sprint Tempo',
    tier: 'olympian',
    icon: '🇬🇧',
    accentColor: '#60A5FA',
    ratings: { speed: 97, endurance: 76, underwaters: 85, composure: 94, stroke: 96 },
  },
  {
    id: 'lochte',
    name: 'Ryan Lochte',
    shortName: 'R. Lochte',
    team: 'USA',
    tagline: '200 IM Legend • Back-Half Grit',
    tier: 'olympian',
    icon: '🐊',
    accentColor: '#FB923C',
    ratings: { speed: 90, endurance: 95, underwaters: 97, composure: 91, stroke: 94 },
  },
  {
    id: 'peirsol',
    name: 'Aaron Peirsol',
    shortName: 'A. Peirsol',
    team: 'USA',
    tagline: '200 Back WR (1:51.92) • Pure Stroke',
    tier: 'olympian',
    icon: '🏅',
    accentColor: '#38BDF8',
    ratings: { speed: 88, endurance: 94, underwaters: 92, composure: 95, stroke: 99 },
  },
  {
    id: 'proud',
    name: 'Ben Proud',
    shortName: 'B. Proud',
    team: 'GBR',
    tagline: '50 Free Silver • Lightning Start',
    tier: 'olympian',
    icon: '⚡',
    accentColor: '#93C5FD',
    ratings: { speed: 98, endurance: 70, underwaters: 88, composure: 91, stroke: 90 },
  },
  {
    id: 'manaoudou',
    name: 'Florent Manaudou',
    shortName: 'F. Manaudou',
    team: 'FRA',
    tagline: '4× Olympic 50 Free Medalist',
    tier: 'olympian',
    icon: '💪',
    accentColor: '#60A5FA',
    ratings: { speed: 97, endurance: 71, underwaters: 86, composure: 93, stroke: 89 },
  },
  {
    id: 'martens',
    name: 'Lukas Märtens',
    shortName: 'L. Märtens',
    team: 'GER',
    tagline: '400 Free Gold • Relentless Pace',
    tier: 'olympian',
    icon: '🇩🇪',
    accentColor: '#FBBF24',
    ratings: { speed: 89, endurance: 98, underwaters: 87, composure: 92, stroke: 93 },
  },
  {
    id: 'armstrong',
    name: 'Hunter Armstrong',
    shortName: 'H. Armstrong',
    team: 'USA',
    tagline: '50 Back WR • Relay Anchor',
    tier: 'olympian',
    icon: '🦅',
    accentColor: '#F87171',
    ratings: { speed: 94, endurance: 84, underwaters: 95, composure: 90, stroke: 92 },
  },
  {
    id: 'ceccon',
    name: 'Thomas Ceccon',
    shortName: 'T. Ceccon',
    team: 'ITA',
    tagline: '100 Back WR • Long-Lever Magic',
    tier: 'olympian',
    icon: '🇮🇹',
    accentColor: '#4ADE80',
    ratings: { speed: 94, endurance: 89, underwaters: 94, composure: 91, stroke: 97 },
  },
  {
    id: 'coetze',
    name: 'Pieter Coetze',
    shortName: 'P. Coetze',
    team: 'RSA',
    tagline: 'Rising Backstroke Speedster',
    tier: 'olympian',
    icon: '🇿🇦',
    accentColor: '#34D399',
    ratings: { speed: 92, endurance: 88, underwaters: 93, composure: 89, stroke: 91 },
  },
  {
    id: 'litherland',
    name: 'Jay Litherland',
    shortName: 'J. Litherland',
    team: 'USA',
    tagline: 'Dynamo Alum • Olympic Silver',
    tier: 'olympian',
    icon: '💚',
    accentColor: '#D6E800',
    ratings: { speed: 85, endurance: 97, underwaters: 90, composure: 95, stroke: 93 },
  },

  // ================= HALLIGAN FAMILY & LOCAL WILDCARDS (7) =================
  {
    id: 'uncle-tim',
    name: 'Uncle Tim',
    shortName: 'Uncle Tim',
    team: 'GT',
    tagline: 'Georgia Tech • U.S. Olympic Trials',
    tier: 'wildcard',
    icon: '🐝',
    accentColor: '#B3A369',
    ratings: { speed: 86, endurance: 92, underwaters: 89, composure: 96, stroke: 94 },
  },
  {
    id: 'coach-dad',
    name: 'Coach Dad (Michael)',
    shortName: 'Coach Dad',
    team: 'DHS',
    tagline: 'Dunwoody Head Coach • Ice in Veins',
    tier: 'wildcard',
    icon: '⏱️',
    accentColor: '#FACC15',
    ratings: { speed: 74, endurance: 84, underwaters: 82, composure: 98, stroke: 91 },
  },
  {
    id: 'ryan-halligan',
    name: 'Ryan Halligan',
    shortName: 'Ryan H.',
    team: 'FAM',
    tagline: 'Big Brother • Ironman Engine',
    tier: 'wildcard',
    icon: '🚴',
    accentColor: '#38BDF8',
    ratings: { speed: 79, endurance: 93, underwaters: 80, composure: 92, stroke: 84 },
  },
  {
    id: 'mom-halligan',
    name: 'Swim Mom (Halligan)',
    shortName: 'Swim Mom',
    team: 'FAM',
    tagline: 'Bleacher Roar & Snack Bag • Unshakeable',
    tier: 'wildcard',
    icon: '📣',
    accentColor: '#F472B6',
    ratings: { speed: 56, endurance: 78, underwaters: 48, composure: 99, stroke: 62 },
  },
  {
    id: 'parker-wheeler',
    name: 'Parker Wheeler',
    shortName: 'Parker W.',
    team: 'SA',
    tagline: 'SwimAtlanta Rival • Front-Half Flyer',
    tier: 'wildcard',
    icon: '🔥',
    accentColor: '#EF4444',
    ratings: { speed: 92, endurance: 74, underwaters: 87, composure: 80, stroke: 86 },
  },
  {
    id: 'thomas-dynamo',
    name: 'Thomas (Age 14)',
    shortName: 'Thomas H.',
    team: 'DYNA',
    tagline: '#DynaDNA • Future Brisbane Legend',
    tier: 'wildcard',
    icon: '🐊',
    accentColor: '#D6E800',
    ratings: { speed: 83, endurance: 86, underwaters: 92, composure: 91, stroke: 93 },
  },
  {
    id: 'branches-lifeguard',
    name: 'Branches Lifeguard',
    shortName: 'Lifeguard',
    team: 'BRNC',
    tagline: 'Whistle Ready • Strictly Deck-Only',
    tier: 'wildcard',
    icon: '🛟',
    accentColor: '#FB923C',
    ratings: { speed: 64, endurance: 58, underwaters: 52, composure: 88, stroke: 60 },
  },

  // ================= SUPER BAD / BUST TIER (10 Disaster Pulls!) =================
  {
    id: 'eric-the-eel',
    name: 'Eric “The Eel”',
    shortName: 'Eric The Eel',
    team: 'EQG',
    tagline: 'Sydney 2000 Folk Hero • Zero Technique, S- Heart',
    tier: 'bust',
    icon: '🐍',
    accentColor: '#F43F5E',
    ratings: { speed: 38, endurance: 28, underwaters: 20, composure: 92, stroke: 24 },
  },
  {
    id: 'belly-flop-chad',
    name: 'Belly-Flop Chad',
    shortName: 'Chad',
    team: 'BRO',
    tagline: 'Cannonball Specialist • Zero Streamline',
    tier: 'bust',
    icon: '💦',
    accentColor: '#FB7185',
    ratings: { speed: 44, endurance: 34, underwaters: 18, composure: 55, stroke: 26 },
  },
  {
    id: 'floaties-freddy',
    name: 'Floaties Freddy',
    shortName: 'Freddy',
    team: 'KID',
    tagline: 'Still Wears Water Wings • Shallow End Only',
    tier: 'bust',
    icon: '🐥',
    accentColor: '#F43F5E',
    ratings: { speed: 25, endurance: 32, underwaters: 15, composure: 42, stroke: 22 },
  },
  {
    id: 'goggles-greg',
    name: 'Leaky-Goggles Greg',
    shortName: 'Greg',
    team: 'REC',
    tagline: 'Can’t See the Wall • Missed Every Turn',
    tier: 'bust',
    icon: '🥽',
    accentColor: '#EF4444',
    ratings: { speed: 48, endurance: 52, underwaters: 22, composure: 30, stroke: 36 },
  },
  {
    id: 'doggy-paddle-dave',
    name: 'Doggy-Paddle Dave',
    shortName: 'Dave',
    team: 'DOG',
    tagline: 'Head-Up Freestyle • Refuses to Flip Turn',
    tier: 'bust',
    icon: '🐶',
    accentColor: '#F43F5E',
    ratings: { speed: 34, endurance: 45, underwaters: 16, composure: 60, stroke: 20 },
  },
  {
    id: 'lap-lane-larry',
    name: 'Lap-Lane Larry',
    shortName: 'Larry',
    team: 'YMCA',
    tagline: 'Slow Breaststroke in the Fast Lane',
    tier: 'bust',
    icon: '🐢',
    accentColor: '#FB7185',
    ratings: { speed: 36, endurance: 64, underwaters: 24, composure: 48, stroke: 35 },
  },
  {
    id: 'cramp-carl',
    name: 'Pizza-Warmup Carl',
    shortName: 'Carl',
    team: 'OOF',
    tagline: 'Ate 4 Slices Before Finals • Instant Cramp',
    tier: 'bust',
    icon: '🍕',
    accentColor: '#EF4444',
    ratings: { speed: 68, endurance: 19, underwaters: 42, composure: 28, stroke: 44 },
  },
  {
    id: 'wrong-heat-wes',
    name: 'False-Start Wes',
    shortName: 'Wes',
    team: 'DQ',
    tagline: 'Dived In During the Backstroke Heat',
    tier: 'bust',
    icon: '🚨',
    accentColor: '#EF4444',
    ratings: { speed: 58, endurance: 50, underwaters: 40, composure: 14, stroke: 46 },
  },
  {
    id: 'cold-water-kevin',
    name: 'Cold-Water Kevin',
    shortName: 'Kevin',
    team: 'BRR',
    tagline: 'Takes 20 Minutes Just to Toe-Dip',
    tier: 'bust',
    icon: '🥶',
    accentColor: '#F43F5E',
    ratings: { speed: 30, endurance: 38, underwaters: 25, composure: 22, stroke: 32 },
  },
  {
    id: 'sinking-sam',
    name: 'Sinking Sam',
    shortName: 'Sam',
    team: 'ANC',
    tagline: 'Human Anchor • Negative Buoyancy',
    tier: 'bust',
    icon: '⚓',
    accentColor: '#DC2626',
    ratings: { speed: 22, endurance: 26, underwaters: 14, composure: 35, stroke: 18 },
  },
];

// ================= SELECTABLE MEETS IN BUILD A SWIMMER =================
export type BuildMeetId =
  | 'branches-dual'
  | 'ghsa-state'
  | 'dynamo-invite'
  | 'ncaa-finals'
  | 'us-trials'
  | 'brisbane-final'
  | 'legends-wr';

export interface BuildMeetDef {
  id: BuildMeetId;
  name: string;
  shortName: string;
  location: string;
  icon: string;
  course: 'SCY' | 'LCM';
  difficultyLabel: string;
  difficultyColor: string;
  /** Seconds added to (or subtracted from) Olympic Gold pace for the #1 rival on a 200 */
  rivalPaceOffset200: number;
  isOlympicArena: boolean;
  recordLabel: string;
  lpGold: number;
  lpPodium: number;
  lpFinish: number;
  rivals: {
    name: string;
    shortName: string;
    team: string;
    capColor: string;
    suitColor: string;
    offset: number;
    pacing: RivalConfig['pacing'];
    lane: number;
    isMain?: boolean;
  }[];
}

export const BUILD_MEETS: BuildMeetDef[] = [
  {
    id: 'branches-dual',
    name: 'Branches Summer Dual',
    shortName: 'Branches',
    location: 'Dunwoody, GA',
    icon: '🐊',
    course: 'SCY',
    difficultyLabel: 'Easy',
    difficultyColor: '#4ADE80',
    rivalPaceOffset200: 14.5,
    isOlympicArena: false,
    recordLabel: 'POOL REC',
    lpGold: 12,
    lpPodium: 8,
    lpFinish: 5,
    rivals: [
      { name: 'Floaties Freddy', shortName: 'Freddy', team: 'KID', capColor: '#FACC15', suitColor: '#0F172A', offset: 6.2, pacing: 'frontHalf', lane: 1 },
      { name: 'Lap-Lane Larry', shortName: 'Larry', team: 'YMCA', capColor: '#60A5FA', suitColor: '#1E293B', offset: 4.1, pacing: 'even', lane: 2 },
      { name: 'Liam Brooks', shortName: 'L. Brooks', team: 'SPAL', capColor: '#38BDF8', suitColor: '#0F172A', offset: 1.5, pacing: 'even', lane: 3 },
      { name: 'Noah Patel', shortName: 'N. Patel', team: 'DWDY', capColor: '#16A34A', suitColor: '#052E16', offset: 0.0, pacing: 'frontHalf', lane: 5, isMain: true },
      { name: 'Owen Carter', shortName: 'O. Carter', team: 'BRNC', capColor: '#D6E800', suitColor: '#0F172A', offset: 2.1, pacing: 'negative', lane: 6 },
      { name: 'Pizza-Warmup Carl', shortName: 'Carl', team: 'OOF', capColor: '#EF4444', suitColor: '#111827', offset: 3.4, pacing: 'frontHalf', lane: 7 },
      { name: 'Doggy-Paddle Dave', shortName: 'Dave', team: 'DOG', capColor: '#FB923C', suitColor: '#1E293B', offset: 7.5, pacing: 'even', lane: 8 },
    ],
  },
  {
    id: 'ghsa-state',
    name: 'GHSA State Finals',
    shortName: 'GHSA State',
    location: 'Georgia Tech Pool',
    icon: '🐾',
    course: 'SCY',
    difficultyLabel: 'Varsity',
    difficultyColor: '#38BDF8',
    rivalPaceOffset200: 8.2,
    isOlympicArena: false,
    recordLabel: 'STATE REC',
    lpGold: 18,
    lpPodium: 12,
    lpFinish: 8,
    rivals: [
      { name: 'Mason Reed', shortName: 'M. Reed', team: 'WAL', capColor: '#2563EB', suitColor: '#0F172A', offset: 2.9, pacing: 'even', lane: 1 },
      { name: 'Caleb Vance', shortName: 'C. Vance', team: 'MAR', capColor: '#FACC15', suitColor: '#1E3A8A', offset: 2.0, pacing: 'negative', lane: 2 },
      { name: 'Ethan Kim', shortName: 'E. Kim', team: 'CHM', capColor: '#0EA5E9', suitColor: '#0F172A', offset: 0.85, pacing: 'even', lane: 3 },
      { name: 'Parker Wheeler', shortName: 'P. Wheeler', team: 'SA', capColor: '#DC2626', suitColor: '#111827', offset: 0.0, pacing: 'frontHalf', lane: 5, isMain: true },
      { name: 'Lucas Hayes', shortName: 'L. Hayes', team: 'LAM', capColor: '#A855F7', suitColor: '#0F172A', offset: 1.2, pacing: 'negative', lane: 6 },
      { name: 'Cole Bennett', shortName: 'C. Bennett', team: 'BRK', capColor: '#16A34A', suitColor: '#052E16', offset: 2.3, pacing: 'even', lane: 7 },
      { name: 'Dylan Ortiz', shortName: 'D. Ortiz', team: 'DHS', capColor: '#FACC15', suitColor: '#1E293B', offset: 3.1, pacing: 'frontHalf', lane: 8 },
    ],
  },
  {
    id: 'dynamo-invite',
    name: 'Dynamo Classic Invite',
    shortName: 'Dynamo',
    location: 'Chamblee, GA',
    icon: '💚',
    course: 'SCY',
    difficultyLabel: 'Club Elite',
    difficultyColor: '#D6E800',
    rivalPaceOffset200: 5.0,
    isOlympicArena: false,
    recordLabel: 'MEET REC',
    lpGold: 22,
    lpPodium: 16,
    lpFinish: 10,
    rivals: [
      { name: 'Tanner Cole', shortName: 'T. Cole', team: 'MAC', capColor: '#3B82F6', suitColor: '#0F172A', offset: 2.4, pacing: 'even', lane: 1 },
      { name: 'Jake Morales', shortName: 'J. Morales', team: 'SPAC', capColor: '#10B981', suitColor: '#064E3B', offset: 1.6, pacing: 'negative', lane: 2 },
      { name: 'Thomas (Age 14)', shortName: 'Thomas H.', team: 'DYNA', capColor: '#D6E800', suitColor: '#051610', offset: 0.65, pacing: 'negative', lane: 3 },
      { name: 'Parker Wheeler', shortName: 'P. Wheeler', team: 'SA', capColor: '#EF4444', suitColor: '#111827', offset: 0.0, pacing: 'frontHalf', lane: 5, isMain: true },
      { name: 'Grant Mercer', shortName: 'G. Mercer', team: 'DYNA', capColor: '#D6E800', suitColor: '#111827', offset: 1.0, pacing: 'even', lane: 6 },
      { name: 'Eliot Park', shortName: 'E. Park', team: 'GA', capColor: '#DC2626', suitColor: '#0F172A', offset: 1.9, pacing: 'negative', lane: 7 },
      { name: 'Samir Rao', shortName: 'S. Rao', team: 'SA', capColor: '#F97316', suitColor: '#0F172A', offset: 2.8, pacing: 'frontHalf', lane: 8 },
    ],
  },
  {
    id: 'ncaa-finals',
    name: 'NCAA D1 Finals',
    shortName: 'NCAA D1',
    location: 'Indianapolis, IN',
    icon: '🏛️',
    course: 'SCY',
    difficultyLabel: 'All-American',
    difficultyColor: '#FB923C',
    rivalPaceOffset200: 2.1,
    isOlympicArena: false,
    recordLabel: 'NCAA REC',
    lpGold: 28,
    lpPodium: 20,
    lpFinish: 12,
    rivals: [
      { name: 'B. Foster', shortName: 'B. Foster', team: 'TEX', capColor: '#EA580C', suitColor: '#111827', offset: 1.85, pacing: 'negative', lane: 1 },
      { name: 'J. Lasco', shortName: 'J. Lasco', team: 'CAL', capColor: '#FACC15', suitColor: '#0A2540', offset: 1.2, pacing: 'even', lane: 2 },
      { name: 'H. Kós', shortName: 'H. Kós', team: 'TEX', capColor: '#EA580C', suitColor: '#0F172A', offset: 0.35, pacing: 'negative', lane: 3 },
      { name: 'L. Marchand', shortName: 'L. Marchand', team: 'ASU', capColor: '#F59E0B', suitColor: '#7F1D1D', offset: 0.0, pacing: 'negative', lane: 5, isMain: true },
      { name: 'A. Chaney', shortName: 'A. Chaney', team: 'FLA', capColor: '#2563EB', suitColor: '#EA580C', offset: 0.75, pacing: 'frontHalf', lane: 6 },
      { name: 'Uncle Tim', shortName: 'Uncle Tim', team: 'GT', capColor: '#B3A369', suitColor: '#0F172A', offset: 1.5, pacing: 'even', lane: 7 },
      { name: 'J. Crooks', shortName: 'J. Crooks', team: 'TENN', capColor: '#FB923C', suitColor: '#111827', offset: 2.1, pacing: 'frontHalf', lane: 8 },
    ],
  },
  {
    id: 'us-trials',
    name: 'U.S. Olympic Trials',
    shortName: 'U.S. Trials',
    location: 'Lucas Oil Stadium',
    icon: '🇺🇸',
    course: 'LCM',
    difficultyLabel: 'Pro',
    difficultyColor: '#60A5FA',
    rivalPaceOffset200: 1.0,
    isOlympicArena: true,
    recordLabel: 'TRIALS CUT',
    lpGold: 32,
    lpPodium: 22,
    lpFinish: 15,
    rivals: [
      { name: 'Jay Litherland', shortName: 'J. Litherland', team: 'USA', capColor: '#D6E800', suitColor: '#0A3161', offset: 2.0, pacing: 'negative', lane: 1 },
      { name: 'Jack Aikins', shortName: 'J. Aikins', team: 'USA', capColor: '#38BDF8', suitColor: '#0A3161', offset: 1.35, pacing: 'even', lane: 2 },
      { name: 'Hunter Armstrong', shortName: 'H. Armstrong', team: 'USA', capColor: '#EF4444', suitColor: '#0A3161', offset: 0.55, pacing: 'frontHalf', lane: 3 },
      { name: 'Ryan Murphy', shortName: 'R. Murphy', team: 'USA', capColor: '#DC2626', suitColor: '#0A3161', offset: 0.0, pacing: 'even', lane: 5, isMain: true },
      { name: 'Keaton Jones', shortName: 'K. Jones', team: 'USA', capColor: '#60A5FA', suitColor: '#0A3161', offset: 0.85, pacing: 'negative', lane: 6 },
      { name: 'Bobby Finke', shortName: 'B. Finke', team: 'USA', capColor: '#2563EB', suitColor: '#0A3161', offset: 1.5, pacing: 'negative', lane: 7 },
      { name: 'Caeleb Dressel', shortName: 'C. Dressel', team: 'USA', capColor: '#FACC15', suitColor: '#0A3161', offset: 1.8, pacing: 'frontHalf', lane: 8 },
    ],
  },
  {
    id: 'brisbane-final',
    name: 'Brisbane 2032 Olympic Final',
    shortName: 'Olympics',
    location: 'Brisbane, Australia',
    icon: '🥇',
    course: 'LCM',
    difficultyLabel: 'Olympic',
    difficultyColor: '#FACC15',
    rivalPaceOffset200: 0.0,
    isOlympicArena: true,
    recordLabel: 'GOLD PACE',
    lpGold: 38,
    lpPodium: 26,
    lpFinish: 18,
    rivals: [
      { name: 'Riku Matsuyama', shortName: 'R. Matsuyama', team: 'JPN', capColor: '#E11D48', suitColor: '#0F172A', offset: 2.1, pacing: 'negative', lane: 1 },
      { name: 'Pieter Coetze', shortName: 'P. Coetze', team: 'RSA', capColor: '#15803D', suitColor: '#FACC15', offset: 1.35, pacing: 'frontHalf', lane: 2 },
      { name: 'Hubert Kós', shortName: 'H. Kós', team: 'HUN', capColor: '#16A34A', suitColor: '#111827', offset: 0.45, pacing: 'negative', lane: 3 },
      { name: 'Léon Marchand', shortName: 'L. Marchand', team: 'FRA', capColor: '#2563EB', suitColor: '#0F172A', offset: 0.0, pacing: 'negative', lane: 5, isMain: true },
      { name: 'Ryan Murphy', shortName: 'R. Murphy', team: 'USA', capColor: '#DC2626', suitColor: '#0A3161', offset: 0.75, pacing: 'even', lane: 6 },
      { name: 'Thomas Ceccon', shortName: 'T. Ceccon', team: 'ITA', capColor: '#0EA5E9', suitColor: '#0F172A', offset: 1.15, pacing: 'frontHalf', lane: 7 },
      { name: 'Cameron McEvoy', shortName: 'C. McEvoy', team: 'AUS', capColor: '#EAB308', suitColor: '#14532D', offset: 1.75, pacing: 'frontHalf', lane: 8 },
    ],
  },
  {
    id: 'legends-wr',
    name: 'All-Time Legends WR Final',
    shortName: 'WR Legends',
    location: 'Hall of Fame Arena',
    icon: '👑',
    course: 'LCM',
    difficultyLabel: 'Mythic',
    difficultyColor: '#F43F5E',
    rivalPaceOffset200: -0.65,
    isOlympicArena: true,
    recordLabel: 'WORLD REC',
    lpGold: 55,
    lpPodium: 35,
    lpFinish: 22,
    rivals: [
      { name: 'Katie Ledecky', shortName: 'K. Ledecky', team: 'USA', capColor: '#F59E0B', suitColor: '#0A3161', offset: 1.05, pacing: 'negative', lane: 1 },
      { name: 'David Popovici', shortName: 'D. Popovici', team: 'ROU', capColor: '#38BDF8', suitColor: '#0F172A', offset: 0.75, pacing: 'even', lane: 2 },
      { name: 'Pan Zhanle', shortName: 'Pan Zhanle', team: 'CHN', capColor: '#FB7185', suitColor: '#7F1D1D', offset: 0.25, pacing: 'frontHalf', lane: 3 },
      { name: 'Michael Phelps', shortName: 'M. Phelps', team: 'USA', capColor: '#FACC15', suitColor: '#051610', offset: 0.0, pacing: 'negative', lane: 5, isMain: true },
      { name: 'Aaron Peirsol', shortName: 'A. Peirsol', team: 'USA', capColor: '#60A5FA', suitColor: '#0A3161', offset: 0.4, pacing: 'even', lane: 6 },
      { name: 'Ian Thorpe', shortName: 'I. Thorpe', team: 'AUS', capColor: '#4ADE80', suitColor: '#052E16', offset: 0.65, pacing: 'negative', lane: 7 },
      { name: 'Caeleb Dressel', shortName: 'C. Dressel', team: 'USA', capColor: '#FDE047', suitColor: '#0A3161', offset: 0.9, pacing: 'frontHalf', lane: 8 },
    ],
  },
];

export function getBuildMeetDef(meetId: BuildMeetId): BuildMeetDef {
  return BUILD_MEETS.find((m) => m.id === meetId) ?? BUILD_MEETS[5];
}

/** Deterministic mulberry32 PRNG for Daily Build same-seed challenges */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function hashDateSeed(dateKey: string, eventId: PlayableEventId): number {
  const str = `build-swimmer-v14-${dateKey}-${eventId}`;
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Generates a shuffled deck of all 45 swimmers (no repeats in a single build) */
export function generateLegendDeck(seed: number): LegendSwimmer[] {
  const rng = createSeededRng(seed);
  const pool = [...LEGEND_SWIMMERS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export interface LockedTraitPick {
  traitId: BuildTraitId;
  legend: LegendSwimmer;
  rating: number;
}

export interface BuildEvaluation {
  /** Internal numeric score (0–99) used for physics & best-grade persistence */
  score: number;
  grade: LetterGrade;
  synergyBonus: number;
  archetype: string;
  projectedTimeSec: number;
  course: 'SCY' | 'LCM';
}

/** Event-specific weights so 50 Free rewards Speed while 200 Back rewards Underwaters + Endurance */
export function getTraitWeightsForEvent(
  eventId: PlayableEventId
): Record<BuildTraitId, number> {
  if (eventId === '50-fr') {
    return { speed: 0.36, endurance: 0.08, underwaters: 0.22, composure: 0.16, stroke: 0.18 };
  }
  if (eventId === '100-bk') {
    return { speed: 0.24, endurance: 0.14, underwaters: 0.28, composure: 0.14, stroke: 0.20 };
  }
  if (eventId === '200-im') {
    return { speed: 0.18, endurance: 0.24, underwaters: 0.22, composure: 0.12, stroke: 0.24 };
  }
  return { speed: 0.18, endurance: 0.24, underwaters: 0.24, composure: 0.12, stroke: 0.22 };
}

export function evaluateBuild(
  picks: Partial<Record<BuildTraitId, LockedTraitPick>>,
  eventId: PlayableEventId,
  meetId: BuildMeetId = 'brisbane-final'
): BuildEvaluation {
  const weights = getTraitWeightsForEvent(eventId);
  let weightedSum = 0;
  let weightTotal = 0;
  let allFilled = true;
  let allAbove88 = true;

  for (const t of BUILD_TRAITS) {
    const p = picks[t.id];
    if (!p) {
      allFilled = false;
      allAbove88 = false;
      continue;
    }
    weightedSum += p.rating * weights[t.id];
    weightTotal += weights[t.id];
    if (p.rating < 88) allAbove88 = false;
  }

  const baseAvg = weightTotal > 0 ? weightedSum / weightTotal : 0;
  const synergyBonus = allFilled && allAbove88 ? 2 : 0;
  const score = Math.min(99, Math.max(0, Math.round(baseAvg + synergyBonus)));
  const grade = ratingToLetterGrade(score);

  const spd = picks.speed?.rating ?? 0;
  const end = picks.endurance?.rating ?? 0;
  const uw = picks.underwaters?.rating ?? 0;
  const cmp = picks.composure?.rating ?? 0;
  const tec = picks.stroke?.rating ?? 0;

  let archetype = 'All-Around Contender';
  if (score >= 98) archetype = 'Mythic GOAT Build';
  else if (score >= 95) archetype = 'Olympic Legend Build';
  else if (allFilled && allAbove88) archetype = '5-Tool Olympic Phenom';
  else if (score < 36) archetype = 'Human Anchor (Needs Floaties)';
  else if (score < 50) archetype = 'Doggy-Paddle Survivor';
  else if (score < 64) archetype = 'Rec-Pool Wildcard';
  else if (score < 76) archetype = 'Summer League Grinder';
  else if (uw >= 95 && uw >= spd) archetype = 'Underwater Missile';
  else if (spd >= 95) archetype = 'Pure Sprint Demon';
  else if (end >= 95) archetype = 'Infinite Iron Lung';
  else if (cmp >= 95) archetype = 'Ice-Cold Clutch Closer';
  else if (tec >= 95) archetype = 'Stroke-Rate Technician';

  const ev = PLAYABLE_EVENTS[eventId];
  const meet = getBuildMeetDef(meetId);
  const goldBase =
    meet.course === 'LCM'
      ? ev.olympicGoldScySec * ev.lcmFactor
      : ev.olympicGoldScySec;
  const distScale = ev.distanceYards === 50 ? 0.24 : ev.distanceYards === 100 ? 0.48 : 1.0;

  // Smooth curve across 15..99 score: 96 = Gold pace, 99 = WR pace, 40 = +16.8s back (on 200)
  const deltaFromGold = (96 - Math.max(15, score)) * 0.28 * distScale;
  const projectedTimeSec = Number(
    Math.max(goldBase - 0.9 * distScale, goldBase + deltaFromGold).toFixed(2)
  );

  return { score, grade, synergyBonus, archetype, projectedTimeSec, course: meet.course };
}

export function buildSwimmerRaceConfig(
  picks: Record<BuildTraitId, LockedTraitPick>,
  eventId: PlayableEventId,
  meetId: BuildMeetId = 'brisbane-final',
  secretBoost = false
): RaceConfig {
  const ev = PLAYABLE_EVENTS[eventId];
  const meet = getBuildMeetDef(meetId);
  const evalRes = evaluateBuild(picks, eventId, meetId);
  const goldBase =
    meet.course === 'LCM'
      ? ev.olympicGoldScySec * ev.lcmFactor
      : ev.olympicGoldScySec;
  const distScale = ev.distanceYards === 50 ? 0.24 : ev.distanceYards === 100 ? 0.48 : 1.0;
  const leadTargetSec = Number(
    (goldBase + meet.rivalPaceOffset200 * distScale).toFixed(2)
  );

  const rivals: RivalConfig[] = meet.rivals.map((r) => ({
    id: `bs-${meet.id}-rival-${r.lane}`,
    name: r.name,
    shortName: r.shortName,
    team: r.team,
    capColor: r.capColor,
    suitColor: r.suitColor,
    targetTimeSec: Number((leadTargetSec + r.offset * distScale).toFixed(2)),
    pacing: r.pacing,
    laneNumber: r.lane,
    isMainRival: r.isMain,
  }));

  const strokeVal = picks.stroke.rating;

  return {
    id: `build-swimmer-${meet.id}-${eventId}-${Date.now()}`,
    title: `${meet.name} • Grade ${evalRes.grade}`,
    subtitle: `${evalRes.archetype} • ${meet.location}`,
    eventLabel: `${ev.label} (${meet.course})`,
    distanceYards: ev.distanceYards,
    strokeProfile: ev.strokeProfile,
    poolCourse: meet.course,
    visualLengths: ev.visualLengths,
    gameplayTargetSec: ev.gameplayTargetSec,
    playerTargetTimeSec: evalRes.projectedTimeSec,
    yardsPerVisualLength: ev.yardsPerVisualLength,
    playerName: 'Custom Thomas',
    playerTeam: 'BUILD',
    playerCapColor: TEAM_USA_THEME.capColor,
    playerSuitColor: '#0A3161',
    playerAccentColor: '#FACC15',
    playerLaneNumber: 4,
    laneCount: 8,
    stats: {
      speed: picks.speed.rating,
      endurance: picks.endurance.rating,
      underwaters: picks.underwaters.rating,
      composure: picks.composure.rating,
      strokeRatings: {
        backstroke: strokeVal,
        freestyle: strokeVal,
        butterfly: strokeVal,
        breaststroke: strokeVal,
      },
    },
    fatigue: 12,
    taperBonus: 92,
    startingStamina: 100,
    goldTurnBoostMult: 1 + Math.max(0, picks.underwaters.rating - 85) * 0.012,
    staminaRecoveryMult: 1 + Math.max(0, picks.endurance.rating - 85) * 0.01,
    startBoostMult: 1 + Math.max(0, picks.composure.rating - 85) * 0.01,
    hasMirroredGoggles: true,
    suitVisualTier: evalRes.score >= 88 ? 'gold' : evalRes.score >= 70 ? 'carbon' : 'standard',
    isOlympicArena: meet.isOlympicArena,
    recordLine: { label: meet.recordLabel, targetTimeSec: leadTargetSec },
    secretBoost,
    rivals,
    seed: Math.floor(Date.now() % 100000),
  };
}
