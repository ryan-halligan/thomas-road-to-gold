import { useEffect, useRef, useState } from 'react';
import { buildMeetHeadline } from '../data/headlines';
import { STROKE_PROFILES, formatSwimTime, type RaceResult } from '../engine/raceEngine';
import type { StageTheme } from '../theme/stageTheme';
import { ConfettiBurst } from './ConfettiBurst';

interface RaceResultsModalProps {
  title: string;
  eventLabel: string;
  result: RaceResult;
  theme: StageTheme;
  bannerMessage?: string;
  /** Pack 2: Optional PR drop (positive = faster seconds!) & newly unlocked cut label */
  prDropSec?: number | null;
  newCutLabel?: string | null;
  /** W06: Highlight 2nd-place Olympic Trials cutoff + exact qualifying margin */
  isTrialsMeet?: boolean;
  /** V6: Triggers podium confetti on Olympic Finals rank 1–3 */
  isOlympicFinal?: boolean;
  /** V8 Director's Cut: Tailors post-meet headlines for Team Taiwan */
  isTaiwanBranch?: boolean;
  /** V9: Authoritative Trials qualification boolean (handles Taiwan standard vs USA top-2) */
  qualified?: boolean;
  /** V9: Official Team Taiwan Olympic time standard in seconds when on Taiwan Trials */
  taiwanStandardSec?: number | null;
  trialsTeamLabel?: string;
  /** V16: Optional custom swimmer display name for post-meet headlines */
  swimmerName?: string;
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
  isTrialsMeet = false,
  isOlympicFinal = false,
  isTaiwanBranch = false,
  qualified,
  taiwanStandardSec = null,
  trialsTeamLabel = 'TEAM USA',
  swimmerName,
  primaryButtonLabel,
  onPrimaryAction,
  secondaryButtonLabel,
  onSecondaryAction,
}: RaceResultsModalProps) {
  const [continueUnlocked, setContinueUnlocked] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Prevent accidental dismissal from a final sprint thumb tap or held key (B08)
  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
    const timer = setTimeout(() => setContinueUnlocked(true), 250);
    return () => clearTimeout(timer);
  }, []);

  const handlePrimaryClick = () => {
    if (!continueUnlocked) return;
    onPrimaryAction();
  };

  const splitGridClass =
    result.splits.length <= 1
      ? 'grid-cols-1'
      : result.splits.length <= 2
        ? 'grid-cols-2'
        : 'grid-cols-2 sm:grid-cols-4';
  const totalTurns =
    result.tracker.turnsGold + result.tracker.turnsGood + result.tracker.turnsMiss;

  // Detect authentic Negative Split in integer hundredths — strictly faster back half (B28)
  const hasNegativeSplit = (() => {
    if (result.splits.length < 2) return false;
    const mid = Math.floor(result.splits.length / 2);
    const frontH = Math.round(
      result.splits.slice(0, mid).reduce((a, s) => a + s.splitSec, 0) * 100
    );
    const backH = Math.round(
      result.splits.slice(mid).reduce((a, s) => a + s.splitSec, 0) * 100
    );
    return backH > 0 && backH < frontH;
  })();

  // W06 + V9: Compute exact Olympic Trials margin (Taiwan time standard vs USA Top-2)
  const trialsMargin = (() => {
    if (!isTrialsMeet) return null;
    const playerH = Math.round(result.officialTimeSec * 100);
    if (isTaiwanBranch && taiwanStandardSec) {
      const stdH = Math.round(taiwanStandardSec * 100);
      const isQual = qualified ?? playerH <= stdH;
      if (isQual) {
        const aheadSec = Math.max(0, (stdH - playerH) / 100);
        return { qualified: true, flag: '🇹🇼', text: `QUALIFIED BY ${aheadSec.toFixed(2)}s!` };
      }
      const offSec = Math.max(0.01, (playerH - stdH) / 100);
      return { qualified: false, flag: '⏱', text: `${offSec.toFixed(2)}s OFF TEAM TAIWAN STANDARD` };
    }
    if (result.standings.length < 2) return null;
    const second = result.standings[1];
    const third = result.standings[2];
    const isQual = qualified ?? result.rank <= 2;
    if (isQual) {
      const refH = third ? Math.round(third.officialTimeSec * 100) : playerH;
      const aheadSec = Math.max(0, (refH - playerH) / 100);
      return { qualified: true, flag: '🇺🇸', text: `QUALIFIED BY ${aheadSec.toFixed(2)}s!` };
    }
    const cutoffH = Math.round(second.officialTimeSec * 100);
    const offSec = Math.max(0.01, (playerH - cutoffH) / 100);
    return { qualified: false, flag: '⏱', text: `${offSec.toFixed(2)}s OFF ${trialsTeamLabel}` };
  })();

  const shouldCelebrateConfetti = Boolean(
    (prDropSec && prDropSec > 0.01) ||
      newCutLabel ||
      (isOlympicFinal && result.rank <= 3) ||
      (isTrialsMeet && (qualified ?? result.rank <= 2))
  );

  const breakingHeadline = buildMeetHeadline({
    meetTitle: title,
    eventLabel,
    result,
    isOlympicFinal,
    isTrialsMeet,
    isTaiwanBranch,
    qualified,
    newCutLabel,
    prDropSec,
    swimmerName,
  });

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] flex items-center justify-center bg-black/82 backdrop-blur-sm px-2.5 sm:px-5 safe-top safe-bottom">
      {shouldCelebrateConfetti && (
        <ConfettiBurst
          burstKey={`res-${title}-${result.officialTimeSec}`}
          colors={['#FFD700', '#FACC15', theme.accent, '#4ADE80', '#38BDF8', '#FFFFFF']}
          count={isOlympicFinal && result.rank === 1 ? 56 : 36}
        />
      )}
      {/* Authentic Black & Gold Omega Aquatic Touchpad Scoreboard with fixed footer (B29) */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-lg max-h-[92dvh] flex flex-col rounded-2xl border-2 border-amber-400/80 bg-[#05070A] shadow-[0_0_48px_rgba(250,204,21,0.22)] overflow-hidden outline-none"
      >
        {/* Top Omega Bar */}
        <div
          className="shrink-0 px-4 py-3 flex items-center justify-between gap-3 border-b-2 border-amber-400/60"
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

        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
          {/* V8 Director's Cut Idea 3: Dynamic SwimSwam-style BREAKING Meet Headline */}
          <div className="rounded-lg border border-amber-400/35 bg-gradient-to-r from-amber-500/15 via-black/45 to-amber-500/15 px-2.5 py-1.5 flex items-center gap-2">
            <span className="shrink-0 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[8px] font-black uppercase tracking-widest">
              Wire
            </span>
            <span className="text-[10px] sm:text-[11px] font-extrabold italic text-amber-100 leading-tight truncate">
              {breakingHeadline}
            </span>
          </div>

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

          {trialsMargin && (
            <div
              className={`rounded-xl px-3 py-2 border-2 text-center font-black text-xs sm:text-sm uppercase tracking-wider omega-digits ${
                trialsMargin.qualified
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                  : 'bg-rose-950/70 border-rose-400 text-rose-200'
              }`}
            >
              {trialsMargin.flag} {trialsMargin.text}
            </div>
          )}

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

          {/* Read the race at a glance, without repeating the touchpad times. */}
          {result.splits.length >= 2 && (() => {
            const laps = result.splits;
            const mid = Math.floor(laps.length / 2);
            const first = Math.round(laps[mid - 1].officialTimeSec * 100);
            const second = Math.round(result.officialTimeSec * 100) - first;
            const delta = second - first;
            return (
              <div className="rounded-xl bg-[#0A0F18] px-3 py-2 border border-white/15">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider">
                  <span className="text-white/70">Back half</span>
                  <span className={delta < 0 ? 'text-emerald-300' : 'text-amber-200'}>
                    {delta === 0 ? 'Even split' : (Math.abs(delta) / 100).toFixed(2) + 's ' + (delta < 0 ? 'faster' : 'slower')}
                  </span>
                </div>
                <div className="flex gap-1 mt-1.5 omega-digits text-xs text-center font-black">
                  {[first, second].map((time, i) => (
                    <div key={i} style={{ flex: time }}
                      className="rounded bg-sky-400/15 py-1.5 border-t-2 border-sky-300 last:border-amber-300 last:bg-amber-300/10">
                      {i === 0 ? '1st' : '2nd'} {formatSwimTime(time / 100)}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Omega Lap-by-Lap 50 Touchpad Splits */}
          {result.splits.length > 0 && (
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-300/80 mb-1">
                Touchpad Splits ({result.splits.length === 1 ? '1 × 50' : result.splits.length === 2 ? '2 × 50' : '4 × 50'})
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
                    <div className="omega-digits text-[11px] font-bold text-white/80">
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
                  className={`flex items-center justify-between px-3 py-1.5 text-xs border-b last:border-b-0 ${
                    isTrialsMeet && !isTaiwanBranch && idx === 1
                      ? 'border-b-2 border-amber-400'
                      : 'border-white/10'
                  } ${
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
                    {isTrialsMeet && !isTaiwanBranch && idx === 1 && (
                      <span className="shrink-0 px-1.5 py-0.2 rounded bg-amber-400/25 text-amber-300 text-[8px] font-black uppercase">
                        Cut Line
                      </span>
                    )}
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

        </div>

        {/* Sticky/Fixed Footer Actions so Continue is always visible on 375x667 / 390x844 (B29) */}
        <div className="shrink-0 p-3 sm:p-4 border-t border-amber-400/25 bg-[#05070A] flex gap-2">
          <button
            type="button"
            onClick={handlePrimaryClick}
            disabled={!continueUnlocked}
            className={`touch-btn flex-1 py-3 rounded-xl bg-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider transition-all ${
              continueUnlocked
                ? 'hover:bg-amber-300 cursor-pointer active:scale-[0.98]'
                : 'opacity-70 cursor-wait'
            }`}
          >
            {primaryButtonLabel}
          </button>
          {secondaryButtonLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="touch-btn px-4 py-3 rounded-xl border border-amber-400/60 bg-[#0D131D] text-amber-300 text-xs font-black uppercase tracking-wider cursor-pointer active:scale-[0.98] transition-transform"
            >
              {secondaryButtonLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
