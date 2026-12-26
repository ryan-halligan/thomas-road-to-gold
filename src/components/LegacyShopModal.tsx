import { useEffect, useRef, useState } from 'react';
import { HALLIGAN_ACHIEVEMENTS } from '../data/achievements';
import { PLAYABLE_EVENTS, type PlayableEventId } from '../engine/balance';
import { formatSwimTime } from '../engine/raceEngine';
import { swimAudio } from '../engine/audio';
import {
  LEGACY_PERKS,
  TOTAL_LEGACY_PERK_LEVELS,
  getPerkLevel,
  getPerkNextCost,
  getTotalPerkLevels,
  type LegacyPerkId,
  type MetaProgress,
} from '../storage/saveManager';
import type { StageTheme } from '../theme/stageTheme';

interface LegacyShopModalProps {
  meta: MetaProgress;
  theme: StageTheme;
  onUnlockPerk: (perkId: LegacyPerkId) => void;
  onClose: () => void;
}

export function LegacyShopModal({
  meta,
  theme,
  onUnlockPerk,
  onClose,
}: LegacyShopModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<'perks' | 'trophies'>('perks');
  const unlockedAchs = Array.isArray(meta.unlockedAchievements) ? meta.unlockedAchievements : [];
  const totalLevels = getTotalPerkLevels(meta);

  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const prEntries = (Object.keys(meta.allTimePRsScy) as PlayableEventId[]).filter(
    (k) => meta.allTimePRsScy[k] !== undefined
  );

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] flex items-center justify-center bg-black/80 backdrop-blur-sm px-3 sm:px-5 safe-top safe-bottom">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Halligan Legacy Shop"
        className="w-full max-w-lg max-h-[92dvh] flex flex-col rounded-2xl border-2 shadow-2xl overflow-hidden outline-none"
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
              Trophy Case &amp; Meta-Progression
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white leading-tight">
              Halligan Legacy Shop
            </h3>
          </div>
          <div className="text-right shrink-0">
            <div
              className="omega-digits text-xl font-black leading-none"
              style={{ color: theme.accent }}
            >
              {meta.legacyPoints} LP
            </div>
            <div className="text-[10px] font-bold text-white/80 mt-0.5">
              {totalLevels}/{TOTAL_LEGACY_PERK_LEVELS} Upgrades
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-3">
          {/* Lifetime Summary */}
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'Runs', val: meta.totalRuns },
              { label: 'Golds', val: meta.goldWins },
              { label: 'Medals', val: meta.medals },
              { label: 'Best Fam', val: `#${meta.highestFamilyRank}` },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-lg p-2 border border-white/10"
                style={{ backgroundColor: theme.surface }}
              >
                <div
                  className="omega-digits text-lg font-black"
                  style={{ color: theme.accent }}
                >
                  {s.val}
                </div>
                <div className="text-[9px] font-bold uppercase text-white/65">
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Perks | Trophies Tab Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/45 border border-white/15">
            <button
              type="button"
              onClick={() => setTab('perks')}
              className="touch-btn min-h-[40px] rounded-lg text-xs font-black uppercase tracking-wider cursor-pointer transition-colors"
              style={
                tab === 'perks'
                  ? { backgroundColor: theme.accent, color: theme.accentText }
                  : { color: 'rgba(255,255,255,0.75)' }
              }
            >
              ⚡ Perks ({totalLevels}/{TOTAL_LEGACY_PERK_LEVELS})
            </button>
            <button
              type="button"
              onClick={() => setTab('trophies')}
              className="touch-btn min-h-[40px] rounded-lg text-xs font-black uppercase tracking-wider cursor-pointer transition-colors"
              style={
                tab === 'trophies'
                  ? { backgroundColor: theme.accent, color: theme.accentText }
                  : { color: 'rgba(255,255,255,0.75)' }
              }
            >
              🏆 Trophies ({unlockedAchs.length}/{HALLIGAN_ACHIEVEMENTS.length})
            </button>
          </div>

          {tab === 'trophies' ? (
            <div className="space-y-2">
              {HALLIGAN_ACHIEVEMENTS.map((ach) => {
                const earned = unlockedAchs.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-2.5 sm:p-3 flex items-center gap-3 ${
                      earned
                        ? 'border-amber-300/70 bg-amber-500/15'
                        : 'border-white/12 bg-black/30 opacity-65'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/15 flex items-center justify-center text-xl shrink-0">
                      {earned ? ach.icon : '🔒'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-black text-sm text-white leading-tight">
                        {ach.title}
                      </div>
                      <p className="text-[11px] text-white/75 mt-0.5 leading-snug">
                        {ach.description}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                        earned
                          ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-300'
                          : 'bg-white/10 text-white/55'
                      }`}
                    >
                      {earned ? 'Earned' : 'Locked'}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              {/* Multi-Level Perks List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-white/65">
                    Permanent Career Upgrades
                  </span>
                  <span className="text-[10px] font-bold text-white/55">
                    Applies on Next Career
                  </span>
                </div>
                {LEGACY_PERKS.map((perk) => {
                  const level = getPerkLevel(meta.perkLevels, meta.unlockedPerks, perk.id);
                  const isMaxed = level >= perk.maxLevel;
                  const nextCost = getPerkNextCost(perk.id, level);
                  const canAfford = nextCost !== null && meta.legacyPoints >= nextCost;
                  const activeBonusText =
                    level > 0 ? perk.formatBonus(level) : `Lv 1: ${perk.formatBonus(1)}`;
                  const nextBonusText =
                    !isMaxed && level > 0 ? `Next: ${perk.formatBonus(level + 1)}` : null;

                  return (
                    <div
                      key={perk.id}
                      className={`rounded-xl border p-2.5 sm:p-3 flex items-center gap-3 ${
                        isMaxed
                          ? 'border-emerald-400/60 bg-emerald-950/35'
                          : level > 0
                            ? 'border-amber-300/40 bg-white/[0.06]'
                            : 'border-white/15 bg-white/[0.04]'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-black/35 border border-white/15 flex items-center justify-center text-xl shrink-0">
                        {perk.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="font-black text-sm text-white leading-tight">
                            {perk.name}
                          </span>
                          <span
                            className="omega-digits text-[9px] font-black uppercase px-1.5 py-0.5 rounded"
                            style={
                              isMaxed
                                ? { backgroundColor: 'rgba(16,185,129,0.28)', color: '#6EE7B7' }
                                : { backgroundColor: `${theme.accent}24`, color: theme.accent }
                            }
                          >
                            {isMaxed ? `MAX Lv ${perk.maxLevel}` : `Lv ${level}/${perk.maxLevel}`}
                          </span>
                        </div>

                        {/* Segmented level progress bar */}
                        <div className="flex items-center gap-1 mt-1.5">
                          {Array.from({ length: perk.maxLevel }).map((_, idx) => {
                            const filled = idx < level;
                            return (
                              <span
                                key={idx}
                                className="h-1.5 flex-1 rounded-full transition-colors"
                                style={{
                                  backgroundColor: filled
                                    ? isMaxed
                                      ? '#34D399'
                                      : theme.accent
                                    : 'rgba(255,255,255,0.14)',
                                }}
                              />
                            );
                          })}
                        </div>

                        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-1 text-[10px] font-black">
                          <span style={{ color: level > 0 ? '#6EE7B7' : theme.accent }}>
                            {activeBonusText}
                          </span>
                          {nextBonusText && (
                            <span className="text-white/60">• {nextBonusText}</span>
                          )}
                        </div>
                        <p className="text-[11px] text-white/65 mt-0.5 leading-snug">
                          {perk.description}
                        </p>
                      </div>

                      {isMaxed ? (
                        <span className="shrink-0 px-2.5 py-1.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-[10px] font-black uppercase text-emerald-300 text-center leading-tight">
                          Maxed ✓
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            swimAudio.unlock();
                            swimAudio.playFanfare(level + 1 === perk.maxLevel ? 'gold' : 'cut');
                            onUnlockPerk(perk.id);
                          }}
                          className={`touch-btn shrink-0 min-h-[44px] px-3 py-1.5 rounded-xl font-black text-xs uppercase cursor-pointer transition-transform active:scale-95 flex flex-col items-center justify-center leading-tight ${
                            canAfford ? '' : 'opacity-40 cursor-not-allowed'
                          }`}
                          style={
                            canAfford
                              ? { backgroundColor: theme.accent, color: theme.accentText }
                              : { backgroundColor: 'rgba(255,255,255,0.12)', color: '#FFFFFF' }
                          }
                        >
                          <span className="text-[9px] opacity-85">
                            {level === 0 ? 'Unlock' : `Lv ${level + 1}`}
                          </span>
                          <span className="omega-digits">{nextCost} LP</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* All-Time PRs */}
              {prEntries.length > 0 && (
                <div
                  className="rounded-xl border border-white/12 p-3"
                  style={{ backgroundColor: theme.surface }}
                >
                  <div className="text-[10px] font-black uppercase tracking-wider text-white/65 mb-1.5">
                    All-Time Raced Personal Bests (SCY)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {prEntries.map((evId) => (
                      <div
                        key={evId}
                        className="rounded-lg bg-black/35 px-2.5 py-1.5 flex items-center justify-between text-xs"
                      >
                        <span className="font-bold text-white/80">
                          {PLAYABLE_EVENTS[evId].shortLabel}
                        </span>
                        <span
                          className="omega-digits font-black"
                          style={{ color: theme.accent }}
                        >
                          {formatSwimTime(meta.allTimePRsScy[evId]!)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="p-3 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="touch-btn w-full py-2.5 rounded-xl font-black text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98]"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
