import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  BUILD_TRAITS,
  buildSwimmerRaceConfig,
  evaluateBuild,
  generateLegendDeck,
  getTodayDateKey,
  hashDateSeed,
  type BuildTraitId,
  type LegendSwimmer,
  type LockedTraitPick,
} from '../data/buildSwimmer';
import { swimAudio } from '../engine/audio';
import { PLAYABLE_EVENTS, PLAYABLE_EVENT_ORDER, type PlayableEventId } from '../engine/balance';
import {
  createRaceState,
  formatSwimTime,
  type RaceResult,
  type RaceState,
} from '../engine/raceEngine';
import type { StageTheme } from '../theme/stageTheme';
import { PoolCanvas } from './PoolCanvas';
import { RaceResultsModal } from './RaceResultsModal';

interface BuildSwimmerModeProps {
  theme: StageTheme;
  bestBuildOvr: number;
  secretBoost: boolean;
  musicButton: ReactNode;
  muteButton: ReactNode;
  onAwardLp: (amount: number, buildOvr: number) => void;
  onExit: () => void;
}

const MAX_RESPINS = 2;

function ratingColorClass(rating: number): string {
  if (rating >= 96) return 'text-amber-300';
  if (rating >= 90) return 'text-emerald-300';
  if (rating >= 82) return 'text-sky-300';
  return 'text-rose-300';
}

export function BuildSwimmerMode({
  theme,
  bestBuildOvr,
  secretBoost,
  musicButton,
  muteButton,
  onAwardLp,
  onExit,
}: BuildSwimmerModeProps) {
  const [draftVariant, setDraftVariant] = useState<'daily' | 'free'>('daily');
  const [eventId, setEventId] = useState<PlayableEventId>('200-bk');
  const [seedCounter, setSeedCounter] = useState(0);
  const [deckIndex, setDeckIndex] = useState(0);
  const [respinsLeft, setRespinsLeft] = useState(MAX_RESPINS);
  const [picks, setPicks] = useState<Partial<Record<BuildTraitId, LockedTraitPick>>>({});
  const [spinning, setSpinning] = useState(false);

  // Race phase state
  const [phase, setPhase] = useState<'draft' | 'racing'>('draft');
  const [raceResult, setRaceResult] = useState<RaceResult | null>(null);
  const [lpAwarded, setLpAwarded] = useState<number | null>(null);
  const [raceVersion, setRaceVersion] = useState(0);
  const raceStateRef = useRef<RaceState | null>(null);

  const todayKey = useMemo(() => getTodayDateKey(), []);

  const deck = useMemo<LegendSwimmer[]>(() => {
    const seed =
      draftVariant === 'daily'
        ? hashDateSeed(todayKey, eventId)
        : (Date.now() ^ ((seedCounter + 1) * 2654435761)) >>> 0;
    return generateLegendDeck(seed);
  }, [draftVariant, todayKey, eventId, seedCounter]);

  const lockedCount = Object.keys(picks).length;
  const isDraftComplete = lockedCount === BUILD_TRAITS.length;
  const currentLegend: LegendSwimmer | null = !isDraftComplete
    ? (deck[deckIndex % deck.length] ?? null)
    : null;

  const evaluation = useMemo(() => evaluateBuild(picks, eventId), [picks, eventId]);

  const triggerBriefSpin = useCallback(() => {
    setSpinning(true);
    setTimeout(() => setSpinning(false), 220);
  }, []);

  const resetDraft = useCallback(
    (nextVariant: 'daily' | 'free' = draftVariant, nextEvent: PlayableEventId = eventId) => {
      swimAudio.unlock();
      swimAudio.playClick();
      setDraftVariant(nextVariant);
      setEventId(nextEvent);
      setPicks({});
      setDeckIndex(0);
      setRespinsLeft(MAX_RESPINS);
      setPhase('draft');
      setRaceResult(null);
      setLpAwarded(null);
      if (nextVariant === 'free') {
        setSeedCounter((c) => c + 1);
      }
      triggerBriefSpin();
    },
    [draftVariant, eventId, triggerBriefSpin]
  );

  const handleLockTrait = useCallback(
    (traitId: BuildTraitId) => {
      if (!currentLegend || picks[traitId] || isDraftComplete) return;
      swimAudio.unlock();
      const rating = currentLegend.ratings[traitId];
      swimAudio.playFanfare(rating >= 96 ? 'gold' : 'cut');
      const nextPicks: Partial<Record<BuildTraitId, LockedTraitPick>> = {
        ...picks,
        [traitId]: { traitId, legend: currentLegend, rating },
      };
      setPicks(nextPicks);
      setDeckIndex((i) => i + 1);
      if (Object.keys(nextPicks).length < BUILD_TRAITS.length) {
        triggerBriefSpin();
      }
    },
    [currentLegend, picks, isDraftComplete, triggerBriefSpin]
  );

  const handleRespin = useCallback(() => {
    if (respinsLeft <= 0 || isDraftComplete) return;
    swimAudio.unlock();
    swimAudio.playClick();
    setRespinsLeft((r) => r - 1);
    setDeckIndex((i) => i + 1);
    triggerBriefSpin();
  }, [respinsLeft, isDraftComplete, triggerBriefSpin]);

  const handleLaunchRace = useCallback(() => {
    if (!isDraftComplete) return;
    const fullPicks = picks as Record<BuildTraitId, LockedTraitPick>;
    swimAudio.unlock();
    swimAudio.playFanfare('cut');
    const cfg = buildSwimmerRaceConfig(fullPicks, eventId, secretBoost);
    raceStateRef.current = createRaceState(cfg);
    setRaceResult(null);
    setLpAwarded(null);
    setRaceVersion((v) => v + 1);
    setPhase('racing');
  }, [isDraftComplete, picks, eventId, secretBoost]);

  const handleRaceFinish = useCallback(
    (finishedState: RaceState) => {
      if (!finishedState.result) return;
      const res = finishedState.result;
      setRaceResult(res);
      const bonusLp = res.rank === 1 ? 25 : res.rank <= 3 ? 15 : 10;
      setLpAwarded(bonusLp);
      onAwardLp(bonusLp, evaluation.overall);
      swimAudio.playFanfare(res.rank === 1 ? 'gold' : 'cut');
    },
    [onAwardLp, evaluation.overall]
  );

  // ===================== LIVE RACE VIEW =====================
  if (phase === 'racing' && raceStateRef.current) {
    return (
      <div
        className="min-h-[100dvh] h-[100dvh] w-full flex flex-col overflow-hidden"
        style={{ backgroundColor: theme.bgDark }}
      >
        <header
          className="safe-top shrink-0 px-3 sm:px-5 pb-2 border-b shadow-md"
          style={{
            background: `linear-gradient(90deg, #06182E, #0A3161)`,
            borderColor: '#FACC1555',
          }}
        >
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-300">
                Build a Swimmer • {evaluation.overall} OVR ({evaluation.grade})
              </div>
              <h1 className="text-sm sm:text-base font-black text-white truncate">
                {evaluation.archetype} — {PLAYABLE_EVENTS[eventId].label}
              </h1>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {musicButton}
              {muteButton}
              <button
                type="button"
                onClick={() => {
                  setRaceResult(null);
                  setPhase('draft');
                }}
                className="touch-btn px-2.5 py-1.5 rounded-lg bg-black/45 border border-amber-300/50 text-amber-200 text-[11px] font-black uppercase cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 min-h-0 w-full max-w-4xl mx-auto px-2.5 sm:px-5 pt-2 flex flex-col">
          <PoolCanvas
            raceStateRef={raceStateRef as React.MutableRefObject<RaceState>}
            raceVersion={raceVersion}
            onFinish={handleRaceFinish}
            theme={theme}
          />
        </main>

        {raceResult && (
          <RaceResultsModal
            key={`bs-res-${raceVersion}`}
            title={`Build Final • ${evaluation.overall} OVR`}
            eventLabel={`${PLAYABLE_EVENTS[eventId].label} (LCM)`}
            result={raceResult}
            theme={theme}
            isOlympicFinal
            bannerMessage={
              raceResult.rank === 1
                ? `🥇 GOLD WITH YOUR ${evaluation.overall} OVR BUILD! (+${lpAwarded ?? 25} LP)`
                : raceResult.rank <= 3
                  ? `🏅 PODIUM (#${raceResult.rank}) WITH ${evaluation.overall} OVR! (+${lpAwarded ?? 15} LP)`
                  : `Finished #${raceResult.rank}/${raceResult.laneCount} (+${lpAwarded ?? 10} LP)`
            }
            primaryButtonLabel="New Build →"
            onPrimaryAction={() => resetDraft('free', eventId)}
            secondaryButtonLabel="Race Build Again"
            onSecondaryAction={handleLaunchRace}
          />
        )}
      </div>
    );
  }

  // ===================== DRAFT & REVEAL VIEW =====================
  return (
    <div
      className="min-h-[100dvh] h-[100dvh] w-full flex flex-col overflow-hidden text-white"
      style={{
        background: `radial-gradient(circle at top, #0A316188, ${theme.bgDark} 62%)`,
      }}
    >
      {/* Top Bar */}
      <header
        className="safe-top shrink-0 px-3 sm:px-5 pb-2 border-b shadow-md"
        style={{
          background: 'linear-gradient(90deg, #06182E, #0A3161)',
          borderColor: 'rgba(250,204,21,0.35)',
        }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-300">
              Spin 5 Legends • Pick 1 Trait Each
            </div>
            <h1 className="text-base sm:text-lg font-black text-white leading-tight truncate">
              BUILD A <span className="text-amber-300">SWIMMER</span>
            </h1>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {musicButton}
            {muteButton}
            <button
              type="button"
              onClick={onExit}
              className="touch-btn px-2.5 py-1.5 rounded-lg bg-black/45 border border-amber-300/45 text-amber-200 text-[11px] font-black uppercase cursor-pointer"
            >
              Home
            </button>
          </div>
        </div>

        {/* Daily vs Free Spin + Event Pills */}
        <div className="max-w-2xl mx-auto mt-2 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-xl border border-white/15">
            <button
              type="button"
              onClick={() => resetDraft('daily', eventId)}
              className={`touch-btn px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide cursor-pointer ${
                draftVariant === 'daily'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-white/75'
              }`}
            >
              📅 Daily ({todayKey.slice(5)})
            </button>
            <button
              type="button"
              onClick={() => resetDraft('free', eventId)}
              className={`touch-btn px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide cursor-pointer ${
                draftVariant === 'free'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-white/75'
              }`}
            >
              🎲 Free Spin
            </button>
          </div>

          {bestBuildOvr > 0 && (
            <span className="omega-digits text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200">
              Best OVR: {bestBuildOvr}
            </span>
          )}
        </div>

        <div className="max-w-2xl mx-auto mt-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {PLAYABLE_EVENT_ORDER.map((id) => {
            const active = id === eventId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => resetDraft(draftVariant, id)}
                className="touch-btn shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide cursor-pointer border"
                style={
                  active
                    ? { backgroundColor: '#FACC15', color: '#051610', borderColor: '#FFFFFF' }
                    : { backgroundColor: 'rgba(0,0,0,0.4)', color: 'rgba(255,255,255,0.85)', borderColor: 'rgba(255,255,255,0.16)' }
                }
              >
                {PLAYABLE_EVENTS[id].shortLabel}{id === '50-fr' ? ' ⚡' : ''}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3 safe-bottom">
        <div className="max-w-2xl mx-auto space-y-3 pb-4">
          {/* Active Legend Card OR Final Build Reveal */}
          {!isDraftComplete && currentLegend ? (
            <div
              className={`rounded-2xl border-2 p-3.5 sm:p-4 shadow-2xl transition-all duration-200 ${
                spinning ? 'scale-[0.98] opacity-70' : 'scale-100 opacity-100'
              }`}
              style={{
                background:
                  currentLegend.tier === 'goat'
                    ? 'linear-gradient(135deg, #2A1F04, #0F172A)'
                    : 'linear-gradient(135deg, #0A2540, #071422)',
                borderColor: currentLegend.accentColor,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-12 h-12 rounded-2xl bg-black/45 border-2 flex items-center justify-center text-2xl shrink-0"
                    style={{ borderColor: currentLegend.accentColor }}
                  >
                    {currentLegend.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: `${currentLegend.accentColor}28`,
                          color: currentLegend.accentColor,
                        }}
                      >
                        {currentLegend.team} •{' '}
                        {currentLegend.tier === 'goat'
                          ? 'GOAT PULL'
                          : currentLegend.tier === 'wildcard'
                            ? 'WILDCARD'
                            : 'OLYMPIAN'}
                      </span>
                      <span className="text-[10px] font-bold text-white/60">
                        Pick {lockedCount + 1}/5
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-white leading-tight truncate mt-0.5">
                      {currentLegend.name}
                    </h2>
                    <p className="text-[11px] font-semibold text-white/75 truncate">
                      {currentLegend.tagline}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={respinsLeft <= 0}
                  onClick={handleRespin}
                  className={`touch-btn shrink-0 min-h-[44px] px-3 py-1.5 rounded-xl border font-black text-[11px] uppercase cursor-pointer flex flex-col items-center justify-center leading-tight ${
                    respinsLeft > 0
                      ? 'bg-white/10 hover:bg-white/20 border-white/30 text-white active:scale-95'
                      : 'bg-black/30 border-white/10 text-white/35 cursor-not-allowed'
                  }`}
                >
                  <span>🔄 Re-Spin</span>
                  <span className="omega-digits text-[9px] text-amber-300">
                    {respinsLeft} left
                  </span>
                </button>
              </div>
              <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-bold text-white/80">
                <span>Tap ONE open slot below to steal that trait!</span>
                {lockedCount > 0 && (
                  <span className="omega-digits font-black text-amber-300">
                    Live OVR: {evaluation.overall}
                  </span>
                )}
              </div>
            </div>
          ) : (
            /* COMPLETED BUILD CARD */
            <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-[#1B1605] via-[#0A1F38] to-[#06111F] p-4 shadow-[0_0_32px_rgba(250,204,21,0.22)] text-center space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-[0.24em] text-amber-300">
                Build Complete • {PLAYABLE_EVENTS[eventId].label}
              </div>
              <div className="flex items-center justify-center gap-4">
                <div className="px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 font-black text-3xl omega-digits shadow-lg">
                  {evaluation.grade}
                </div>
                <div className="text-left">
                  <div className="omega-digits text-3xl font-black text-white leading-none">
                    {evaluation.overall} <span className="text-sm text-amber-300">OVR</span>
                  </div>
                  <div className="text-xs font-black text-emerald-300 mt-1">
                    {evaluation.archetype}
                  </div>
                  <div className="omega-digits text-[11px] font-bold text-white/75">
                    Projected LCM: {formatSwimTime(evaluation.projectedTimeSec)}
                    {evaluation.synergyBonus > 0 ? ' • +2 5-Tool Bonus!' : ''}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleLaunchRace}
                  className="touch-btn w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-wider cursor-pointer shadow-[0_0_20px_rgba(250,204,21,0.4)] active:scale-[0.98]"
                >
                  🏊 Race in Brisbane Final →
                </button>
                <button
                  type="button"
                  onClick={() => resetDraft('free', eventId)}
                  className="touch-btn w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 text-white font-black text-xs uppercase tracking-wider cursor-pointer active:scale-[0.98]"
                >
                  🎲 Spin New Build
                </button>
              </div>
            </div>
          )}

          {/* 5 Attribute Slots */}
          <div className="space-y-2">
            {BUILD_TRAITS.map((trait) => {
              const locked = picks[trait.id];
              const previewRating = currentLegend ? currentLegend.ratings[trait.id] : null;
              const canPick = !locked && !isDraftComplete && currentLegend !== null;

              if (locked) {
                return (
                  <div
                    key={trait.id}
                    className="rounded-xl border border-emerald-400/50 bg-emerald-950/30 p-2.5 sm:p-3 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-black/40 border border-white/15 flex items-center justify-center text-lg shrink-0">
                        {trait.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                          {trait.label}
                        </div>
                        <div className="text-xs font-bold text-white truncate">
                          {locked.legend.icon} {locked.legend.name}{' '}
                          <span className="text-[10px] text-white/60">({locked.legend.team})</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`omega-digits text-xl font-black ${ratingColorClass(locked.rating)}`}
                      >
                        {locked.rating}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-[9px] font-black uppercase text-emerald-300">
                        Locked
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={trait.id}
                  type="button"
                  disabled={!canPick}
                  onClick={() => handleLockTrait(trait.id)}
                  className="touch-btn w-full rounded-xl border-2 border-white/15 hover:border-amber-300/80 bg-white/[0.05] hover:bg-white/[0.09] p-2.5 sm:p-3 flex items-center justify-between gap-2.5 text-left cursor-pointer active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-black/40 border border-white/15 flex items-center justify-center text-lg shrink-0">
                      {trait.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-black uppercase tracking-wider text-white">
                        {trait.label}
                      </div>
                      <div className="text-[11px] font-semibold text-white/65 truncate">
                        {trait.hint}
                      </div>
                    </div>
                  </div>

                  {previewRating !== null && (
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`omega-digits text-xl font-black ${ratingColorClass(previewRating)}`}
                      >
                        {previewRating}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                        Take
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
