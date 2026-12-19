import { useEffect, useRef, useState } from 'react';
import { swimAudio } from '../engine/audio';
import {
  createRaceState,
  formatSwimTime,
  type RaceConfig,
  type RaceResult,
  type RaceState,
} from '../engine/raceEngine';
import type { StageTheme } from '../theme/stageTheme';
import { PoolCanvas } from './PoolCanvas';

export interface RelayLegDef {
  strokeLabel: string;
  ourName: string;
  ourSplitTargetSec: number;
  rivalName: string;
  rivalSplitTargetSec: number;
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
}

export interface RelayOutcome {
  won: boolean;
  ourTotalSec: number;
  rivalTotalSec: number;
  rank: number; // 1 = Gold/Win, 2 = Silver/Runner-up, 3 = Bronze
  splits: { leg: number; stroke: string; name: string; splitSec: number }[];
  cheers: number;
}

/** Pure helper so headless verification can also simulate Legs 2–4 cleanly */
export function simulateRelayLegs2to4(
  spec: RelaySpec,
  leadoffOurSec: number,
  leadoffRivalSec: number,
  cheers: number
): RelayOutcome {
  // Each cheer shaves a tiny realistic adrenaline burst (capped cleanly!)
  const cheerDropTotal = Math.min(0.95, cheers * 0.045);
  const splits: RelayOutcome['splits'] = [
    {
      leg: 1,
      stroke: 'BACK',
      name: 'Thomas Halligan',
      splitSec: Number(leadoffOurSec.toFixed(2)),
    },
  ];
  let ourSum = leadoffOurSec;
  let rivalSum = leadoffRivalSec;

  spec.legs2to4.forEach((leg, i) => {
    const legDrop = cheerDropTotal / 3;
    const ourSplit = Number(Math.max(40, leg.ourSplitTargetSec - legDrop).toFixed(2));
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
  const diff = ourSum - rivalSum;
  const rank = diff <= 0 ? 1 : diff <= 0.65 ? 2 : 3;

  return {
    won: diff <= 0,
    ourTotalSec: ourSum,
    rivalTotalSec: rivalSum,
    rank,
    splits,
    cheers,
  };
}

interface RelayModalProps {
  spec: RelaySpec;
  theme: StageTheme;
  onComplete: (outcome: RelayOutcome) => void;
}

export function RelayModal({ spec, theme, onComplete }: RelayModalProps) {
  const [phase, setPhase] = useState<'leadoff' | 'watch' | 'done'>('leadoff');
  const [leadoffOur, setLeadoffOur] = useState(54.9);
  const [leadoffRival, setLeadoffRival] = useState(55.2);
  const [raceVersion, setRaceVersion] = useState(0);
  const raceStateRef = useRef<RaceState>(createRaceState(spec.leadoffConfig));

  // Broadcast watch simulation state (Legs 2–4 at 2.2x speed!)
  const [watchLegIdx, setWatchLegIdx] = useState(0); // 0, 1, 2 for legs 2..4
  const [ourLegProg, setOurLegProg] = useState(0);
  const [rivalLegProg, setRivalLegProg] = useState(0);
  const [cheers, setCheers] = useState(0);
  const [cheerFlash, setCheerFlash] = useState(false);
  const [outcome, setOutcome] = useState<RelayOutcome | null>(null);
  const cheersRef = useRef(0);

  useEffect(() => {
    raceStateRef.current = createRaceState(spec.leadoffConfig);
    setRaceVersion((v) => v + 1);
  }, [spec]);

  const handleLeadoffFinish = (state: RaceState) => {
    const res: RaceResult | null = state.result;
    const ourT = res?.officialTimeSec ?? spec.leadoffConfig.playerTargetTimeSec;
    const rivalT = res?.mainRivalTimeSec ?? ourT + 0.1;
    setLeadoffOur(ourT);
    setLeadoffRival(rivalT);
    setPhase('watch');
    setWatchLegIdx(0);
    setOurLegProg(0);
    setRivalLegProg(0);
    cheersRef.current = 0;
    setCheers(0);
  };

  // Animated 2.2x Broadcast Watch Loop for Legs 2–4
  useEffect(() => {
    if (phase !== 'watch') return;
    let raf = 0;
    let last = performance.now();
    let legIdx = 0;
    let ourP = 0;
    let rivP = 0;

    // Slight initial progress offset reflecting Leg 1 lead/deficit!
    const leadDiff = (leadoffRival - leadoffOur) * 0.04;
    ourP = Math.max(0, Math.min(0.18, leadDiff));
    rivP = Math.max(0, Math.min(0.18, -leadDiff));

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const leg = spec.legs2to4[legIdx];
      // Visual ~2.2x broadcast pacing (~3.2s per leg)
      const cheerBoost = 1 + Math.min(0.05, cheersRef.current * 0.004);
      const ourSpeed = (1 / 3.1) * (leg.rivalSplitTargetSec / leg.ourSplitTargetSec) * cheerBoost;
      const rivSpeed = 1 / 3.1;

      ourP += ourSpeed * dt;
      rivP += rivSpeed * dt;

      if (Math.max(ourP, rivP) >= 1) {
        if (legIdx < 2) {
          legIdx += 1;
          setWatchLegIdx(legIdx);
          // Carry exchange gap smoothly to next diver!
          const carry = (ourP - rivP) * 0.7;
          ourP = Math.max(0, Math.min(0.16, carry));
          rivP = Math.max(0, Math.min(0.16, -carry));
          swimAudio.playSplash('power');
        } else {
          const finalOut = simulateRelayLegs2to4(
            spec,
            leadoffOur,
            leadoffRival,
            cheersRef.current
          );
          setOutcome(finalOut);
          setPhase('done');
          swimAudio.playFanfare(finalOut.won ? 'gold' : 'pr');
          return;
        }
      }

      setOurLegProg(Math.min(1, ourP));
      setRivalLegProg(Math.min(1, rivP));
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, spec, leadoffOur, leadoffRival]);

  const handleCheer = () => {
    swimAudio.unlock();
    swimAudio.playCheer();
    cheersRef.current += 1;
    setCheers(cheersRef.current);
    setCheerFlash(true);
    setTimeout(() => setCheerFlash(false), 180);
  };

  if (phase === 'leadoff') {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col overflow-hidden"
        style={{ backgroundColor: theme.bgDark }}
      >
        <div
          className="safe-top shrink-0 px-4 py-2 border-b text-center"
          style={{
            background: `linear-gradient(90deg, ${theme.primaryDark}, ${theme.primary})`,
            borderColor: theme.border,
          }}
        >
          <div
            className="text-[10px] font-black uppercase tracking-[0.22em]"
            style={{ color: theme.accent }}
          >
            RELAY LEG 1/4 • BACKSTROKE LEADOFF
          </div>
          <div className="text-sm sm:text-base font-black text-white">
            {spec.title}
          </div>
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

  const activeLeg = spec.legs2to4[watchLegIdx] ?? spec.legs2to4[2];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 safe-top safe-bottom stadium-stripes"
      style={{
        background: `radial-gradient(circle at 50% 25%, ${theme.primary}, ${theme.primaryDark} 60%, ${theme.bgDark} 94%)`,
      }}
    >
      <div
        className="w-full max-w-md rounded-3xl border-2 p-5 shadow-2xl space-y-4"
        style={{ backgroundColor: theme.bgDark, borderColor: theme.accent }}
      >
        <div className="text-center">
          <div
            className="text-[10px] font-black uppercase tracking-[0.22em]"
            style={{ color: theme.accent }}
          >
            {phase === 'watch'
              ? `LIVE RELAY • LEG ${watchLegIdx + 2}/4 (${activeLeg.strokeLabel})`
              : `OFFICIAL RELAY RESULT (${spec.course})`}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
            {spec.title}
          </h2>
          <p className="text-xs text-white/75 mt-0.5">{spec.subtitle}</p>
        </div>

        {phase === 'watch' && (
          <>
            <div className="space-y-3 rounded-2xl border border-white/15 p-3.5 bg-black/35">
              {/* Our Team Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-black">
                  <span style={{ color: theme.accent }}>
                    {activeLeg.ourName} ({spec.ourTeam})
                  </span>
                  <span className="omega-digits text-white/80">
                    {activeLeg.strokeLabel}
                  </span>
                </div>
                <div className="h-5 rounded-full bg-white/10 overflow-hidden border border-white/20 p-0.5">
                  <div
                    className="h-full rounded-full transition-[width] duration-75"
                    style={{
                      width: `${Math.max(5, ourLegProg * 100)}%`,
                      background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent})`,
                    }}
                  />
                </div>
              </div>

              {/* Rival Team Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-red-200">
                  <span>
                    {activeLeg.rivalName} ({spec.rivalTeam})
                  </span>
                  <span className="omega-digits text-white/60">
                    {activeLeg.strokeLabel}
                  </span>
                </div>
                <div className="h-4 rounded-full bg-white/10 overflow-hidden border border-white/15 p-0.5">
                  <div
                    className="h-full rounded-full transition-[width] duration-75 bg-gradient-to-r from-red-700 to-rose-400"
                    style={{ width: `${Math.max(5, rivalLegProg * 100)}%` }}
                  />
                </div>
              </div>

              <div className="text-[11px] font-bold text-center text-white/70 omega-digits pt-1">
                Leadoff: {spec.ourTeam} {formatSwimTime(leadoffOur)} vs{' '}
                {spec.rivalTeam} {formatSwimTime(leadoffRival)}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheer}
              className={`touch-btn w-full py-4 rounded-2xl font-black text-base uppercase tracking-wider cursor-pointer transition-transform ${
                cheerFlash ? 'scale-95 brightness-125' : ''
              }`}
              style={{
                backgroundColor: theme.accent,
                color: theme.accentText,
                boxShadow: `0 0 28px ${theme.accent}66`,
              }}
            >
              📣 TAP TO CHEER TEAM! ({cheers})
            </button>
          </>
        )}

        {phase === 'done' && outcome && (
          <>
            <div
              className={`rounded-2xl border-2 p-3 text-center ${
                outcome.won
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-rose-950/50 border-rose-400/60 text-rose-200'
              }`}
            >
              <div className="text-lg font-black">
                {outcome.won
                  ? spec.id === 'olympic-4x100mr'
                    ? '🥇 OLYMPIC RELAY GOLD!!'
                    : `🔥 BEAT ${spec.rivalTeam.toUpperCase()}!!`
                  : spec.id === 'olympic-4x100mr'
                    ? outcome.rank === 2
                      ? '🥈 OLYMPIC RELAY SILVER!'
                      : '🥉 OLYMPIC RELAY BRONZE!'
                    : `CLOSE FINISH (#${outcome.rank})`}
              </div>
              <div className="omega-digits text-sm font-black mt-1 text-white">
                {spec.ourTeam} {formatSwimTime(outcome.ourTotalSec)} vs{' '}
                {spec.rivalTeam} {formatSwimTime(outcome.rivalTotalSec)}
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

            <button
              type="button"
              onClick={() => onComplete(outcome)}
              className="touch-btn w-full py-3.5 rounded-2xl font-black text-base uppercase tracking-wider cursor-pointer active:scale-[0.98]"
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
