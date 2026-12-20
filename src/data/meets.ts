import type { PlayableEventId } from '../engine/balance';
import type { RivalConfig } from '../engine/raceEngine';
import type { CollegeDef } from './colleges';

export type MeetAct = 1 | 2 | 3 | 4;

export interface MeetRivalTemplate {
  id: string;
  name: string;
  shortName: string;
  team: string;
  capColor: string;
  suitColor: string;
  /** Offset in seconds relative to meet target pace (negative = faster!) */
  offset200Sec: number;
  pacing: 'frontHalf' | 'even' | 'negative';
  laneNumber: number;
  isMainRival?: boolean;
}

export interface MeetDefinition {
  id: string;
  order: number; // 1..13 (1-12 season + trials, 13 = Olympic Finals)
  act: MeetAct;
  name: string;
  shortName: string;
  venue: string;
  ageLabel: string;
  course: 'SCY' | 'LCM';
  laneCount: 6 | 8;
  playerLaneNumber: number;
  /** Fraction from baseline (0) to Olympic Gold (1) for the meet's winning benchmark */
  difficultyFactor: number;
  targetLabel200Bk?: string;
  blurb: string;
  hasJackpot?: boolean;
  advanceRequirement: 'finish' | 'top6' | 'top4' | 'top2' | 'gold';
  trainingTurnsBefore: number;
  branch?: 'usa' | 'taiwan';
  rivals: MeetRivalTemplate[];
}

export const COLLEGE_RIVAL_MAP: Record<string, { name: string; tag: string; color: string }> = {
  texas: { name: 'Cal', tag: 'CAL', color: '#003262' },
  cal: { name: 'Texas', tag: 'TEX', color: '#BF5700' },
  florida: { name: 'Auburn', tag: 'AUB', color: '#0C2340' },
  indiana: { name: 'Michigan', tag: 'MICH', color: '#00274C' },
  stanford: { name: 'Cal', tag: 'CAL', color: '#003262' },
  asu: { name: 'Texas', tag: 'TEX', color: '#BF5700' },
  'nc-state': { name: 'Virginia', tag: 'UVA', color: '#232D4B' },
  uva: { name: 'Virginia Tech', tag: 'VT', color: '#630031' },
  uga: { name: 'Georgia Tech', tag: 'GT', color: '#003057' },
  michigan: { name: 'Ohio State', tag: 'OSU', color: '#BB0000' },
  tennessee: { name: 'Georgia', tag: 'UGA', color: '#BA0C2F' },
  auburn: { name: 'Florida', tag: 'UF', color: '#0021A5' },
  alabama: { name: 'Auburn', tag: 'AUB', color: '#0C2340' },
  'virginia-tech': { name: 'Virginia', tag: 'UVA', color: '#232D4B' },
  louisville: { name: 'Indiana', tag: 'IND', color: '#990000' },
  'ohio-state': { name: 'Michigan', tag: 'MICH', color: '#00274C' },
  gt: { name: 'Georgia', tag: 'UGA', color: '#BA0C2F' },
  'notre-dame': { name: 'Indiana', tag: 'IND', color: '#990000' },
  duke: { name: 'NC State', tag: 'NCST', color: '#CC0000' },
  usc: { name: 'Stanford', tag: 'STAN', color: '#8C1515' },
  'wake-forest': { name: 'Duke', tag: 'DUKE', color: '#003087' },
  'boston-college': { name: 'Virginia', tag: 'UVA', color: '#232D4B' },
  vanderbilt: { name: 'Tennessee', tag: 'TENN', color: '#FF8200' },
  'miami-ohio': { name: 'Buffalo', tag: 'UB', color: '#005BBB' },
  buffalo: { name: 'Miami (OH)', tag: 'MIA', color: '#C41230' },
};

export const MILESTONE_MEETS: MeetDefinition[] = [
  // ===================== ACT 1 — DYNAMO SWIM CLUB (Age 14–15) =====================
  {
    id: 'woodie-b-malone',
    order: 1,
    act: 1,
    name: 'Woodie B Malone Invitational',
    shortName: 'Woodie B Malone',
    venue: 'Dynamo Swim Center • Chamblee, GA',
    ageLabel: 'Age 14',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.01,
    targetLabel200Bk: 'Season Opener • AAAA Chase',
    blurb: 'Early-season opener on home deck. Set the tone with crisp walls!',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'sa-1', name: 'Preston Wheeler', shortName: 'P. Wheeler', team: 'SA', capColor: '#DC2626', suitColor: '#1E293B', offset200Sec: 2.3, pacing: 'even', laneNumber: 1 },
      { id: 'dyna-jerry', name: 'Jerry Tong', shortName: 'J. Tong', team: 'DYNA', capColor: '#009A44', suitColor: '#04381D', offset200Sec: 1.5, pacing: 'negative', laneNumber: 2 },
      { id: 'dyna-johnny', name: 'Johnny Kucek', shortName: 'J. Kucek', team: 'DYNA', capColor: '#009A44', suitColor: '#064E3B', offset200Sec: 0.0, pacing: 'even', laneNumber: 3, isMainRival: true },
      { id: 'dyna-noah', name: 'Noah Cruceanu', shortName: 'N. Cruceanu', team: 'DYNA', capColor: '#059669', suitColor: '#064E3B', offset200Sec: 1.1, pacing: 'frontHalf', laneNumber: 5 },
      { id: 'dyna-diego', name: 'Diego', shortName: 'Diego', team: 'DYNA', capColor: '#10B981', suitColor: '#04381D', offset200Sec: 2.6, pacing: 'even', laneNumber: 6 },
    ],
  },
  {
    id: 'dynamo-swimatlanta-dual',
    order: 2,
    act: 1,
    name: 'Dynamo vs. SwimAtlanta Dual',
    shortName: 'vs. SwimAtlanta',
    venue: 'Dynamo Swim Center • Chamblee, GA',
    ageLabel: 'Age 14',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.1,
    targetLabel200Bk: 'Beat Parker Wheeler',
    blurb: 'Dual-meet grudge match after the 0.28s medley relay heartbreaker!',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'preston-w', name: 'Preston Wheeler', shortName: 'P. Wheeler', team: 'SA', capColor: '#DC2626', suitColor: '#1E293B', offset200Sec: 2.8, pacing: 'even', laneNumber: 1 },
      { id: 'john-h', name: 'John Horback', shortName: 'J. Horback', team: 'SA', capColor: '#B91C1C', suitColor: '#1E293B', offset200Sec: 1.4, pacing: 'negative', laneNumber: 2 },
      { id: 'parker-w', name: 'Parker Wheeler', shortName: 'Parker W.', team: 'SA', capColor: '#EF4444', suitColor: '#0F172A', offset200Sec: 0.0, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
      { id: 'colin-w', name: 'Colin Wintermeyer', shortName: 'C. Wintermeyer', team: 'DYNA', capColor: '#009A44', suitColor: '#064E3B', offset200Sec: 1.1, pacing: 'even', laneNumber: 5 },
      { id: 'tyler-l', name: 'Tyler Lyu', shortName: 'T. Lyu', team: 'SA', capColor: '#991B1B', suitColor: '#1E293B', offset200Sec: 2.0, pacing: 'negative', laneNumber: 6 },
    ],
  },
  {
    id: 'ga-state-futures',
    order: 3,
    act: 1,
    name: 'GA Age Group State / Futures Qualifier',
    shortName: 'GA State / Futures',
    venue: 'Georgia Tech Pool • Atlanta, GA',
    ageLabel: 'Age 15',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.22,
    targetLabel200Bk: 'Futures Cut: 1:52.79',
    blurb: 'State bragging rights AND your ticket to match Charlotte’s Futures cut!',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'fut-1', name: 'Mason Brooks', shortName: 'M. Brooks', team: 'MAC', capColor: '#2563EB', suitColor: '#0F172A', offset200Sec: 2.4, pacing: 'even', laneNumber: 1 },
      { id: 'fut-2', name: 'Ethan Lin', shortName: 'E. Lin', team: 'BSS', capColor: '#0EA5E9', suitColor: '#0F172A', offset200Sec: 1.1, pacing: 'negative', laneNumber: 2 },
      { id: 'fut-parker', name: 'Parker Wheeler', shortName: 'Parker W.', team: 'SA', capColor: '#EF4444', suitColor: '#0F172A', offset200Sec: 0.0, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
      { id: 'fut-4', name: 'Caleb Davis', shortName: 'C. Davis', team: 'GOLD', capColor: '#EAB308', suitColor: '#1E293B', offset200Sec: 0.7, pacing: 'even', laneNumber: 5 },
      { id: 'fut-5', name: 'Yong King Tan', shortName: 'King Tan', team: 'DYNA', capColor: '#009A44', suitColor: '#04381D', offset200Sec: 1.7, pacing: 'negative', laneNumber: 6 },
    ],
  },

  // ===================== ACT 2 — DUNWOODY HIGH SCHOOL (Age 15–17) =====================
  {
    id: 'dunwoody-chamblee-dual',
    order: 4,
    act: 2,
    name: 'Dunwoody vs. Chamblee Dual Meet',
    shortName: 'vs. Chamblee',
    venue: 'DeKalb County Aquatic Center',
    ageLabel: 'Age 15',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.3,
    targetLabel200Bk: 'DeKalb Rivalry Opener',
    blurb: 'Your first varsity meet in Dunwoody Navy & Crimson—with Dad (Coach Michael Halligan) on deck!',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'ch-1', name: 'Liam Brooks', shortName: 'L. Brooks', team: 'CHAM', capColor: '#1D4ED8', suitColor: '#0F172A', offset200Sec: 2.5, pacing: 'even', laneNumber: 1 },
      { id: 'ch-2', name: 'Trey Watson', shortName: 'T. Watson', team: 'CHAM', capColor: '#FACC15', suitColor: '#1E293B', offset200Sec: 1.4, pacing: 'negative', laneNumber: 2 },
      { id: 'ch-3', name: 'Devon Brooks', shortName: 'D. Brooks', team: 'CHAM', capColor: '#1D4ED8', suitColor: '#0B1F3A', offset200Sec: 0.0, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
      { id: 'ch-5', name: 'Ben Hayes', shortName: 'B. Hayes', team: 'DHS', capColor: '#C8102E', suitColor: '#0B1F3A', offset200Sec: 0.9, pacing: 'even', laneNumber: 5 },
      { id: 'ch-6', name: 'Jack Reed', shortName: 'J. Reed', team: 'CHAM', capColor: '#FACC15', suitColor: '#1E293B', offset200Sec: 1.9, pacing: 'even', laneNumber: 6 },
    ],
  },
  {
    id: 'dekalb-county-champs',
    order: 5,
    act: 2,
    name: 'DeKalb County Championships',
    shortName: 'DeKalb County',
    venue: 'Chamblee / DeKalb Aquatic Center',
    ageLabel: 'Age 16',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.38,
    targetLabel200Bk: 'County Title',
    blurb: 'Loud bleachers, school pride, and every county rival chasing the banner!',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'dk-1', name: 'Noah Bennett', shortName: 'N. Bennett', team: 'LAKES', capColor: '#6D28D9', suitColor: '#0F172A', offset200Sec: 2.2, pacing: 'even', laneNumber: 1 },
      { id: 'dk-2', name: 'Sam Porter', shortName: 'S. Porter', team: 'DRUID', capColor: '#DC2626', suitColor: '#1E293B', offset200Sec: 1.2, pacing: 'negative', laneNumber: 2 },
      { id: 'dk-3', name: 'Parker Wheeler', shortName: 'Parker W.', team: 'MHS', capColor: '#EF4444', suitColor: '#111827', offset200Sec: 0.0, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
      { id: 'dk-5', name: 'Devon Brooks', shortName: 'D. Brooks', team: 'CHAM', capColor: '#1D4ED8', suitColor: '#0B1F3A', offset200Sec: 0.8, pacing: 'even', laneNumber: 5 },
      { id: 'dk-6', name: 'Max Patel', shortName: 'M. Patel', team: 'DECAT', capColor: '#059669', suitColor: '#0F172A', offset200Sec: 1.7, pacing: 'negative', laneNumber: 6 },
    ],
  },
  {
    id: 'ghsa-state',
    order: 6,
    act: 2,
    name: 'GHSA State Championships',
    shortName: 'GHSA State',
    venue: 'McAuley Aquatic Center (1996 Olympic Pool)',
    ageLabel: 'Age 16',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.48,
    targetLabel200Bk: 'Chase Luke Amerson Record',
    blurb: 'State finals under the 1996 Olympic rings with Coach Michael Halligan calling splits from deck!',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'ghsa-1', name: 'Owen Miller', shortName: 'O. Miller', team: 'LASS', capColor: '#6366F1', suitColor: '#0F172A', offset200Sec: 2.0, pacing: 'even', laneNumber: 1 },
      { id: 'ghsa-2', name: 'Sam Carter', shortName: 'S. Carter', team: 'WAL', capColor: '#3B82F6', suitColor: '#1E293B', offset200Sec: 1.1, pacing: 'negative', laneNumber: 2 },
      { id: 'luke-amerson-hs', name: 'Luke Amerson', shortName: 'L. Amerson', team: 'DHS', capColor: '#C8102E', suitColor: '#0B1F3A', offset200Sec: 0.0, pacing: 'even', laneNumber: 3, isMainRival: true },
      { id: 'ghsa-4', name: 'Parker Wheeler', shortName: 'Parker W.', team: 'MHS', capColor: '#EF4444', suitColor: '#111827', offset200Sec: 0.6, pacing: 'frontHalf', laneNumber: 5 },
      { id: 'ghsa-5', name: 'Grant Hayes', shortName: 'G. Hayes', team: 'MILT', capColor: '#1D4ED8', suitColor: '#0F172A', offset200Sec: 1.5, pacing: 'even', laneNumber: 6 },
    ],
  },
  {
    id: 'winter-juniors',
    order: 7,
    act: 2,
    name: 'Speedo Winter Juniors',
    shortName: 'Winter Juniors',
    venue: 'National Recruiting Showcase Arena',
    ageLabel: 'Age 17',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.57,
    targetLabel200Bk: 'Top 25 Coaches Watching!',
    blurb: 'Every major NCAA program is on deck. Unlock your Top 25 offers!',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'wj-1', name: 'Tyler Kim', shortName: 'T. Kim', team: 'NOVA', capColor: '#0EA5E9', suitColor: '#0F172A', offset200Sec: 1.9, pacing: 'negative', laneNumber: 1 },
      { id: 'wj-2', name: 'Dylan Ross', shortName: 'D. Ross', team: 'NCAP', capColor: '#1E40AF', suitColor: '#0F172A', offset200Sec: 0.9, pacing: 'even', laneNumber: 2 },
      { id: 'wj-3', name: 'Cole Bennett', shortName: 'C. Bennett', team: 'SAND', capColor: '#F59E0B', suitColor: '#111827', offset200Sec: 0.0, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
      { id: 'wj-4', name: 'Alex Patel', shortName: 'A. Patel', team: 'TXLA', capColor: '#BF5700', suitColor: '#111827', offset200Sec: 0.45, pacing: 'even', laneNumber: 5 },
      { id: 'wj-5', name: 'Noah Reid', shortName: 'N. Reid', team: 'CARM', capColor: '#3B82F6', suitColor: '#0F172A', offset200Sec: 1.4, pacing: 'negative', laneNumber: 6 },
    ],
  },

  // ===================== ACT 3 — TOP 25 NCAA COLLEGE (Age 18–19) =====================
  {
    id: 'college-rival-dual',
    order: 8,
    act: 3,
    name: 'College Rival Dual Meet',
    shortName: 'Rival Dual',
    venue: 'Campus Natatorium',
    ageLabel: 'Age 18',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.72,
    targetLabel200Bk: 'Win the Rival Dual!',
    blurb: 'Packed student section, marching band, and your school’s biggest rival!',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'cd-1', name: 'Jake Morales', shortName: 'J. Morales', team: 'RIV', capColor: '#64748B', suitColor: '#0F172A', offset200Sec: 2.0, pacing: 'even', laneNumber: 1 },
      { id: 'cd-2', name: 'Evan Scott', shortName: 'E. Scott', team: 'RIV', capColor: '#475569', suitColor: '#0F172A', offset200Sec: 1.1, pacing: 'negative', laneNumber: 2 },
      { id: 'cd-3', name: 'Owen Vance', shortName: 'O. Vance', team: 'RIV', capColor: '#475569', suitColor: '#0F172A', offset200Sec: 0.0, pacing: 'even', laneNumber: 3, isMainRival: true },
      { id: 'cd-5', name: 'Ben Harper', shortName: 'B. Harper', team: 'RIV', capColor: '#334155', suitColor: '#0F172A', offset200Sec: 0.65, pacing: 'frontHalf', laneNumber: 5 },
      { id: 'cd-6', name: 'Kai Nguyen', shortName: 'K. Nguyen', team: 'RIV', capColor: '#64748B', suitColor: '#0F172A', offset200Sec: 1.6, pacing: 'negative', laneNumber: 6 },
    ],
  },
  {
    id: 'csl-showdown',
    order: 9,
    act: 3,
    name: 'College Swimming League (CSL) Showdown',
    shortName: 'CSL Showdown',
    venue: 'CSL Primetime Arena',
    ageLabel: 'Age 19',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.79,
    hasJackpot: true,
    targetLabel200Bk: 'Jackpot vs. Luke Sandberg!',
    blurb: 'Bright lights! Luke Sandberg (UGA), Luke Amerson (BC), Lucas Waasdorp (Mines) & Ian Combs!',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'csl-1', name: 'Lucas Waasdorp', shortName: 'L. Waasdorp', team: 'MINES', capColor: '#1D4ED8', suitColor: '#0F172A', offset200Sec: 1.4, pacing: 'even', laneNumber: 1 },
      { id: 'csl-2', name: 'Luke Amerson', shortName: 'L. Amerson', team: 'BC', capColor: '#98002E', suitColor: '#1E293B', offset200Sec: 0.9, pacing: 'even', laneNumber: 2 },
      { id: 'luke-sandberg', name: 'Luke Sandberg', shortName: 'L. Sandberg', team: 'UGA', capColor: '#BA0C2F', suitColor: '#111111', offset200Sec: 0.0, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
      { id: 'csl-ian', name: 'Ian Combs', shortName: 'I. Combs', team: 'NCAA', capColor: '#F59E0B', suitColor: '#111827', offset200Sec: 0.45, pacing: 'negative', laneNumber: 5 },
      { id: 'csl-5', name: 'Mateo Silva', shortName: 'M. Silva', team: 'NCST', capColor: '#CC0000', suitColor: '#111827', offset200Sec: 1.7, pacing: 'frontHalf', laneNumber: 6 },
    ],
  },
  {
    id: 'conference-champs',
    order: 10,
    act: 3,
    name: 'Conference Championships',
    shortName: 'Conf. Champs',
    venue: 'Championship Aquatic Complex',
    ageLabel: 'Age 19',
    course: 'SCY',
    laneCount: 6,
    playerLaneNumber: 4,
    difficultyFactor: 0.85,
    targetLabel200Bk: 'Conference Crown',
    blurb: 'Peak conference rivalry week! Every tenth counts on the podium.',
    advanceRequirement: 'finish',
    trainingTurnsBefore: 2,
    rivals: [
      { id: 'conf-1', name: 'Ben Harper', shortName: 'B. Harper', team: 'CONF', capColor: '#0284C7', suitColor: '#0F172A', offset200Sec: 1.6, pacing: 'negative', laneNumber: 1 },
      { id: 'conf-2', name: 'Luke Amerson', shortName: 'L. Amerson', team: 'BC', capColor: '#98002E', suitColor: '#1E293B', offset200Sec: 0.9, pacing: 'even', laneNumber: 2 },
      { id: 'conf-3', name: 'Marcus Hale', shortName: 'M. Hale', team: 'CONF', capColor: '#DC2626', suitColor: '#111827', offset200Sec: 0.0, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
      { id: 'conf-4', name: 'Lucas Waasdorp', shortName: 'L. Waasdorp', team: 'MINES', capColor: '#1D4ED8', suitColor: '#0F172A', offset200Sec: 0.6, pacing: 'even', laneNumber: 5 },
      { id: 'conf-5', name: 'Kai Nguyen', shortName: 'K. Nguyen', team: 'CONF', capColor: '#059669', suitColor: '#0F172A', offset200Sec: 1.4, pacing: 'negative', laneNumber: 6 },
    ],
  },
  {
    id: 'ncaa-d1',
    order: 11,
    act: 3,
    name: 'NCAA Division I Championships',
    shortName: 'NCAA D1',
    venue: 'National Championship Natatorium',
    ageLabel: 'Age 19',
    course: 'SCY',
    laneCount: 8,
    playerLaneNumber: 4,
    difficultyFactor: 0.93,
    targetLabel200Bk: 'Top 6 Advance to Olympic Trials!',
    blurb: 'Fastest college pool on Earth! Finish Top 6 to punch your ticket to Olympic Trials.',
    advanceRequirement: 'top6',
    trainingTurnsBefore: 3,
    rivals: [
      { id: 'ncaa-1', name: 'Toby Grant', shortName: 'T. Grant', team: 'CAL', capColor: '#FDB515', suitColor: '#003262', offset200Sec: 1.9, pacing: 'even', laneNumber: 1 },
      { id: 'ncaa-2', name: 'Lucas Waasdorp', shortName: 'L. Waasdorp', team: 'MINES', capColor: '#1D4ED8', suitColor: '#0F172A', offset200Sec: 1.15, pacing: 'even', laneNumber: 2 },
      { id: 'ncaa-3', name: 'Ian Combs', shortName: 'I. Combs', team: 'NCAA', capColor: '#F59E0B', suitColor: '#111827', offset200Sec: 0.0, pacing: 'negative', laneNumber: 3, isMainRival: true },
      { id: 'ncaa-5', name: 'Luke Sandberg', shortName: 'L. Sandberg', team: 'UGA', capColor: '#BA0C2F', suitColor: '#111111', offset200Sec: 0.35, pacing: 'frontHalf', laneNumber: 5 },
      { id: 'ncaa-6', name: 'Samir Rao', shortName: 'S. Rao', team: 'UF', capColor: '#FA4616', suitColor: '#0021A5', offset200Sec: 0.85, pacing: 'even', laneNumber: 6 },
      { id: 'ncaa-7', name: 'Will Turner', shortName: 'W. Turner', team: 'ASU', capColor: '#FFC627', suitColor: '#8C1D40', offset200Sec: 1.35, pacing: 'frontHalf', laneNumber: 7 },
      { id: 'ncaa-8', name: 'Connor Vance', shortName: 'C. Vance', team: 'TEX', capColor: '#BF5700', suitColor: '#111827', offset200Sec: 1.75, pacing: 'negative', laneNumber: 8 },
    ],
  },

  // ===================== ACT 4 — TRIALS & BRISBANE 2032 OLYMPIC GAMES (Age 19–20) =====================
  {
    id: 'olympic-trials-usa',
    order: 12,
    act: 4,
    name: 'Brisbane 2032 U.S. Olympic Trials',
    shortName: 'U.S. Trials',
    venue: 'Lucas Oil Stadium • Brisbane 2032 Trials',
    ageLabel: 'Age 19',
    course: 'LCM',
    laneCount: 8,
    playerLaneNumber: 4,
    difficultyFactor: 1.0,
    targetLabel200Bk: 'Top 2 Make Team USA for Brisbane 2032!',
    blurb: 'Making Finals ties Uncle Tim. Finishing Top 2 punches your ticket to Brisbane 2032!',
    advanceRequirement: 'top2',
    trainingTurnsBefore: 2,
    branch: 'usa',
    rivals: [
      { id: 'tr-1', name: 'Kevin Litherland', shortName: 'K. Litherland', team: 'USA', capColor: '#1D4ED8', suitColor: '#0A3161', offset200Sec: 1.8, pacing: 'even', laneNumber: 1 },
      { id: 'tr-2', name: 'Mick Litherland', shortName: 'M. Litherland', team: 'USA', capColor: '#1D4ED8', suitColor: '#0A3161', offset200Sec: 1.15, pacing: 'negative', laneNumber: 2 },
      { id: 'tr-3', name: 'Jay Litherland', shortName: 'J. Litherland', team: 'USA', capColor: '#B31942', suitColor: '#0A3161', offset200Sec: 0.0, pacing: 'negative', laneNumber: 3, isMainRival: true },
      { id: 'tr-5', name: 'Ian Combs', shortName: 'I. Combs', team: 'USA', capColor: '#0284C7', suitColor: '#0A3161', offset200Sec: 0.35, pacing: 'frontHalf', laneNumber: 5 },
      { id: 'tr-6', name: 'Gavin Knox', shortName: 'G. Knox', team: 'USA', capColor: '#DC2626', suitColor: '#0A3161', offset200Sec: 0.85, pacing: 'even', laneNumber: 6 },
      { id: 'tr-7', name: 'Luke Sandberg', shortName: 'L. Sandberg', team: 'USA', capColor: '#3B82F6', suitColor: '#0A3161', offset200Sec: 1.25, pacing: 'frontHalf', laneNumber: 7 },
      { id: 'tr-8', name: 'Reid Lawson', shortName: 'R. Lawson', team: 'USA', capColor: '#1E40AF', suitColor: '#0A3161', offset200Sec: 1.65, pacing: 'even', laneNumber: 8 },
    ],
  },
  {
    id: 'olympic-trials-taiwan',
    order: 12,
    act: 4,
    name: 'Brisbane 2032 Taiwan Olympic Trials',
    shortName: 'Taiwan Trials',
    venue: 'Taiwan National Aquatic Arena',
    ageLabel: 'Age 19',
    course: 'LCM',
    laneCount: 8,
    playerLaneNumber: 4,
    difficultyFactor: 0.88,
    targetLabel200Bk: 'Beat Team Taiwan Olympic Standard for Brisbane 2032!',
    blurb: 'Represent Team Taiwan! Tough training funding (-28%), huge underdog heart.',
    advanceRequirement: 'top2',
    trainingTurnsBefore: 2,
    branch: 'taiwan',
    rivals: [
      { id: 'tw-1', name: 'Lin Wei-Ting', shortName: 'W. Lin', team: 'TWN', capColor: '#003594', suitColor: '#0F172A', offset200Sec: 2.3, pacing: 'even', laneNumber: 1 },
      { id: 'tw-2', name: 'Chen Bo-Han', shortName: 'B. Chen', team: 'TWN', capColor: '#2563EB', suitColor: '#0F172A', offset200Sec: 1.45, pacing: 'negative', laneNumber: 2 },
      { id: 'tw-3', name: 'Wang Hsing-Yu', shortName: 'H. Wang', team: 'TWN', capColor: '#FE0000', suitColor: '#003594', offset200Sec: 0.0, pacing: 'frontHalf', laneNumber: 3, isMainRival: true },
      { id: 'tw-5', name: 'Huang Kuan-Lin', shortName: 'K. Huang', team: 'TWN', capColor: '#1D4ED8', suitColor: '#0F172A', offset200Sec: 0.95, pacing: 'even', laneNumber: 5 },
      { id: 'tw-6', name: 'Chuang Mu-Lun', shortName: 'M. Chuang', team: 'TWN', capColor: '#DC2626', suitColor: '#0F172A', offset200Sec: 1.55, pacing: 'negative', laneNumber: 6 },
      { id: 'tw-7', name: 'Lee Yu-Cheng', shortName: 'Y. Lee', team: 'TWN', capColor: '#0284C7', suitColor: '#0F172A', offset200Sec: 2.1, pacing: 'even', laneNumber: 7 },
      { id: 'tw-8', name: 'Tsai Chia-Hao', shortName: 'C. Tsai', team: 'TWN', capColor: '#1E40AF', suitColor: '#0F172A', offset200Sec: 2.6, pacing: 'even', laneNumber: 8 },
    ],
  },
  {
    id: 'olympic-final',
    order: 13,
    act: 4,
    name: 'Brisbane 2032 Olympic Final',
    shortName: 'BRISBANE 2032',
    venue: 'Brisbane 2032 Olympic Aquatic Stadium',
    ageLabel: 'Age 20',
    course: 'LCM',
    laneCount: 8,
    playerLaneNumber: 4,
    difficultyFactor: 1.02, // Realistic ~1:52.8–1:53.4 LCM Gold — tough uphill battle across runs!
    targetLabel200Bk: 'WIN BRISBANE 2032 GOLD',
    blurb: 'Brisbane 2032 Olympic Games! Peak taper, smart pacing & gold turns are everything!',
    advanceRequirement: 'gold',
    trainingTurnsBefore: 1,
    rivals: [
      { id: 'oly-1', name: 'Lukas Märtens', shortName: 'L. Märtens', team: 'GER', capColor: '#FACC15', suitColor: '#111827', offset200Sec: 1.35, pacing: 'frontHalf', laneNumber: 1 },
      { id: 'oly-2', name: 'Apostolos C.', shortName: 'Apostolos', team: 'GRE', capColor: '#0284C7', suitColor: '#0F172A', offset200Sec: 0.85, pacing: 'even', laneNumber: 2 },
      { id: 'oly-3', name: 'Jay Litherland', shortName: 'J. Litherland', team: 'USA', capColor: '#0A3161', suitColor: '#B31942', offset200Sec: 0.0, pacing: 'negative', laneNumber: 3, isMainRival: true },
      { id: 'oly-5', name: 'Hubert Kós', shortName: 'H. Kós', team: 'HUN', capColor: '#16A34A', suitColor: '#DC2626', offset200Sec: 0.2, pacing: 'negative', laneNumber: 5 },
      { id: 'oly-6', name: 'Pieter Coetze', shortName: 'P. Coetze', team: 'RSA', capColor: '#15803D', suitColor: '#FACC15', offset200Sec: 0.58, pacing: 'frontHalf', laneNumber: 6 },
      { id: 'oly-7', name: 'Yohann Ndoye', shortName: 'Y. Ndoye', team: 'FRA', capColor: '#2563EB', suitColor: '#1E293B', offset200Sec: 1.0, pacing: 'even', laneNumber: 7 },
      { id: 'oly-8', name: 'Xu Jiayu', shortName: 'X. Jiayu', team: 'CHN', capColor: '#DC2626', suitColor: '#7F1D1D', offset200Sec: 1.45, pacing: 'frontHalf', laneNumber: 8 },
    ],
  },
];

export function getMeetForStep(
  meetOrder: number,
  branch: 'usa' | 'taiwan',
  college?: CollegeDef | null
): MeetDefinition {
  const base =
    meetOrder === 12
      ? MILESTONE_MEETS.find((m) => m.order === 12 && m.branch === branch) ??
        MILESTONE_MEETS[11]
      : MILESTONE_MEETS.find((m) => m.order === meetOrder) ?? MILESTONE_MEETS[0];

  // Dynamically personalize College Rival Dual (#8) & Conference Champs (#10)
  if (college && base.id === 'college-rival-dual') {
    const rival = COLLEGE_RIVAL_MAP[college.id] ?? {
      name: 'State Rival',
      tag: 'RIV',
      color: '#475569',
    };
    return {
      ...base,
      name: `${college.shortName} vs. ${rival.name}`,
      shortName: `vs. ${rival.name}`,
      venue: `${college.shortName} Aquatic Center`,
      rivals: base.rivals.map((r) =>
        r.team === 'RIV' ? { ...r, team: rival.tag, capColor: rival.color } : r
      ),
    };
  }

  if (college && base.id === 'conference-champs') {
    return {
      ...base,
      name: `${college.conference} Championships`,
      shortName: `${college.conference} Champs`,
      venue: `${college.conference} Aquatic Arena`,
    };
  }

  return base;
}

// W13: Event-specialist Olympic finalists rotated cleanly per event in Brisbane 2032
const OLYMPIC_EVENT_SPECIALISTS: Partial<Record<PlayableEventId, { lane: number; name: string; shortName: string; team: string }[]>> = {
  '200-fr': [
    { lane: 1, name: 'David Popovici', shortName: 'D. Popovici', team: 'ROU' },
    { lane: 5, name: 'Matthew Richards', shortName: 'M. Richards', team: 'GBR' },
    { lane: 6, name: 'Kyle Chalmers', shortName: 'K. Chalmers', team: 'AUS' },
    { lane: 7, name: 'Lukas Märtens', shortName: 'L. Märtens', team: 'GER' },
  ],
  '200-im': [
    { lane: 5, name: 'Léon Marchand', shortName: 'L. Marchand', team: 'FRA' },
    { lane: 6, name: 'Duncan Scott', shortName: 'D. Scott', team: 'GBR' },
    { lane: 7, name: 'Carson Foster', shortName: 'C. Foster', team: 'USA' },
    { lane: 8, name: 'Daiya Seto', shortName: 'D. Seto', team: 'JPN' },
  ],
  '200-fl': [
    { lane: 5, name: 'Kristóf Milák', shortName: 'K. Milák', team: 'HUN' },
    { lane: 6, name: 'Léon Marchand', shortName: 'L. Marchand', team: 'FRA' },
    { lane: 7, name: 'Noè Ponti', shortName: 'N. Ponti', team: 'SUI' },
    { lane: 8, name: 'Tomoru Honda', shortName: 'T. Honda', team: 'JPN' },
  ],
  '100-bk': [
    { lane: 5, name: 'Thomas Ceccon', shortName: 'T. Ceccon', team: 'ITA' },
    { lane: 6, name: 'Pieter Coetze', shortName: 'P. Coetze', team: 'RSA' },
    { lane: 7, name: 'Ryan Murphy', shortName: 'R. Murphy', team: 'USA' },
    { lane: 8, name: 'Xu Jiayu', shortName: 'X. Jiayu', team: 'CHN' },
  ],
  '50-fr': [
    { lane: 5, name: 'Cameron McEvoy', shortName: 'C. McEvoy', team: 'AUS' },
    { lane: 6, name: 'Ben Proud', shortName: 'B. Proud', team: 'GBR' },
    { lane: 7, name: 'Florent Manaudou', shortName: 'F. Manaudou', team: 'FRA' },
    { lane: 8, name: 'Caeleb Dressel', shortName: 'C. Dressel', team: 'USA' },
  ],
};

export function buildRivalsForMeet(
  meet: MeetDefinition,
  eventId: PlayableEventId,
  meetLeaderTargetSec: number,
  college: CollegeDef | null
): RivalConfig[] {
  const distScale = eventId === '50-fr' ? 0.24 : eventId === '100-bk' ? 0.48 : 1.0;
  const specialists =
    meet.order === 13 ? OLYMPIC_EVENT_SPECIALISTS[eventId] ?? [] : [];
  return meet.rivals.map((r) => {
    const spec = specialists.find((sp) => sp.lane === r.laneNumber);
    const teamTag =
      spec?.team ?? (r.team === 'CONF' && college ? college.conference : r.team);
    return {
      id: r.id,
      name: spec?.name ?? r.name,
      shortName: spec?.shortName ?? r.shortName,
      team: teamTag,
      capColor: r.capColor,
      suitColor: r.suitColor,
      targetTimeSec: Number((meetLeaderTargetSec + r.offset200Sec * distScale).toFixed(2)),
      pacing: r.pacing,
      laneNumber: r.laneNumber,
      isMainRival: r.isMainRival,
    };
  });
}
