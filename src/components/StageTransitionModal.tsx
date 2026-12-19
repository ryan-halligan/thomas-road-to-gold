import { swimAudio } from '../engine/audio';
import type { StageTheme } from '../theme/stageTheme';
import { PortraitAvatar } from './PortraitAvatar';

export interface StageTransitionData {
  badge: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  theme: StageTheme;
  extraPill?: string;
}

interface StageTransitionModalProps {
  data: StageTransitionData;
  onContinue: () => void;
}

export function StageTransitionModal({
  data,
  onContinue,
}: StageTransitionModalProps) {
  const { theme } = data;
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center-safe overflow-y-auto [&>*]:shrink-0 px-5 safe-top safe-bottom stadium-stripes text-center"
      style={{
        background: `radial-gradient(circle at 50% 30%, ${theme.primary}, ${theme.primaryDark} 55%, ${theme.bgDark} 92%)`,
      }}
    >
      <div className="max-w-md w-full flex flex-col items-center gap-5">
        <div className="relative">
          <div
            className="absolute -inset-4 rounded-full blur-3xl opacity-55"
            style={{ backgroundColor: theme.accent }}
          />
          <PortraitAvatar
            portraitKey={theme.portraitKey}
            alt={data.headline}
            borderColor={theme.accent}
            className="relative w-32 h-32 sm:w-36 sm:h-36 shadow-[0_0_48px_rgba(0,0,0,0.65)]"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-center flex-wrap gap-2">
            <span
              className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.22em]"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              {data.badge}
            </span>
            {data.extraPill && (
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/40 border border-white/25 text-white">
                {data.extraPill}
              </span>
            )}
          </div>

          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-[1.05]">
            {data.headline}
          </h2>
          <p className="text-sm font-semibold text-white/85 pt-1">
            {data.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            swimAudio.unlock();
            swimAudio.playFanfare('cut');
            onContinue();
          }}
          className="touch-btn relative w-full py-4 rounded-2xl font-black text-base sm:text-lg uppercase tracking-wider cursor-pointer active:scale-[0.97] transition-transform shadow-2xl mt-2"
          style={{
            backgroundColor: theme.accent,
            color: theme.accentText,
            boxShadow: `0 0 32px ${theme.accent}66`,
          }}
        >
          <span
            className="absolute inset-0 rounded-2xl border-2 animate-pulse-ring pointer-events-none"
            style={{ borderColor: theme.accent }}
          />
          {data.ctaLabel}
        </button>
      </div>
    </div>
  );
}
