import { useCallback, useEffect, useRef, useState } from 'react';
import { swimAudio } from '../engine/audio';
import {
  createRaceState,
  formatSwimTime,
  getPlayerSwimmer,
  type RaceConfig,
  type RaceResult,
  type RaceState,
} from '../engine/raceEngine';
import type { StageTheme } from '../theme/stageTheme';
import { PoolCanvas } from './PoolCanvas';

export const RELAY_MAX_CHEERS = 20;
export const RELAY_CHEER_DROP_PER_TAP = 0.045;
export const RELAY_MAX_CHEER_DROP = RELAY_MAX_CHEERS * RELAY_CHEER_DROP_PER_TAP; // 0.90s
const FAST_FORWARD_RATE = 18; // 18x real-time: ~54s leg plays in ~3.0s

export interface RelayLegDef {
  strokeLabel: string;
  ourName: string;
  ourSplitTargetSec: number;
  rivalName: string;
  rivalSplitTargetSec: number;
}

export interface RelayRivalTeamTotal {
  team: string;
  label: string;
  totalSec: number;
}

export interface RelaySpec {
  id: 'dynamo-400mr' | 'olympic-4x100mr';
  title: string;
  subtitle: string;
  ourTeam: string;
  rivalTeam: string;
  course: 'SCY' | 'LCM';
  leadoffConfig: RaceConfig;
  legs2to4: [RelayLegDef, RelayLegDef, RelayLegDef];
  /** Full fixed field of rival team total times for accurate 6- or 8-team scoring */
  rivalTeamTotals?: RelayRivalTeamTotal[];
}

export interface RelayOutcome {
  won: boolean;
  ourTotalSec: number;
  rivalTotalSec: number;
  rank: number; // 1..6 (Dynamo) or 1..8 (Olympic)
  fieldSize: number;
  splits: { leg: number; stroke: string; name: string; splitSec: number }[];
  cheers: number;
  standings: { team: string; totalSec: number; isUs: boolean; rank: number }[];
}

/**
 * Pure helper shared by the live Fast-Forward watch loop and headless regression tests.
 * When `frozenLegSplits` is provided (from the live cumulative clock), those exact wall-touch
 * splits are used so printed splits and animated progress bars are 100% unified.
 */
export function simulateRelayLegs2to4(
  spec: RelaySpec,
  leadoffOurSec: number,
  leadoffRivalSec: number,
  cheers: number,
  frozenLegSplits?: [number, number, number]
): RelayOutcome {
  const cappedCheers = Math.max(0, Math.min(RELAY_MAX_CHEERS, cheers));
  const cheerDropTotal = Math.min(RELAY_MAX_CHEER_DROP, cappedCheers * RELAY_CHEER_DROP_PER_TAP);
  const leg1 = Number(leadoffOurSec.toFixed(2));

  const splits: RelayOutcome['splits'] = [
    {
      leg: 1,
      stroke: 'BACK',
      name: 'Thomas Halligan',
      splitSec: leg1,
    },
  ];
  let ourSum = leg1;
  let rivalSum = Number(leadoffRivalSec.toFixed(2));

  spec.legs2to4.forEach((leg, i) => {
    const ourSplit = frozenLegSplits
      ? Number(frozenLegSplits[i].toFixed(2))
      : Number(Math.max(40, leg.ourSplitTargetSec - cheerDropTotal / 3).toFixed(2));
    ourSum += ourSplit;
    rivalSum += leg.rivalSplitTargetSec;
    splits.push({
      leg: i + 2,
      stroke: leg.strokeLabel,
      name: leg.ourName,
      splitSec: ourSplit,
    });
  });

  ourSum = Number(ourSum.toFixed(2));
  rivalSum = Number(rivalSum.toFixed(2));

  // Build real multi-team standings (6 teams Dynamo / 8 nations Olympic)
  const rawField: { team: string; totalSec: number; isUs: boolean }[] = [
    { team: spec.ourTeam, totalSec: ourSum, isUs: true },
  ];

  if (spec.rivalTeamTotals && spec.rivalTeamTotals.length > 0) {
    spec.rivalTeamTotals.forEach((r) => {
      rawField.push({ team: r.team, totalSec: Number(r.totalSec.toFixed(2)), isUs: false });
    });
    // Keep main rival synchronized with actual simulated leadoff + legs 2..4 if present
    const mainRivalEntry = rawField.find((e) => !e.isUs && e.team === spec.rivalTeam);
    if (mainRivalEntry) {
      mainRivalEntry.totalSec = rivalSum;
    }
  } else {
    rawField.push({ team: spec.rivalTeam, totalSec: rivalSum, isUs: false });
  }

  rawField.sort((a, b) => {
    if (Math.abs(a.totalSec - b.totalSec) < 0.005) {
      return a.isUs ? -1 : 1;
    }
    return a.totalSec - b.totalSec;
  });

  const standings = rawField.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));

  const ourStanding = standings.find((s) => s.isUs)!;
  const fieldSize = standings.length;

  return {
    won: ourStanding.rank === 1,
    ourTotalSec: ourSum,
    rivalTotalSec: rivalSum,
    rank: ourStanding.rank,
    fieldSize,
    splits,
    cheers: cappedCheers,
    standings,
  };
}

interface RelayModalProps {
  spec: RelaySpec;
  theme: StageTheme;
  onComplete: (outcome: RelayOutcome) => void;
}

export function RelayModal({ spec, theme, onComplete }: RelayModalProps) {
  const [phase, setPhase] = useState<'leadoff' | 'watch' | 'done'>('leadoff');
  const [leadoffOur, setLeadoffOur] = useState(spec.leadoffConfig.playerTargetTimeSec);
  const [leadoffRival, setLeadoffRival] = useState(spec.leadoffConfig.playerTargetTimeSec + 0.12);
  const [raceVersion, setRaceVersion] = useState(0);
  const [continueUnlocked, setContinueUnlocked] = useState(false);

  // Freeze spec reference keyed by spec.id so parent re-renders never wipe active race or cheers (B04)
  const specRef = useRef<RelaySpec>(spec);
  const activeSpecIdRef = useRef<string>(spec.id);
  const raceStateRef = useRef<RaceState>(createRaceState(spec.leadoffConfig));
  const watchStartedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Shared cumulative clock watch state (Legs 2–4 Fast-Forward)
  const [watchClockSec, setWatchClockSec] = useState(0);
  const [ourLegIdx, setOurLegIdx] = useState(0); // 0, 1, 2 for legs 2..4
  const [rivalLegIdx, setRivalLegIdx] = useState(0);
  const [ourLegProg, setOurLegProg] = useState(0);
  const [rivalLegProg, setRivalLegProg] = useState(0);
  const [frozenSplitsView, setFrozenSplitsView] = useState<(number | null)[]>([null, null, null]);
  const [exchangeBanner, setExchangeBanner] = useState<string | null>(null);
  const [cheers, setCheers] = useState(0);
  const [cheerFlash, setCheerFlash] = useState(false);
  const [outcome, setOutcome] = useState<RelayOutcome | null>(null);
  const [showRevengeOverlay, setShowRevengeOverlay] = useState(false);
  const [revengeStep, setRevengeStep] = useState(0);

  // Mutable refs for the RAF watch loop (never reset by React re-renders)
  const cheersRef = useRef(0);
  const legCheerDropsRef = useRef<[number, number, number]>([0, 0, 0]);
  const ourActiveLegRef = useRef(0);
  const watchActiveRef = useRef(false);

  // Only reset when the relay identity itself changes (NOT on parent object identity changes!)
  useEffect(() => {
    if (activeSpecIdRef.current !== spec.id) {
      activeSpecIdRef.current = spec.id;
      specRef.current = spec;
      watchStartedRef.current = false;
      raceStateRef.current = createRaceState(spec.leadoffConfig);
      setPhase('leadoff');
      setOutcome(null);
      setRaceVersion((v) => v + 1);
    }
  }, [spec]);

  const handleRetryLeg = useCallback(() => {
    swimAudio.unlock();
    watchStartedRef.current = false;
    watchActiveRef.current = false;
    cheersRef.current = 0;
    legCheerDropsRef.current = [0, 0, 0];
    ourActiveLegRef.current = 0;
    raceStateRef.current = createRaceState(specRef.current.leadoffConfig);
    setCheers(0);
    setFrozenSplitsView([null, null, null]);
    setOutcome(null);
    setPhase('leadoff');
    setRaceVersion((v) => v + 1);
  }, []);

  const handleLeadoffFinish = useCallback((state: RaceState) => {
    // Idempotent guard: transition from leadoff → watch EXACTLY once (B02)
    if (watchStartedRef.current) return;
    watchStartedRef.current = true;

    const currentSpec = specRef.current;
    const res: RaceResult | null = state.result;
    const playerSw = getPlayerSwimmer(state);
    const fallbackOur =
      playerSw && playerSw.finishOfficialTimeSec !== null
        ? playerSw.finishOfficialTimeSec
        : currentSpec.leadoffConfig.playerTargetTimeSec;
    const ourT = Number((res?.officialTimeSec ?? fallbackOur).toFixed(2));
    const rivalT = Number((res?.mainRivalTimeSec ?? ourT + 0.1).toFixed(2));

    setLeadoffOur(ourT);
    setLeadoffRival(rivalT);
    setWatchClockSec(Math.min(ourT, rivalT));
    setOurLegIdx(0);
    setRivalLegIdx(0);
    setOurLegProg(0);
    setRivalLegProg(0);
    setFrozenSplitsView([null, null, null]);
    setExchangeBanner(`EXCHANGE → ${currentSpec.legs2to4[0].ourName.toUpperCase()} (${currentSpec.legs2to4[0].strokeLabel})`);
    cheersRef.current = 0;
    legCheerDropsRef.current = [0, 0, 0];
    ourActiveLegRef.current = 0;
    setCheers(0);
    setPhase('watch');
  }, []);

  // Safety stall detector during leadoff (B02)
  useEffect(() => {
    if (phase !== 'leadoff') return;
    let stuckMs = 0;
    const timer = setInterval(() => {
      if (watchStartedRef.current) return;
      const st = raceStateRef.current;
      const player = getPlayerSwimmer(st);
      if (player && (player.finished || player.progress / st.config.visualLengths >= 0.998)) {
        stuckMs += 250;
        if (stuckMs >= 900) {
          handleLeadoffFinish(st);
        }
      } else {
        stuckMs = 0;
      }
    }, 250);
    return () => clearInterval(timer);
  }, [phase, handleLeadoffFinish]);

  // Unified Cumulative-Clock Fast-Forward Watch Loop for Legs 2–4 (B21)
  useEffect(() => {
    if (phase !== 'watch') return;
    watchActiveRef.current = true;
    const currentSpec = specRef.current;

    let raf = 0;
    let last = performance.now();

    // Shared cumulative race clock starting at the first exchange touch
    let simTime = Math.min(leadoffOur, leadoffRival);

    // Our team leg tracking
    let oIdx = 0;
    let oProg = 0; // 0..1 on leg oIdx
    let oLegStart = leadoffOur;
    let oDone = false;
    const oFrozenSplits: (number | null)[] = [null, null, null];

    // Rival team leg tracking
    let rIdx = 0;
    let rProg = 0;
    let rLegStart = leadoffRival;
    let rDone = false;

    const tick = (now: number) => {
      if (!watchActiveRef.current) return;
      const realDt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const simDt = realDt * FAST_FORWARD_RATE;
      simTime += simDt;

      // Advance our swimming leg once our exchange time has arrived
      if (!oDone && simTime >= oLegStart) {
        const leg = currentSpec.legs2to4[oIdx];
        const prevElapsed = Math.max(0, simTime - simDt - oLegStart);
        const dtForLeg = Math.min(simDt, simTime - oLegStart);
        const effectiveSplit = Math.max(40, leg.ourSplitTargetSec - legCheerDropsRef.current[oIdx]);

        // Advance progress deterministically using current leg's effective split
        // Cheer boost applies ONLY to the currently swimming leg (oIdx)!
        const nextProg = oProg + dtForLeg / effectiveSplit;
        if (nextProg >= 1) {
          const fracToWall = (1 - oProg) * effectiveSplit;
          const exactWallTime = oLegStart + prevElapsed + fracToWall;
          const frozenSplit = Number(Math.max(40, exactWallTime - oLegStart).toFixed(2));
          oFrozenSplits[oIdx] = frozenSplit;
          setFrozenSplitsView([...oFrozenSplits]);

          if (oIdx < 2) {
            oLegStart = oLegStart + frozenSplit;
            oIdx += 1;
            ourActiveLegRef.current = oIdx;
            // Carry fractional step after wall touch into next leg
            const leftoverDt = Math.max(0, simTime - oLegStart);
            const nextLegEff = Math.max(
              40,
              currentSpec.legs2to4[oIdx].ourSplitTargetSec - legCheerDropsRef.current[oIdx]
            );
            oProg = Math.min(0.99, leftoverDt / nextLegEff);
            setOurLegIdx(oIdx);
            const incoming = currentSpec.legs2to4[oIdx];
            setExchangeBanner(`EXCHANGE → ${incoming.ourName.toUpperCase()} (${incoming.strokeLabel})`);
            swimAudio.playSplash('power');
          } else {
            oProg = 1;
            oDone = true;
          }
        } else {
          oProg = nextProg;
        }
      }

      // Advance main rival swimming leg on the exact same shared clock
      if (!rDone && simTime >= rLegStart) {
        const leg = currentSpec.legs2to4[rIdx];
        const dtForLeg = Math.min(simDt, simTime - rLegStart);
        const nextProg = rProg + dtForLeg / leg.rivalSplitTargetSec;
        if (nextProg >= 1) {
          if (rIdx < 2) {
            rLegStart += leg.rivalSplitTargetSec;
            rIdx += 1;
            const leftoverDt = Math.max(0, simTime - rLegStart);
            rProg = Math.min(0.99, leftoverDt / currentSpec.legs2to4[rIdx].rivalSplitTargetSec);
            setRivalLegIdx(rIdx);
          } else {
            rProg = 1;
            rDone = true;
          }
        } else {
          rProg = nextProg;
        }
      }

      setWatchClockSec(simTime);
      setOurLegProg(oDone ? 1 : Math.max(0, Math.min(1, oProg)));
      setRivalLegProg(rDone ? 1 : Math.max(0, Math.min(1, rProg)));

      if (oDone && rDone) {
        watchActiveRef.current = false;
        const finalizedSplits: [number, number, number] = [
          oFrozenSplits[0] ?? currentSpec.legs2to4[0].ourSplitTargetSec,
          oFrozenSplits[1] ?? currentSpec.legs2to4[1].ourSplitTargetSec,
          oFrozenSplits[2] ?? currentSpec.legs2to4[2].ourSplitTargetSec,
        ];
        const finalOut = simulateRelayLegs2to4(
          currentSpec,
          leadoffOur,
          leadoffRival,
          cheersRef.current,
          finalizedSplits
        );
        setOutcome(finalOut);
        setPhase('done');
        swimAudio.playFanfare(finalOut.won ? 'gold' : finalOut.rank <= 3 ? 'pr' : 'cut');
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      watchActiveRef.current = false;
      cancelAnimationFrame(raf);
    };
  }, [phase, leadoffOur, leadoffRival]);

  // Focus watch/done card and enforce 450ms accidental-tap lock on Continue (B08/B23)
  useEffect(() => {
    if (phase === 'watch' || phase === 'done') {
      containerRef.current?.focus({ preventScroll: true });
    }
    if (phase !== 'done') {
      setContinueUnlocked(false);
      return;
    }
    setContinueUnlocked(false);
    const t = setTimeout(() => setContinueUnlocked(true), 450);
    return () => clearTimeout(t);
  }, [phase]);

  const handleCheer = () => {
    if (cheersRef.current >= RELAY_MAX_CHEERS) return;
    swimAudio.unlock();
    swimAudio.playCheer();
    cheersRef.current += 1;
    // Apply boost ONLY to the currently swimming leg (B21)
    const activeIdx = ourActiveLegRef.current;
    legCheerDropsRef.current[activeIdx] = Math.min(
      RELAY_MAX_CHEER_DROP,
      legCheerDropsRef.current[activeIdx] + RELAY_CHEER_DROP_PER_TAP
    );
    setCheers(cheersRef.current);
    setCheerFlash(true);
    setTimeout(() => setCheerFlash(false), 160);
  };

  const handleFinishContinue = () => {
    if (!continueUnlocked || !outcome) return;
    onComplete(outcome);
  };

  // Auto-clear incoming swimmer exchange banner after 1.15s (W01) — must sit above conditional return!
  useEffect(() => {
    if (!exchangeBanner) return;
    const t = setTimeout(() => setExchangeBanner(null), 1150);
    return () => clearTimeout(t);
  }, [exchangeBanner]);

  const activeSpec = specRef.current;

  const beatSwimAtlanta = activeSpec.id === 'dynamo-400mr' && outcome && outcome.ourTotalSec < outcome.rivalTotalSec;
  // A rivalry win counts even when another club takes first.
  useEffect(() => {
    if (phase === 'done' && beatSwimAtlanta) {
      setShowRevengeOverlay(true);
      setRevengeStep(0);
      swimAudio.playRedemptionSting();
      const t1 = setTimeout(() => setRevengeStep(1), 850);
      const t2 = setTimeout(() => setRevengeStep(2), 1750);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    setShowRevengeOverlay(false);
  }, [phase, beatSwimAtlanta]);

  if (phase === 'leadoff') {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col overflow-hidden"
        style={{ backgroundColor: theme.bgDark }}
      >
        <div
          className="safe-top shrink-0 px-3 sm:px-4 py-2 border-b flex items-center justify-between gap-2"
          style={{
            background: `linear-gradient(90deg, ${theme.primaryDark}, ${theme.primary})`,
            borderColor: theme.border,
          }}
        >
          <div className="w-16 shrink-0" />
          <div className="text-center min-w-0 flex-1">
            <div
              className="text-[10px] font-black uppercase tracking-[0.2em] truncate"
              style={{ color: theme.accent }}
            >
              RELAY LEG 1/4 • BACKSTROKE LEADOFF
            </div>
            <div className="text-xs sm:text-base font-black text-white truncate">
              {activeSpec.title}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetryLeg}
            className="touch-btn shrink-0 px-2.5 py-1 rounded-lg bg-black/40 border border-white/25 text-[10px] font-black uppercase tracking-wider text-white/90 hover:bg-black/60 cursor-pointer"
          >
            Retry Leg
          </button>
        </div>

        <main className="flex-1 min-h-0 max-w-4xl w-full mx-auto px-2.5 sm:px-5 pt-2 flex flex-col">
          <PoolCanvas
            raceStateRef={raceStateRef}
            raceVersion={raceVersion}
            onFinish={handleLeadoffFinish}
            theme={theme}
          />
        </main>
      </div>
    );
  }

  const ourActiveLeg = activeSpec.legs2to4[ourLegIdx] ?? activeSpec.legs2to4[2];
  const rivalActiveLeg = activeSpec.legs2to4[rivalLegIdx] ?? activeSpec.legs2to4[2];
  const cheerCapped = cheers >= RELAY_MAX_CHEERS;

  // Compare the two clocks at exactly the same distance, including exchange gaps.
  const rivalAtOurPosition = activeSpec.legs2to4.reduce((time, leg, i) =>
    time + leg.rivalSplitTargetSec * (i < ourLegIdx ? 1 : i === ourLegIdx ? ourLegProg : 0),
    leadoffRival);
  const ourTouch = frozenSplitsView[2] === null
    ? Math.max(leadoffOur, watchClockSec)
    : frozenSplitsView.reduce<number>((sum, split) => sum + (split ?? 0), leadoffOur);
  const liveGapSec = Number((rivalAtOurPosition - ourTouch).toFixed(2));
  const gapLabel =
    Math.abs(liveGapSec) < 0.02
      ? 'DEAD EVEN'
      : liveGapSec > 0
        ? `+${liveGapSec.toFixed(2)}s AHEAD`
        : `${liveGapSec.toFixed(2)}s BEHIND`;

  const revengeMargin = outcome
    ? Math.abs(outcome.rivalTotalSec - outcome.ourTotalSec).toFixed(2)
    : '0.01';

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={activeSpec.title}
      className="fixed inset-0 z-50 flex items-center-safe justify-center p-4 safe-top safe-bottom stadium-stripes outline-none overflow-y-auto"
      style={{
        background: `radial-gradient(circle at 50% 25%, ${theme.primary}, ${theme.primaryDark} 60%, ${theme.bgDark} 94%)`,
      }}
    >
      {showRevengeOverlay && phase === 'done' && outcome && (
        <button
          type="button"
          aria-label="See official relay result"
          onClick={() => { if (continueUnlocked) setShowRevengeOverlay(false); }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center-safe bg-[#030A07]/95 backdrop-blur-md px-4 safe-top safe-bottom overflow-y-auto text-center cursor-pointer select-none"
        >
          <div className="keepsake-enter space-y-4 max-w-sm w-full">
            <div className="text-xs font-black tracking-widest text-white">DYNAMO • 400 MEDLEY RELAY</div>
            <div className="text-xs text-emerald-100/85">Thomas · Johnny · Colin · King</div>
            <div className="text-sm sm:text-base font-black uppercase tracking-[0.26em] text-rose-400 omega-digits">
              2026 — LOST BY 0.28
            </div>
            {revengeStep >= 1 && (
              <div className="text-xl sm:text-2xl font-black uppercase tracking-[0.18em] text-emerald-300 omega-digits">
                Today · Beat SwimAtlanta by {revengeMargin}s
              </div>
            )}
            {revengeStep >= 2 && (
              <div className="text-3xl sm:text-4xl font-black uppercase tracking-[0.08em] text-[#FACC15] drop-shadow-[0_0_24px_rgba(250,204,21,0.75)]">
                REDEMPTION.
              </div>
            )}
            <div className="pt-4 text-xs font-black uppercase tracking-widest text-white/85">
              See official result →
            </div>
          </div>
        </button>
      )}
      <div
        inert={showRevengeOverlay}
        className="w-full max-w-md rounded-3xl border-2 p-5 shadow-2xl space-y-4 my-auto"
        style={{ backgroundColor: theme.bgDark, borderColor: theme.accent }}
      >
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            {phase === 'watch' && (
              <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-200 text-[9px] font-black uppercase tracking-widest">
                Fast-Forward
              </span>
            )}
            <span
              className="text-[10px] font-black uppercase tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              {phase === 'watch'
                ? `LEG ${ourLegIdx + 2}/4 • ${ourActiveLeg.strokeLabel}`
                : `OFFICIAL RELAY RESULT (${activeSpec.course})`}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
            {activeSpec.title}
          </h2>
          <p className="text-xs text-white/75 mt-0.5">{activeSpec.subtitle}</p>
        </div>

        {phase === 'watch' && (
          <>
            <div className="space-y-3 rounded-2xl border border-white/15 p-3.5 bg-black/35">
              {/* Shared Cumulative Clock */}
              <div className="text-center">
                <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/55">
                  Cumulative Race Clock
                </div>
                <div
                  className="omega-digits text-2xl font-black leading-tight"
                  style={{ color: theme.accent }}
                >
                  {formatSwimTime(watchClockSec)}
                </div>
              </div>

              {/* Incoming Swimmer Exchange Banner (W01) */}
              {exchangeBanner && (
                <div
                  className="px-2.5 py-1 rounded-xl border text-center text-[10px] font-black uppercase tracking-wider animate-pulse"
                  style={{
                    backgroundColor: `${theme.accent}24`,
                    borderColor: theme.accent,
                    color: theme.accent,
                  }}
                >
                  {exchangeBanner}
                </div>
              )}

              {/* Our Team Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-black">
                  <span style={{ color: theme.accent }}>
                    {ourActiveLeg.ourName} ({activeSpec.ourTeam})
                  </span>
                  <span className="omega-digits text-white/80">
                    {ourActiveLeg.strokeLabel}
                  </span>
                </div>
                <div className="h-5 rounded-full bg-white/10 overflow-hidden border border-white/20 p-0.5">
                  <div
                    className="h-full rounded-full transition-[width] duration-75"
                    style={{
                      width: `${Math.max(4, ourLegProg * 100)}%`,
                      background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent})`,
                    }}
                  />
                </div>
              </div>

              {/* Live Running Gap Pill (W01) */}
              <div className="flex items-center justify-center">
                <span
                  className={`omega-digits px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                    liveGapSec > 0.01
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                      : liveGapSec < -0.01
                        ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                        : 'bg-white/10 border-white/25 text-white/85'
                  }`}
                >
                  {gapLabel}
                </span>
              </div>

              {/* Rival Team Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-red-200">
                  <span>
                    {rivalActiveLeg.rivalName} ({activeSpec.rivalTeam})
                  </span>
                  <span className="omega-digits text-white/60">
                    {rivalActiveLeg.strokeLabel}
                  </span>
                </div>
                <div className="h-4 rounded-full bg-white/10 overflow-hidden border border-white/15 p-0.5">
                  <div
                    className="h-full rounded-full transition-[width] duration-75 bg-gradient-to-r from-red-700 to-rose-400"
                    style={{ width: `${Math.max(4, rivalLegProg * 100)}%` }}
                  />
                </div>
              </div>

              {/* Frozen splits strip as each leg touches the wall */}
              <div className="grid grid-cols-4 gap-1 pt-1 text-center text-[10px]">
                <div className="rounded-lg bg-white/10 py-1 px-1">
                  <div className="text-white/55 font-bold">BK</div>
                  <div className="omega-digits font-black text-white">
                    {formatSwimTime(leadoffOur)}
                  </div>
                </div>
                {activeSpec.legs2to4.map((leg, i) => (
                  <div key={leg.strokeLabel} className="rounded-lg bg-white/10 py-1 px-1">
                    <div className="text-white/55 font-bold">{leg.strokeLabel.slice(0, 2)}</div>
                    <div className="omega-digits font-black text-white">
                      {frozenSplitsView[i] !== null
                        ? formatSwimTime(frozenSplitsView[i]!)
                        : '—'}
                    </div>
                  </div>
                ))}
              </div>
              {/* Visible Cheer Boost Meter (W01) */}
              <div className="space-y-1 pt-0.5">
                <div className="flex justify-between text-[9px] font-black uppercase tracking-wider text-white/65">
                  <span>Cheer Boost Meter</span>
                  <span className="omega-digits" style={{ color: cheerCapped ? '#FACC15' : theme.accent }}>
                    {cheers}/{RELAY_MAX_CHEERS}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-black/55 border border-white/15 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full transition-[width] duration-100"
                    style={{
                      width: `${Math.max(3, (cheers / RELAY_MAX_CHEERS) * 100)}%`,
                      background: cheerCapped
                        ? 'linear-gradient(90deg, #F59E0B, #FDE047)'
                        : `linear-gradient(90deg, ${theme.primary}, ${theme.accent})`,
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheer}
              disabled={cheerCapped}
              className={`touch-btn w-full py-4 rounded-2xl font-black text-sm sm:text-base uppercase tracking-wider transition-transform ${
                cheerCapped
                  ? 'opacity-90 cursor-not-allowed'
                  : 'cursor-pointer'
              } ${cheerFlash ? 'scale-95 brightness-125' : ''}`}
              style={{
                backgroundColor: cheerCapped ? '#FACC15' : theme.accent,
                color: cheerCapped ? '#0F172A' : theme.accentText,
                boxShadow: cheerCapped
                  ? '0 0 24px rgba(250,204,21,0.65)'
                  : `0 0 28px ${theme.accent}66`,
              }}
            >
              {cheerCapped
                ? activeSpec.id === 'dynamo-400mr'
                  ? '🔥 MAX BOOST! BRING IT HOME, KING!'
                  : `🔥 MAX BOOST! BRING IT HOME, ${activeSpec.legs2to4[2].ourName.split(' ')[0].toUpperCase()}!`
                : `📣 CHEER ${ourActiveLeg.ourName.split(' ')[0].toUpperCase()}! (${cheers}/${RELAY_MAX_CHEERS})`}
            </button>
          </>
        )}

        {phase === 'done' && outcome && (
          <>
            <div
              className={`rounded-2xl border-2 p-3 text-center ${
                outcome.won || beatSwimAtlanta
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : outcome.rank <= 3 && activeSpec.id === 'olympic-4x100mr'
                    ? 'bg-amber-500/20 border-amber-300 text-amber-100'
                    : 'bg-rose-950/50 border-rose-400/60 text-rose-200'
              }`}
            >
              <div className="text-lg font-black">
                {activeSpec.id === 'dynamo-400mr'
                  ? beatSwimAtlanta
                    ? `🔥 BEAT SWIMATLANTA • #${outcome.rank} OF ${outcome.fieldSize}`
                    : outcome.ourTotalSec === outcome.rivalTotalSec
                      ? 'TIED SWIMATLANTA!'
                      : `FINISHED #${outcome.rank} OF ${outcome.fieldSize}`
                  : outcome.won
                    ? '🥇 OLYMPIC RELAY GOLD!!'
                    : outcome.rank === 2
                      ? '🥈 OLYMPIC RELAY SILVER!'
                      : outcome.rank === 3
                        ? '🥉 OLYMPIC RELAY BRONZE!'
                        : `#${outcome.rank} PLACE OF ${outcome.fieldSize} NATIONS`}
              </div>
              <div className="omega-digits text-sm font-black mt-1 text-white">
                {activeSpec.ourTeam} {formatSwimTime(outcome.ourTotalSec)} vs{' '}
                {activeSpec.rivalTeam} {formatSwimTime(outcome.rivalTotalSec)}
              </div>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-white/15 p-3 bg-black/35">
              {outcome.splits.map((sp) => (
                <div
                  key={sp.leg}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-white/90">
                    {sp.leg}. {sp.name}{' '}
                    <span className="text-[10px] text-white/55">
                      ({sp.stroke})
                    </span>
                  </span>
                  <span
                    className="omega-digits font-black"
                    style={{ color: theme.accent }}
                  >
                    {formatSwimTime(sp.splitSec)}
                  </span>
                </div>
              ))}
            </div>

            {outcome.standings.length > 2 && (
              <div className="rounded-2xl border border-white/15 p-2.5 bg-black/25 space-y-1 max-h-36 overflow-y-auto">
                <div className="text-[9px] font-black uppercase tracking-[0.18em] text-white/55 px-1">
                  Final Field ({outcome.fieldSize} Teams)
                </div>
                {outcome.standings.map((row) => (
                  <div
                    key={`${row.rank}-${row.team}`}
                    className={`flex items-center justify-between px-2 py-0.5 rounded-lg text-[11px] ${
                      row.isUs ? 'bg-white/15 font-black text-white' : 'text-white/75 font-semibold'
                    }`}
                  >
                    <span>
                      #{row.rank} {row.team}
                      {row.isUs ? ' (YOU)' : ''}
                    </span>
                    <span className="omega-digits">{formatSwimTime(row.totalSec)}</span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleFinishContinue}
              disabled={!continueUnlocked}
              className={`touch-btn w-full py-3.5 rounded-2xl font-black text-base uppercase tracking-wider transition-all ${
                continueUnlocked ? 'cursor-pointer active:scale-[0.98]' : 'opacity-65 cursor-wait'
              }`}
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              Continue →
            </button>
          </>
        )}
      </div>
    </div>
  );
}
