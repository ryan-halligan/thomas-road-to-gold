import { GEAR_ITEMS, type GearId } from '../data/gear';
import { swimAudio } from '../engine/audio';
import type { StageTheme } from '../theme/stageTheme';

interface GearLockerModalProps {
  unlockedGear: GearId[];
  equippedSuitId: GearId;
  theme: StageTheme;
  isCareerComplete?: boolean;
  onEquipSuit: (suitId: GearId) => void;
  onClose: () => void;
}

export function GearLockerModal({
  unlockedGear,
  equippedSuitId,
  theme,
  isCareerComplete = false,
  onEquipSuit,
  onClose,
}: GearLockerModalProps) {
  // Pin the currently equipped suit right at the top (W17)
  const orderedGear = [...GEAR_ITEMS].sort((a, b) => {
    const aEq = a.slot === 'suit' && a.id === equippedSuitId ? 0 : 1;
    const bEq = b.slot === 'suit' && b.id === equippedSuitId ? 0 : 1;
    return aEq - bEq;
  });
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm px-3 sm:px-5 safe-top safe-bottom"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl border-2 shadow-2xl overflow-hidden"
        style={{ backgroundColor: theme.bgDark, borderColor: theme.accent }}
        onClick={(e) => e.stopPropagation()}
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
              Equipment &amp; Tech Suits
            </div>
            <h3 className="text-lg font-black text-white leading-tight">
              Gear Locker
            </h3>
          </div>
          <span
            className="omega-digits text-xs font-black px-2.5 py-1 rounded-full bg-black/35"
            style={{ color: theme.accent }}
          >
            {unlockedGear.length}/{GEAR_ITEMS.length}
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-2">
          {orderedGear.map((item) => {
            const unlocked = unlockedGear.includes(item.id);
            const isSuit = item.slot === 'suit';
            const equipped = isSuit ? equippedSuitId === item.id : unlocked;

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3 flex items-center gap-3 ${
                  unlocked
                    ? equipped
                      ? 'border-amber-300 bg-amber-500/15'
                      : 'border-white/20 bg-white/[0.05]'
                    : 'border-white/10 bg-black/30 opacity-60'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-black/40 border border-white/15 flex items-center justify-center text-2xl shrink-0">
                  {item.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="font-black text-sm text-white">
                      {item.name}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold" style={{ color: unlocked ? theme.accent : 'rgba(255,255,255,0.55)' }}>
                    {item.bonusLabel}
                  </div>
                  <div className="text-[10px] text-white/60 mt-0.5">
                    {unlocked ? (isSuit ? (equipped ? 'Currently Equipped' : 'Unlocked') : 'Always On') : `Unlock: ${item.unlockCondition}`}
                  </div>
                </div>

                {unlocked && isSuit && (
                  <button
                    type="button"
                    onClick={() => {
                      swimAudio.unlock();
                      swimAudio.playClick();
                      onEquipSuit(item.id);
                    }}
                    className="touch-btn shrink-0 px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer"
                    style={
                      equipped
                        ? { backgroundColor: theme.accent, color: theme.accentText }
                        : { backgroundColor: 'rgba(255,255,255,0.14)', color: '#FFFFFF' }
                    }
                  >
                    {equipped ? 'Equipped' : 'Equip'}
                  </button>
                )}

                {unlocked && !isSuit && (
                  <span className="shrink-0 px-2 py-1 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-400/50 text-[9px] font-black uppercase">
                    Always On
                  </span>
                )}

                {!unlocked && <span className="text-sm opacity-60 shrink-0">🔒</span>}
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
            {isCareerComplete ? 'Done' : 'Back to Hub'}
          </button>
        </div>
      </div>
    </div>
  );
}
