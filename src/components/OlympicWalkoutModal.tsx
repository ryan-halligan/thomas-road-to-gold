import { useEffect, useState } from 'react';
import { swimAudio } from '../engine/audio';
import { formatSwimTime, type RaceConfig } from '../engine/raceEngine';
import type { StageTheme } from '../theme/stageTheme';
import { PortraitAvatar } from './PortraitAvatar';

interface OlympicWalkoutModalProps {
  config: RaceConfig;
  theme: StageTheme;
  isRelay?: boolean;
  onWalkOut: () => void;
}

export function OlympicWalkoutModal({
  config,
  theme,
  isRelay = false,
  onWalkOut,
}: OlympicWalkoutModalProps) {
  // Build ordered lanes 1..laneCount for the NBC-style Lane-by-Lane Intro Strip
  const lanes = Array.from({ length: config.laneCount }, (_, idx) => {
    const laneNum = idx + 1;
    if (laneNum === config.playerLaneNumber) {
      return {
        laneNumber: laneNum,
        name: 'THOMAS HALLIGAN',
        team: config.playerTeam,
        seedTime: config.playerTargetTimeSec,
        isPlayer: true,
      };
    }
    const r = config.rivals.find((rv) => rv.laneNumber === laneNum);
    return r
      ? {
          laneNumber: laneNum,
          name: r.name,
          team: r.team,
          seedTime: r.targetTimeSec,
          isPlayer: false,
        }
      : {
          laneNumber: laneNum,
          name: 'World Finalist',
          team: 'FIN',
          seedTime: config.playerTargetTimeSec + 1.2,
          isPlayer: false,
        };
  });

  const [spotlightActive, setSpotlightActive] = useState(false);

  useEffect(() => {
    swimAudio.unlock();
    // Stadium crowd swell during walkout (no starter beep — W13)
    swimAudio.startCrowdRoar();
    const timer = setTimeout(() => {
      setSpotlightActive(true);
      swimAudio.playCheer();
    }, 550);
    return () => {
      clearTimeout(timer);
      swimAudio.stopCrowdRoar();
    };
  }, []);

  const handleProceed = () => {
    swimAudio.stopCrowdRoar();
    onWalkOut();
  };

  const mainRival = config.rivals.find((r) => r.isMainRival) ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between p-4 sm:p-6 safe-top safe-bottom overflow-y-auto bg-[#040B1A]"
    >
      {/* Solid Opaque Deep-Navy Base beneath radial gradient & spotlight beams (B16) */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 18%, ${theme.accent}33, ${theme.primaryDark} 42%, #02060D 92%)`,
        }}
      />
      {/* Stadium Spotlight Beams */}
      <div
        className="pointer-events-none fixed inset-0 opacity-25"
        style={{
          background:
            'conic-gradient(from 180deg at 20% 0%, rgba(255,215,0,0.45), transparent 22%), conic-gradient(from 180deg at 80% 0%, rgba(255,215,0,0.45), transparent 22%)',
        }}
      />

      {/* Top Banner + Skip */}
      <div className="relative z-10 max-w-2xl mx-auto w-full flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-[0.2em] shadow-lg">
            BRISBANE 2032 • {isRelay ? 'MEDLEY RELAY' : 'OLYMPIC FINAL'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleProceed}
          className="touch-btn px-3 py-1 rounded-full bg-black/50 border border-white/25 text-white/85 text-[10px] font-black uppercase tracking-wider cursor-pointer"
        >
          Skip →
        </button>
      </div>

      {/* Center Spotlight on Thomas — Lane 4 */}
      <div className="relative z-10 max-w-xl mx-auto w-full text-center flex flex-col items-center gap-3 my-4">
        <div className="relative">
          <div
            className="absolute -inset-4 rounded-full blur-3xl opacity-55"
            style={{ backgroundColor: theme.accent }}
          />
          <PortraitAvatar
            portraitKey={theme.portraitKey}
            alt="Thomas Halligan - Brisbane 2032"
            borderColor="#FFD700"
            className="relative w-28 h-28 sm:w-32 sm:h-32 shadow-[0_0_48px_rgba(255,215,0,0.45)]"
          />
        </div>

        <div>
          <div className="text-[11px] font-black uppercase tracking-[0.24em] text-amber-300">
            Lane {config.playerLaneNumber} • {theme.name}
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-none mt-1">
            THOMAS HALLIGAN
          </h2>
          <div className="text-xs sm:text-sm font-bold text-white/85 mt-1.5">
            {config.eventLabel} • Seed {formatSwimTime(config.playerTargetTimeSec)}
          </div>
        </div>

        {/* Status Chips */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-black/45 border border-amber-300/50 text-[10px] font-black uppercase text-amber-200 omega-digits">
            ⚡ Peak {Math.round(config.taperBonus)}%
          </span>
          <span className="px-2.5 py-1 rounded-full bg-black/45 border border-emerald-400/50 text-[10px] font-black uppercase text-emerald-200 omega-digits">
            🔋 Energy {Math.round(config.startingStamina ?? 100 - config.fatigue)}%
          </span>
        </div>

        {/* Full Finalists Field introduced together, spotlighting Thomas + top rival (W13) */}
        <div className="w-full rounded-2xl border border-amber-400/35 bg-black/60 backdrop-blur-sm p-2.5 space-y-1 text-left">
          <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.2em] text-amber-300/80 px-1.5 pb-0.5">
            <span>Tonight&apos;s Finalists • Lanes 1–{config.laneCount}</span>
            {mainRival && spotlightActive && (
              <span className="text-rose-300">vs. {mainRival.shortName}</span>
            )}
          </div>
          {lanes.map((ln) => {
            const isTopRival = Boolean(mainRival && ln.name === mainRival.name);
            return (
              <div
                key={ln.laneNumber}
                className={`flex items-center justify-between px-2.5 py-1 rounded-lg text-xs transition-all duration-300 ${
                  ln.isPlayer
                    ? 'bg-amber-400/25 border border-amber-300 text-amber-200 font-black scale-[1.01]'
                    : isTopRival && spotlightActive
                      ? 'bg-rose-500/20 border border-rose-400/60 text-rose-100 font-bold'
                      : 'bg-white/[0.04] text-white/85'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="omega-digits text-[10px] font-black w-5 text-amber-300">
                    L{ln.laneNumber}
                  </span>
                  <span className="truncate font-bold">{ln.name}</span>
                  <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-white/10 text-white/80 shrink-0">
                    {ln.team}
                  </span>
                </div>
                <span className="omega-digits text-[11px] font-bold shrink-0">
                  {formatSwimTime(ln.seedTime)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Walk Out CTA */}
      <div className="relative z-10 max-w-md mx-auto w-full">
        <button
          type="button"
          onClick={handleProceed}
          className="touch-btn relative w-full py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base sm:text-lg uppercase tracking-wider cursor-pointer active:scale-[0.97] transition-transform shadow-[0_0_32px_rgba(250,204,21,0.55)]"
        >
          <span className="absolute inset-0 rounded-2xl border-2 border-amber-300 animate-pulse-ring pointer-events-none" />
          🏊‍♂️ WALK OUT TO THE BLOCKS →
        </button>
      </div>
    </div>
  );
}
