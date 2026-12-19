import { STROKE_PROFILES, formatSwimTime, type RaceResult } from '../engine/raceEngine';
import type { StageTheme } from '../theme/stageTheme';

interface RaceResultsModalProps {
  title: string;
  eventLabel: string;
  result: RaceResult;
  theme: StageTheme;
  bannerMessage?: string;
  /** Pack 2: Optional PR drop (positive = faster seconds!) & newly unlocked cut label */
  prDropSec?: number | null;
  newCutLabel?: string | null;
  primaryButtonLabel: string;
  onPrimaryAction: () => void;
  secondaryButtonLabel?: string;
  onSecondaryAction?: () => void;
}

export function RaceResultsModal({
  title,
  eventLabel,
  result,
  theme,
  bannerMessage,
  prDropSec,
  newCutLabel,
  primaryButtonLabel,
  onPrimaryAction,
  secondaryButtonLabel,
  onSecondaryAction,
}: RaceResultsModalProps) {
  const splitGridClass =
    result.splits.length <= 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4';
  const totalTurns =
    result.tracker.turnsGold + result.tracker.turnsGood + result.tracker.turnsMiss;

  // Detect authentic Negative Split (back half <= front half!)
  const hasNegativeSplit = (() => {
    if (result.splits.length < 2) return false;
    const mid = Math.floor(result.splits.length / 2);
    const front = result.splits.slice(0, mid).reduce((a, s) => a + s.splitSec, 0);
    const back = result.splits.slice(mid).reduce((a, s) => a + s.splitSec, 0);
    return back > 0 && back <= front + 0.01;
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm p-3 sm:p-5">
      {/* Authentic Black & Gold Omega Aquatic Touchpad Scoreboard */}
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-2xl border-2 border-amber-400/80 bg-[#05070A] shadow-[0_0_48px_rgba(250,204,21,0.22)]">
        {/* Top Omega Bar */}
        <div
          className="px-4 py-3 flex items-center justify-between gap-3 border-b-2 border-amber-400/60"
          style={{
            background: 'linear-gradient(90deg, #090D14, #111827, #090D14)',
          }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-400">
                OMEGA • {title}
              </span>
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-white/65 truncate mt-0.5">
              {eventLabel}
            </div>
            <div className="text-2xl font-black text-white leading-tight mt-0.5">
              {result.rank === 1
                ? '1ST PLACE!'
                : result.rank === 2
                  ? '2ND PLACE'
                  : result.rank === 3
                    ? '3RD PLACE'
                    : `${result.rank}TH PLACE`}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="omega-digits text-3xl sm:text-4xl font-black leading-none text-amber-300 drop-shadow-[0_0_12px_rgba(252,211,77,0.45)]">
              {formatSwimTime(result.officialTimeSec)}
            </div>
            <div className="omega-digits text-[10px] font-bold text-white/75 mt-1">
              RT {result.reactionTimeSec.toFixed(2)}s
              {result.falseStart ? ' (FS)' : ''}
            </div>
          </div>
        </div>

        <div className="p-4 space-y-3">
          {/* Celebratory Badges Row: PR Drop / New Cut / Negative Split */}
          {(prDropSec && prDropSec > 0.01) || newCutLabel || hasNegativeSplit ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {prDropSec && prDropSec > 0.01 && (
                <span className="omega-digits px-2.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-400 text-[11px] font-black text-emerald-300">
                  ⚡ NEW PB! -{prDropSec.toFixed(2)}s
                </span>
              )}
              {newCutLabel && (
                <span className="px-2.5 py-1 rounded-full bg-amber-400/25 border border-amber-300 text-[11px] font-black text-amber-200">
                  🎯 NEW CUT: {newCutLabel.toUpperCase()}!
                </span>
              )}
              {hasNegativeSplit && (
                <span className="px-2.5 py-1 rounded-full bg-orange-500/25 border border-orange-400 text-[11px] font-black text-orange-200">
                  🔥 NEGATIVE SPLIT
                </span>
              )}
            </div>
          ) : null}

          {bannerMessage && (
            <div
              className="rounded-xl px-3 py-2 border text-center font-black text-sm"
              style={{
                backgroundColor: `${theme.primary}30`,
                borderColor: 'rgba(250,204,21,0.55)',
                color: '#FDE047',
              }}
            >
              {bannerMessage}
            </div>
          )}

          {/* Rival Head-to-Head */}
          {result.mainRivalName && result.deltaToMainRivalSec !== null && (
            <div
              className={`rounded-xl px-3 py-1.5 border text-center font-black text-xs sm:text-sm ${
                result.beatMainRival
                  ? 'bg-emerald-500/18 border-emerald-400/50 text-emerald-300'
                  : 'bg-red-950/50 border-red-500/50 text-red-300'
              }`}
            >
              {result.beatMainRival
                ? `BEAT ${result.mainRivalName.toUpperCase()} BY ${Math.abs(result.deltaToMainRivalSec).toFixed(2)}s!`
                : `TRAILING ${result.mainRivalName.toUpperCase()} BY +${Math.abs(result.deltaToMainRivalSec).toFixed(2)}s`}
            </div>
          )}

          {/* Omega Lap-by-Lap 50 Splits */}
          {result.splits.length > 0 && (
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-300/80 mb-1">
                Touchpad Splits ({result.splits.length === 2 ? '2 × 50' : '4 × 50'})
              </div>
              <div className={`grid ${splitGridClass} gap-1.5`}>
                {result.splits.map((sp) => (
                  <div
                    key={sp.lengthIndex}
                    className="rounded-lg border border-amber-400/25 bg-[#0D131D] px-2 py-1.5 text-center"
                  >
                    <div className="text-[9px] font-black uppercase text-white/65">
                      {sp.distanceLabel} • {STROKE_PROFILES[sp.stroke].shortLabel}
                    </div>
                    <div className="omega-digits text-xs font-black text-amber-300 mt-0.5">
                      {formatSwimTime(sp.officialTimeSec)}
                    </div>
                    <div className="omega-digits text-[9px] font-bold text-white/75">
                      ({sp.splitSec.toFixed(2)})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compact Execution Metrics */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="rounded-lg p-2 border border-white/10 bg-[#0D131D]">
              <div className="omega-digits text-base font-black text-amber-300">
                {result.tracker.perfectStrokes}
              </div>
              <div className="text-[8px] font-bold uppercase text-white/55">Taps</div>
            </div>
            <div className="rounded-lg p-2 border border-white/10 bg-[#0D131D]">
              <div className="omega-digits text-base font-black text-sky-300">
                {result.tracker.turnsGold}/{totalTurns}
              </div>
              <div className="text-[8px] font-bold uppercase text-white/55">Gold Turns</div>
            </div>
            <div className="rounded-lg p-2 border border-white/10 bg-[#0D131D]">
              <div className="omega-digits text-base font-black text-orange-300">
                {result.tracker.slips}
              </div>
              <div className="text-[8px] font-bold uppercase text-white/55">Stumbles</div>
            </div>
            <div className="rounded-lg p-2 border border-white/10 bg-[#0D131D]">
              <div className="omega-digits text-base font-black text-white">
                x{result.tracker.maxCombo}
              </div>
              <div className="text-[8px] font-bold uppercase text-white/55">Max Flow</div>
            </div>
          </div>

          {/* Standings */}
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-white/55 mb-1">
              Official Standings
            </div>
            <div className="rounded-xl border border-amber-400/25 overflow-hidden bg-[#0B1018]">
              {result.standings.map((row, idx) => (
                <div
                  key={`${row.laneNumber}-${row.name}`}
                  className={`flex items-center justify-between px-3 py-1.5 text-xs border-b last:border-b-0 border-white/10 ${
                    row.isPlayer
                      ? 'bg-amber-400/20 font-black text-amber-200'
                      : row.isMainRival
                        ? 'bg-red-950/35 font-bold text-red-200'
                        : 'text-white/85'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="omega-digits w-4 opacity-70">{idx + 1}.</span>
                    <span className="truncate">{row.name}</span>
                    <span className="text-[10px] opacity-65 shrink-0">({row.team})</span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="omega-digits text-[10px] opacity-70">
                      {row.gapSec === 0 ? 'LEADER' : `+${row.gapSec.toFixed(2)}`}
                    </span>
                    <span className="omega-digits w-14 text-right text-amber-300">
                      {formatSwimTime(row.officialTimeSec)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="touch-btn flex-1 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98] transition-transform"
            >
              {primaryButtonLabel}
            </button>
            {secondaryButtonLabel && onSecondaryAction && (
              <button
                type="button"
                onClick={onSecondaryAction}
                className="touch-btn px-4 py-2.5 rounded-xl border border-amber-400/60 bg-[#0D131D] text-amber-300 text-xs font-black uppercase tracking-wider cursor-pointer active:scale-[0.98] transition-transform"
              >
                {secondaryButtonLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
