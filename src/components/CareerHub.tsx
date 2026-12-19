import { useEffect, useRef, useState } from 'react';
import { getNextCutTarget } from '../data/cuts';
import {
  BALANCE,
  PLAYABLE_EVENTS,
  PLAYABLE_EVENT_ORDER,
  type PlayableEventId,
  type TrainingFocusId,
} from '../engine/balance';
import { formatSwimTime } from '../engine/raceEngine';
import { swimAudio } from '../engine/audio';
import {
  computeProjectedCourseTime,
  getActiveEventId,
  getCurrentMeet,
  getMeetLeaderTargetSec,
  type CareerState,
} from '../engine/sim';
import type { StageTheme } from '../theme/stageTheme';
import { PortraitAvatar } from './PortraitAvatar';

interface CareerHubProps {
  career: CareerState;
  theme: StageTheme;
  trainingLocked?: boolean;
  /** W09: Optional brief punchline banner passed from parent after choosing a story event */
  externalPopBanner?: { id: number; text: string } | null;
  onTrain: (focus: TrainingFocusId) => void;
  onRace: () => void;
  onSwitchEvent: (eventId: PlayableEventId) => void;
}

interface CardVisual {
  id: TrainingFocusId;
  icon: string;
  title: string;
  chips: { label: string; tone: 'good' | 'peak' | 'energy' | 'warn' | 'gpa' }[];
  accentBg: string;
  borderTint: string;
  popText: string;
}

const TRAINING_CARD_VISUALS: Record<TrainingFocusId, CardVisual> = {
  power: {
    id: 'power',
    icon: '⚡',
    title: 'POWER SPRINTS',
    chips: [
      { label: '+SPD', tone: 'good' },
      { label: '-ENERGY', tone: 'warn' },
    ],
    accentBg: 'linear-gradient(135deg, rgba(245,158,11,0.28), rgba(234,88,12,0.16))',
    borderTint: 'rgba(251,191,36,0.55)',
    popText: '+SPEED ⚡',
  },
  yardage: {
    id: 'yardage',
    icon: '🏊‍♂️',
    title: 'YARDAGE GRIND',
    chips: [
      { label: '+END', tone: 'good' },
      { label: '+FITNESS', tone: 'peak' },
    ],
    accentBg: 'linear-gradient(135deg, rgba(14,165,233,0.28), rgba(37,99,235,0.16))',
    borderTint: 'rgba(56,189,248,0.55)',
    popText: '+ENDURANCE 🏊',
  },
  underwaters: {
    id: 'underwaters',
    icon: '🚀',
    title: 'UNDERWATERS',
    chips: [
      { label: '+15m UW', tone: 'good' },
      { label: '+TURNS', tone: 'peak' },
    ],
    accentBg: 'linear-gradient(135deg, rgba(168,85,247,0.28), rgba(99,102,241,0.16))',
    borderTint: 'rgba(192,132,252,0.55)',
    popText: '+UNDERWATERS 🚀',
  },
  taper: {
    id: 'taper',
    icon: '😴',
    title: 'REST & TAPER',
    chips: [
      { label: '+PEAK', tone: 'peak' },
      { label: '+ENERGY', tone: 'energy' },
    ],
    accentBg: 'linear-gradient(135deg, rgba(16,185,129,0.32), rgba(5,150,105,0.16))',
    borderTint: 'rgba(52,211,153,0.6)',
    popText: '+PEAK  +ENERGY 🔋',
  },
  academics: {
    id: 'academics',
    icon: '📚',
    title: 'STUDY HALL',
    chips: [
      { label: '+GPA', tone: 'gpa' },
      { label: '+ENERGY', tone: 'energy' },
    ],
    accentBg: 'linear-gradient(135deg, rgba(236,72,153,0.26), rgba(14,165,233,0.15))',
    borderTint: 'rgba(244,114,182,0.52)',
    popText: '+GPA  +ENERGY 📚',
  },
};

function chipClasses(tone: CardVisual['chips'][number]['tone']): string {
  switch (tone) {
    case 'peak':
      return 'bg-amber-400/25 text-amber-200 border-amber-300/50';
    case 'energy':
      return 'bg-emerald-400/25 text-emerald-200 border-emerald-300/50';
    case 'warn':
      return 'bg-rose-500/25 text-rose-200 border-rose-400/45';
    case 'gpa':
      return 'bg-sky-400/25 text-sky-200 border-sky-300/50';
    case 'good':
    default:
      return 'bg-white/15 text-white border-white/30';
  }
}

/**
 * Smart 3-card curation so a 14-year-old sees ONE clear question at a time:
 * Card 1 (Push), Card 2 (Skill / GPA), Card 3 (Recovery / Smart Pick!)
 */
function pickSmartThree(career: CareerState): {
  cards: TrainingFocusId[];
  smartPickId: TrainingFocusId | null;
} {
  const pushCard: TrainingFocusId =
    career.trainingTurnsLeft % 2 === 0 || career.primaryEvent === '100-bk'
      ? 'power'
      : 'yardage';

  const skillCard: TrainingFocusId =
    career.act === 2 && career.gpa < 3.7 && career.trainingTurnsLeft >= 2
      ? 'academics'
      : 'underwaters';

  const recoveryCard: TrainingFocusId = 'taper';

  const smartPickId: TrainingFocusId | null =
    career.fatigue > 62 || (career.trainingTurnsLeft === 1 && career.taperBonus < 72)
      ? 'taper'
      : career.act === 2 && career.gpa < 3.55
        ? 'academics'
        : null;

  return { cards: [pushCard, skillCard, recoveryCard], smartPickId };
}

export function CareerHub({
  career,
  theme,
  trainingLocked = false,
  externalPopBanner = null,
  onTrain,
  onRace,
  onSwitchEvent,
}: CareerHubProps) {
  const [showAllOptions, setShowAllOptions] = useState(false);
  const [showEventSheet, setShowEventSheet] = useState(false);
  const [popBanner, setPopBanner] = useState<{ id: number; text: string } | null>(null);
  const [localLock, setLocalLock] = useState(false);
  const eventSheetRef = useRef<HTMLDivElement>(null);

  const isLocked = trainingLocked || localLock;

  const currentMeet = getCurrentMeet(career);
  const isOlympicLocked =
    currentMeet.order === 13 && career.olympicSchedule.length > 0;
  const activeEventId = getActiveEventId(career);
  const currentEvent = PLAYABLE_EVENTS[activeEventId];
  const projectedCourseTime = computeProjectedCourseTime(
    career,
    activeEventId,
    currentMeet.course
  );
  const meetLeaderTarget = getMeetLeaderTargetSec(currentMeet, activeEventId);
  const projectedAhead = projectedCourseTime <= meetLeaderTarget;
  const bestScyForCut = career.bestTimesScy[activeEventId] ?? currentEvent.baselineScySec;
  const nextCut = getNextCutTarget(activeEventId, bestScyForCut, currentMeet.course);

  useEffect(() => {
    if (!showEventSheet) return;
    eventSheetRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowEventSheet(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showEventSheet]);

  // Close event sheet automatically if a story card or lock engages (B05/B15)
  useEffect(() => {
    if (trainingLocked || isOlympicLocked) {
      setShowEventSheet(false);
    }
  }, [trainingLocked, isOlympicLocked]);

  // Player-friendly inverted fatigue -> ENERGY (100 = fresh, <25 = HEAVY LEGS!)
  const energy = Math.max(0, Math.min(100, Math.round(100 - career.fatigue)));
  const heavyLegsRisk = energy < 25;
  const isPeaked = career.taperBonus >= BALANCE.taper.peakThreshold;

  const totalWeeks = Math.max(currentMeet.trainingTurnsBefore, career.trainingTurnsLeft);
  const currentWeek = Math.max(1, totalWeeks - career.trainingTurnsLeft + 1);
  const { cards: smartCards, smartPickId } = pickSmartThree(career);
  const visibleIds: TrainingFocusId[] = showAllOptions
    ? ['power', 'yardage', 'underwaters', 'taper', 'academics']
    : smartCards;

  const handleTrainTap = (id: TrainingFocusId) => {
    if (isLocked) return;
    setLocalLock(true);
    const visual = TRAINING_CARD_VISUALS[id];
    setPopBanner({ id: Date.now(), text: visual.popText });
    onTrain(id);
    setTimeout(() => setLocalLock(false), 450);
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3 flex flex-col">
      <div className="max-w-xl mx-auto w-full my-auto space-y-3.5 pb-4 relative">
        {/* Juicy Floating Stat Pop Banner (training OR story event punchline — W09) */}
        {(externalPopBanner ?? popBanner) && (
          <div
            key={(externalPopBanner ?? popBanner)!.id}
            className="animate-stat-pop pointer-events-none absolute -top-2 left-1/2 z-30 max-w-[calc(100vw-28px)] px-4 py-1.5 rounded-2xl font-black text-xs sm:text-sm tracking-wide shadow-2xl border-2 text-center leading-snug"
            style={{
              backgroundColor: theme.bgDark,
              borderColor: theme.accent,
              color: theme.accent,
              boxShadow: `0 0 24px ${theme.accent}77`,
            }}
          >
            {(externalPopBanner ?? popBanner)!.text}
          </div>
        )}

        {/* HERO ATHLETE CARD */}
        <section
          className="relative overflow-hidden rounded-3xl border-2 p-4 shadow-2xl"
          style={{
            background: `linear-gradient(145deg, ${theme.primaryDark}DD, ${theme.surface}F2 65%, ${theme.bgDark}FA)`,
            borderColor: theme.border,
            boxShadow: `0 16px 40px -12px rgba(0,0,0,0.65), 0 0 36px ${theme.primary}30`,
          }}
        >
          {/* Glowing halo behind Thomas portrait */}
          <div
            className="pointer-events-none absolute -top-10 -left-8 w-44 h-44 rounded-full blur-3xl opacity-35"
            style={{ backgroundColor: theme.accent }}
          />

          <div className="relative flex items-center gap-3.5 sm:gap-4">
            {/* Front-and-center big portrait */}
            <div className="relative shrink-0">
              <PortraitAvatar
                portraitKey={theme.portraitKey}
                alt={`Thomas Halligan - ${theme.name}`}
                borderColor={theme.accent}
                className="w-20 h-20 sm:w-24 sm:h-24 shadow-[0_0_24px_rgba(0,0,0,0.5)]"
              />
              <span
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shadow-md whitespace-nowrap"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.accentText,
                }}
              >
                Age {career.age}
              </span>
            </div>

            {/* Right: Meet Title, Tappable Event Pill, Matchup Strip */}
            <div className="min-w-0 flex-1 space-y-1.5">
              <div
                className="text-[10px] font-black uppercase tracking-[0.18em] truncate"
                style={{ color: theme.accent }}
              >
                {currentMeet.order === 13 && career.olympicSchedule.length > 0
                  ? `Brisbane 2032 Final ${career.olympicEventIndex + 1}/${career.olympicSchedule.length} • LCM`
                  : `Meet ${currentMeet.order}/12 • ${currentMeet.course}`}
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
                {currentMeet.shortName}
              </h2>

              {/* Tappable compact event pill (locked during Olympic schedule & story events) */}
              <button
                type="button"
                disabled={isLocked || isOlympicLocked}
                onClick={() => {
                  if (isLocked || isOlympicLocked) return;
                  swimAudio.unlock();
                  swimAudio.playClick();
                  setShowEventSheet(true);
                }}
                className={`touch-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 border text-[11px] font-black uppercase tracking-wide transition-colors ${
                  isLocked || isOlympicLocked
                    ? 'opacity-85 cursor-default'
                    : 'hover:bg-black/60 cursor-pointer'
                }`}
                style={{ borderColor: `${theme.accent}66`, color: theme.accent }}
                title={isOlympicLocked ? 'Locked to Olympic Schedule' : 'Switch Event'}
              >
                <span>{currentEvent.shortLabel}</span>
                {isOlympicLocked ? (
                  <span className="text-[9px] opacity-80">🔒</span>
                ) : (
                  <span className="text-[9px] opacity-80">▾</span>
                )}
              </button>

              {/* Crisp 1-line Matchup Strip */}
              <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs font-extrabold pt-0.5 omega-digits">
                <span className={projectedAhead ? 'text-emerald-300' : 'text-rose-300'}>
                  Proj: {formatSwimTime(projectedCourseTime)}
                </span>
                <span className="text-white/35">vs</span>
                <span className="text-white/80">
                  1st: {formatSwimTime(meetLeaderTarget)}
                </span>
              </div>

              {/* Single Crisp PB -> Cut Pill (or Olympic Medal Pace in Brisbane 2032 — W08) */}
              {currentMeet.order === 13 ? (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-[10px] font-black text-amber-200 omega-digits">
                  🥇 Medal Pace: {formatSwimTime(meetLeaderTarget + 0.58)}
                </div>
              ) : nextCut ? (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/40 text-[10px] font-black text-amber-200 omega-digits">
                  🎯 PB {formatSwimTime(currentMeet.course === 'LCM' ? (career.bestTimesLcm?.[activeEventId] ?? bestScyForCut * currentEvent.lcmFactor) : bestScyForCut)} → {nextCut.cut.shortLabel} {formatSwimTime(nextCut.targetSec)}
                </div>
              ) : null}
            </div>
          </div>

          {/* ONLY 2 Super-Readable Bars: PEAK & ENERGY */}
          <div className="relative grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-white/15">
            <div>
              <div className="flex items-center justify-between text-[11px] font-black uppercase mb-1">
                <span className={isPeaked ? 'text-amber-300' : 'text-white/85'}>
                  ⚡ PEAK {isPeaked ? '!' : ''}
                </span>
                <span className="omega-digits" style={{ color: theme.accent }}>
                  {isPeaked ? 'PEAKED!' : `${Math.round(career.taperBonus)}%`}
                </span>
              </div>
              <div className="h-3 rounded-full bg-black/50 overflow-hidden border border-white/15 p-0.5">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{
                    width: `${Math.max(6, career.taperBonus)}%`,
                    background: isPeaked
                      ? 'linear-gradient(90deg, #F59E0B, #FDE047)'
                      : `linear-gradient(90deg, ${theme.primary}, ${theme.accent})`,
                    boxShadow: isPeaked ? '0 0 12px rgba(250,204,21,0.85)' : 'none',
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-black uppercase mb-1">
                <span className={heavyLegsRisk ? 'text-rose-300 animate-pulse' : 'text-white/85'}>
                  🔋 ENERGY
                </span>
                <span
                  className={`omega-digits ${
                    heavyLegsRisk ? 'text-rose-300 font-black' : 'text-emerald-300'
                  }`}
                >
                  {heavyLegsRisk ? 'HEAVY LEGS!' : `${energy}%`}
                </span>
              </div>
              <div className="h-3 rounded-full bg-black/50 overflow-hidden border border-white/15 p-0.5">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{
                    width: `${Math.max(6, energy)}%`,
                    background: heavyLegsRisk
                      ? 'linear-gradient(90deg, #DC2626, #FB7185)'
                      : energy < 50
                        ? 'linear-gradient(90deg, #D97706, #FACC15)'
                        : 'linear-gradient(90deg, #10B981, #4ADE80)',
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ONE CLEAR QUESTION AT A TIME */}
        {career.trainingTurnsLeft > 0 ? (
          <section className="space-y-3">
            <div className="text-center">
              <div
                className="text-sm sm:text-base font-black uppercase tracking-[0.14em]"
                style={{ color: theme.accent }}
              >
                {career.trainingTurnsLeft === 1
                  ? 'FINAL WEEK BEFORE MEET!'
                  : `WEEK ${currentWeek} OF ${totalWeeks} — WHAT'S YOUR MOVE?`}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {visibleIds.map((id) => {
                const card = TRAINING_CARD_VISUALS[id];
                const isSmart = smartPickId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleTrainTap(id)}
                    className={`touch-btn relative w-full rounded-2xl border-2 p-3.5 flex items-center gap-3.5 text-left transition-all shadow-lg ${
                      isLocked
                        ? 'opacity-70 cursor-wait pointer-events-none'
                        : 'active:scale-[0.97] cursor-pointer hover:brightness-110'
                    } ${isSmart ? 'ring-2 ring-amber-300/80' : ''}`}
                    style={{
                      background: card.accentBg,
                      borderColor: isSmart ? '#FDE047' : card.borderTint,
                    }}
                  >
                    {/* Large Icon Badge */}
                    <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-black/40 border border-white/20 flex items-center justify-center text-2xl sm:text-3xl shrink-0 shadow-inner">
                      {card.icon}
                    </div>

                    {/* Short 2-word title + crisp stat chips (ZERO paragraphs!) */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center flex-wrap gap-2">
                        <span className="text-base sm:text-lg font-black tracking-wide text-white">
                          {card.title}
                        </span>
                        {isSmart && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[9px] font-black uppercase tracking-wider shadow-sm">
                            ★ SMART PICK
                          </span>
                        )}
                      </div>
                      <div className="flex items-center flex-wrap gap-1.5 mt-1.5">
                        {card.chips.map((ch) => (
                          <span
                            key={ch.label}
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-wide ${chipClasses(
                              ch.tone
                            )}`}
                          >
                            {ch.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    <span className="text-white/55 font-black text-xl shrink-0 pr-1">
                      ›
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 px-1 pt-0.5">
              <button
                type="button"
                onClick={() => setShowAllOptions((s) => !s)}
                className="touch-btn min-h-[44px] px-2 text-[11px] font-bold text-white/70 hover:text-white underline cursor-pointer flex items-center"
              >
                {showAllOptions ? 'Show 3 quick picks' : 'Show all 5 options'}
              </button>
              <button
                type="button"
                disabled={isLocked}
                onClick={onRace}
                className={`touch-btn min-h-[44px] px-2 text-[11px] font-black uppercase tracking-wider flex items-center ${
                  isLocked ? 'opacity-40 pointer-events-none' : 'cursor-pointer'
                }`}
                style={{ color: theme.accent }}
              >
                Skip to Meet →
              </button>
            </div>
          </section>
        ) : (
          /* MEET DAY HYPE CARD */
          <section
            className="rounded-3xl border-2 p-5 text-center space-y-3 shadow-2xl"
            style={{
              background: `linear-gradient(155deg, ${theme.primary}CC, ${theme.primaryDark}EE)`,
              borderColor: theme.accent,
              boxShadow: `0 0 40px ${theme.accent}35`,
            }}
          >
            <div
              className="text-[11px] font-black uppercase tracking-[0.26em]"
              style={{ color: theme.accent }}
            >
              Meet Day • Lights On
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
              {currentMeet.name}
            </h3>
            <p className="text-xs font-semibold text-white/85">
              {currentMeet.venue}
            </p>

            <button
              type="button"
              disabled={isLocked}
              onClick={() => {
                if (isLocked) return;
                onRace();
              }}
              className={`touch-btn relative w-full py-4 rounded-2xl font-black text-base sm:text-lg uppercase tracking-wider transition-transform shadow-2xl ${
                isLocked ? 'opacity-65 cursor-wait pointer-events-none' : 'cursor-pointer active:scale-[0.97]'
              }`}
              style={{
                backgroundColor: theme.accent,
                color: theme.accentText,
                boxShadow: `0 0 28px ${theme.accent}88`,
              }}
            >
              <span
                className="absolute inset-0 rounded-2xl border-2 animate-pulse-ring pointer-events-none"
                style={{ borderColor: theme.accent }}
              />
              🏊‍♂️ DIVE IN — SWIM {currentMeet.shortName.toUpperCase()}
            </button>

            {isOlympicLocked ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/35 border border-white/20 text-[11px] font-black uppercase text-white/75">
                🔒 Locked Event: {currentEvent.shortLabel}
              </div>
            ) : (
              <button
                type="button"
                disabled={isLocked}
                onClick={() => {
                  if (isLocked) return;
                  setShowEventSheet(true);
                }}
                className={`touch-btn inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/35 border border-white/25 text-[11px] font-black uppercase text-white/90 ${
                  isLocked ? 'opacity-40 pointer-events-none' : 'cursor-pointer'
                }`}
              >
                Swap Event ({currentEvent.shortLabel}) ▾
              </button>
            )}
          </section>
        )}
      </div>

      {/* Compact 1-Tap Event Picker Sheet */}
      {showEventSheet && !isOlympicLocked && !isLocked && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3"
          onClick={() => setShowEventSheet(false)}
        >
          <div
            ref={eventSheetRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Pick Your Event"
            className="w-full max-w-md rounded-2xl border-2 p-4 space-y-2.5 shadow-2xl outline-none"
            style={{ backgroundColor: theme.bgDark, borderColor: theme.accent }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div
                className="text-xs font-black uppercase tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                Pick Your Event
              </div>
              <button
                type="button"
                onClick={() => setShowEventSheet(false)}
                className="touch-btn text-xs font-bold text-white/70 px-2 py-1 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {PLAYABLE_EVENT_ORDER.map((evId) => {
                const ev = PLAYABLE_EVENTS[evId];
                const active = activeEventId === evId;
                const proj = computeProjectedCourseTime(
                  career,
                  evId,
                  currentMeet.course
                );
                return (
                  <button
                    key={evId}
                    type="button"
                    onClick={() => {
                      onSwitchEvent(evId);
                      setShowEventSheet(false);
                    }}
                    className="touch-btn w-full rounded-xl border p-3 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-transform"
                    style={
                      active
                        ? {
                            backgroundColor: theme.accent,
                            color: theme.accentText,
                            borderColor: theme.accent,
                          }
                        : {
                            backgroundColor: theme.surface,
                            color: '#FFFFFF',
                            borderColor: 'rgba(255,255,255,0.16)',
                          }
                    }
                  >
                    <span className="font-black text-sm">{ev.label}</span>
                    <span className="omega-digits text-sm font-black">
                      {formatSwimTime(proj)} {currentMeet.course}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
