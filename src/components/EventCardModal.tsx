import type { StoryEventCard } from '../data/events';
import { swimAudio } from '../engine/audio';
import type { StageTheme } from '../theme/stageTheme';

interface EventCardModalProps {
  event: StoryEventCard;
  theme: StageTheme;
  onChoose: (choiceIndex: number) => void;
}

const CHOICE_PALETTES = [
  { bg: 'linear-gradient(135deg, rgba(16,185,129,0.28), rgba(5,150,105,0.16))', border: 'rgba(52,211,153,0.65)' },
  { bg: 'linear-gradient(135deg, rgba(14,165,233,0.28), rgba(37,99,235,0.16))', border: 'rgba(56,189,248,0.65)' },
  { bg: 'linear-gradient(135deg, rgba(245,158,11,0.28), rgba(217,119,6,0.16))', border: 'rgba(251,191,36,0.65)' },
];

/**
 * Auto-generates honest effect chips directly from `choice.effect` so every
 * upside AND every downside (energy loss, GPA dip, peak dip) is always shown,
 * using consistent stat terminology ("COMPOSURE", never "Morale") — B12.
 */
function buildEffectChips(
  effect: StoryEventCard['choices'][number]['effect']
): { label: string; isNeg: boolean }[] {
  const chips: { label: string; isNeg: boolean }[] = [];
  const pushNum = (val: number | undefined, unit: string, invertNeg = false) => {
    if (!val || Math.abs(val) < 0.001) return;
    const isNeg = invertNeg ? val > 0 : val < 0;
    const mag = Number.isInteger(val) ? Math.abs(val) : Math.abs(val).toFixed(2);
    chips.push({ label: `${isNeg ? '-' : '+'}${mag} ${unit}`, isNeg });
  };

  pushNum(effect.speed, 'SPD');
  pushNum(effect.endurance, 'END');
  pushNum(effect.underwaters, 'UW');
  pushNum(effect.composure, 'COMPOSURE');
  pushNum(effect.gpa, 'GPA');
  // Invert fatigue -> player-friendly ENERGY
  pushNum(effect.fatigue, 'ENERGY', true);
  pushNum(effect.taperBonus, 'PEAK');
  pushNum(effect.fitnessBank, 'FITNESS');
  pushNum(effect.powerPtsBonus, 'RECRUIT');
  if (effect.stroke) {
    const label = effect.stroke.id.slice(0, 4).toUpperCase();
    pushNum(effect.stroke.delta, label);
  }
  if (effect.strokeAll) {
    pushNum(effect.strokeAll, 'ALL STROKES');
  }
  return chips;
}

export function EventCardModal({ event, theme, onChoose }: EventCardModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm px-3 sm:px-5 safe-top safe-bottom">
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border-2 shadow-2xl overflow-hidden"
        style={{
          backgroundColor: theme.bgDark,
          borderColor: theme.accent,
          boxShadow: `0 24px 60px rgba(0,0,0,0.75), 0 0 36px ${theme.primary}45`,
        }}
      >
        {/* Bold Locker-Room / Sports News Header */}
        <div
          className="px-4 py-3.5 border-b flex items-center gap-3.5"
          style={{
            background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})`,
            borderColor: `${theme.accent}77`,
          }}
        >
          <div className="w-13 h-13 rounded-2xl bg-black/35 border-2 border-white/25 flex items-center justify-center text-3xl shrink-0 shadow-lg">
            {event.icon}
          </div>
          <div className="min-w-0">
            <span
              className="inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-[0.18em] mb-1"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              {event.category}
            </span>
            <h3 className="text-lg font-black text-white leading-tight">
              {event.title}
            </h3>
          </div>
        </div>

        {/* Punchy Story Body + Full-Width Colorful Tap Buttons */}
        <div className="p-4 space-y-3.5">
          <p className="text-sm font-medium text-white/92 leading-relaxed">
            {event.body}
          </p>

          <div className="space-y-2.5 pt-0.5">
            {event.choices.map((ch, idx) => {
              const pal = CHOICE_PALETTES[idx % CHOICE_PALETTES.length];
              const chips = buildEffectChips(ch.effect);
              return (
                <button
                  key={ch.label}
                  type="button"
                  onClick={() => {
                    swimAudio.unlock();
                    swimAudio.playClick();
                    onChoose(idx);
                  }}
                  className="touch-btn w-full text-left rounded-2xl border-2 p-3.5 transition-all active:scale-[0.97] hover:brightness-110 cursor-pointer shadow-md"
                  style={{
                    background: pal.bg,
                    borderColor: pal.border,
                  }}
                >
                  <div className="font-black text-sm sm:text-[15px] text-white leading-snug">
                    {ch.label}
                  </div>
                  <div className="flex items-center flex-wrap gap-1.5 mt-1.5">
                    {chips.map((chip) => (
                      <span
                        key={chip.label}
                        className={`omega-digits px-2 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-wide ${
                          chip.isNeg
                            ? 'bg-rose-500/25 border-rose-400/50 text-rose-200'
                            : 'bg-black/35 border-white/25 text-white'
                        }`}
                      >
                        {chip.label}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
