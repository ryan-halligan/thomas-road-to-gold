import { useEffect, useRef } from 'react';
import {
  HALLIGAN_FAMILY_LADDER,
  getCurrentFamilyRank,
  isFamilyMemberPassed,
} from '../data/familyLegacy';
import type { StageTheme } from '../theme/stageTheme';

interface FamilyLegacyModalProps {
  powerPts: number;
  wonOlympicGold: boolean;
  theme: StageTheme;
  onClose: () => void;
}

export function FamilyLegacyModal({
  powerPts,
  wonOlympicGold,
  theme,
  onClose,
}: FamilyLegacyModalProps) {
  const thomasRank = getCurrentFamilyRank(powerPts, wonOlympicGold);
  const nextTargetRef = useRef<HTMLDivElement>(null);

  // Next relative Thomas is actively chasing (highest rank number still unpassed)
  const nextTarget = [...HALLIGAN_FAMILY_LADDER]
    .filter((m) => !isFamilyMemberPassed(m, powerPts, wonOlympicGold))
    .sort((a, b) => b.rank - a.rank)[0] ?? null;

  // Auto-scroll to next relative Thomas is chasing on open (W16)
  useEffect(() => {
    const t = setTimeout(() => {
      nextTargetRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 120);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm px-3 sm:px-5 safe-top safe-bottom [&>div]:max-h-full">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Family Legacy Leaderboard"
        className="w-full max-w-lg max-h-[90dvh] flex flex-col rounded-2xl border-2 shadow-2xl overflow-hidden"
        style={{ backgroundColor: theme.bgDark, borderColor: theme.accent }}
      >
        <div
          className="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0"
          style={{
            background: `linear-gradient(90deg, ${theme.primaryDark}, ${theme.primary})`,
            borderColor: `${theme.accent}55`,
          }}
        >
          <div>
            <div
              className="text-[10px] font-black uppercase tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              Halligan Swimming Dynasty
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white leading-tight">
              Family Legacy Leaderboard
            </h3>
          </div>
          <div className="text-right shrink-0">
            <div
              className="omega-digits text-lg font-black leading-none"
              style={{ color: theme.accent }}
            >
              {powerPts} PTS
            </div>
            <div className="text-[10px] font-bold text-white/80 mt-0.5">
              Rank #{thomasRank} of 10
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-2">
          {/* Live Next-Target Chase Banner (W16) */}
          {nextTarget && (
            <div
              className="rounded-xl border px-3 py-2 text-center text-xs font-black omega-digits"
              style={{
                backgroundColor: `${theme.accent}18`,
                borderColor: `${theme.accent}66`,
                color: theme.accent,
              }}
            >
              {nextTarget.requiresOlympicGold
                ? `🥇 Win Brisbane 2032 Gold to take #1!`
                : `🎯 ${Math.max(1, nextTarget.powerThreshold - powerPts)} pts to pass ${nextTarget.name}!`}
            </div>
          )}

          {HALLIGAN_FAMILY_LADDER.map((member) => {
            const passed = isFamilyMemberPassed(member, powerPts, wonOlympicGold);
            const isGoldSlot = Boolean(member.requiresOlympicGold);
            const isNext = nextTarget?.id === member.id;
            return (
              <div
                key={member.id}
                ref={isNext ? nextTargetRef : undefined}
                className={`rounded-xl border p-2.5 sm:p-3 flex items-center gap-3 ${
                  isGoldSlot && passed
                    ? 'border-amber-300 bg-amber-500/20'
                    : isNext
                      ? 'border-amber-300/80 bg-amber-500/10 ring-1 ring-amber-300/50'
                      : passed
                        ? 'border-emerald-400/50 bg-emerald-950/35'
                        : 'border-white/12 bg-white/[0.04]'
                }`}
              >
                <div
                  className="omega-digits w-9 h-9 rounded-lg flex items-center justify-center font-black text-sm shrink-0"
                  style={
                    isGoldSlot
                      ? { backgroundColor: '#FFD700', color: '#051610' }
                      : passed
                        ? { backgroundColor: theme.accent, color: theme.accentText }
                        : { backgroundColor: 'rgba(255,255,255,0.1)', color: '#FFFFFF' }
                  }
                >
                  #{member.rank}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-black text-sm text-white truncate">
                      {member.name}
                    </span>
                    {passed && (
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-300">
                        {isGoldSlot ? 'UNLOCKED!' : 'PASSED ✓'}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-white/75 leading-snug">
                    {member.schoolOrNote}
                  </div>
                  {member.highlight && (
                    <div className="text-[10px] text-white/55 mt-0.5">
                      {member.highlight}
                    </div>
                  )}
                </div>

                <div className="text-right shrink-0 omega-digits">
                  {isGoldSlot ? (
                    <span className="text-base">{passed ? '🥇' : '🔒'}</span>
                  ) : (
                    <>
                      <div className="text-xs font-black text-white/90">
                        {member.powerThreshold}
                      </div>
                      <div className="text-[9px] text-white/50">PTS</div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-3 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="touch-btn w-full py-2.5 rounded-xl font-black text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98]"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            Back to Career
          </button>
        </div>
      </div>
    </div>
  );
}
