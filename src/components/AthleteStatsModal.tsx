import { getCurrentFamilyRank } from '../data/familyLegacy';
import { computePowerPoints, type CareerState } from '../engine/sim';
import { getLegacyPerkDef, getPerkLevel } from '../storage/saveManager';
import type { StageTheme } from '../theme/stageTheme';
import { PortraitAvatar } from './PortraitAvatar';

interface AthleteStatsModalProps {
  career: CareerState;
  theme: StageTheme;
  onClose: () => void;
}

export function AthleteStatsModal({
  career,
  theme,
  onClose,
}: AthleteStatsModalProps) {
  const powerPts = computePowerPoints(career);
  const familyRank = getCurrentFamilyRank(
    powerPts,
    career.outcome === 'olympic-gold'
  );

  const coreStats = [
    { label: 'Speed', short: 'SPD', value: Math.round(career.speed), color: '#FBBF24' },
    { label: 'Endurance', short: 'END', value: Math.round(career.endurance), color: '#38BDF8' },
    { label: 'Underwaters', short: 'UW', value: Math.round(career.underwaters), color: '#C084FC' },
    { label: 'Composure', short: 'COMP', value: Math.round(career.composure), color: '#4ADE80' },
  ];

  const strokeStats = [
    { label: 'Back', value: Math.round(career.strokeRatings.backstroke) },
    { label: 'Free', value: Math.round(career.strokeRatings.freestyle) },
    { label: 'Fly', value: Math.round(career.strokeRatings.butterfly) },
    { label: 'Breast', value: Math.round(career.strokeRatings.breaststroke) },
  ];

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
        {/* Header */}
        <div
          className="px-4 py-3 border-b flex items-center gap-3 shrink-0"
          style={{
            background: `linear-gradient(90deg, ${theme.primaryDark}, ${theme.primary})`,
            borderColor: `${theme.accent}55`,
          }}
        >
          <PortraitAvatar
            portraitKey={theme.portraitKey}
            alt="Thomas Halligan"
            borderColor={theme.accent}
            className="w-12 h-12"
          />
          <div className="min-w-0 flex-1">
            <div
              className="text-[10px] font-black uppercase tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              Athlete Profile • Age {career.age}
            </div>
            <h3 className="text-lg font-black text-white leading-tight truncate">
              Thomas Halligan
            </h3>
            <div className="text-[11px] font-bold text-white/80 omega-digits">
              {powerPts} PTS • GPA {career.gpa.toFixed(2)} • Fam #{familyRank}
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          {/* Core Attributes with crisp horizontal bars */}
          <div className="space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-white/60">
              Core Attributes
            </div>
            {coreStats.map((st) => (
              <div key={st.short} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-white/90">{st.label}</span>
                  <span className="omega-digits font-black text-white">
                    {st.value}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-black/45 overflow-hidden border border-white/10">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, st.value)}%`,
                      backgroundColor: st.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Stroke Ratings */}
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-white/60 mb-2">
              Stroke Ratings
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {strokeStats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-white/12 p-2"
                  style={{ backgroundColor: theme.surface }}
                >
                  <div
                    className="omega-digits text-base font-black"
                    style={{ color: theme.accent }}
                  >
                    {s.value}
                  </div>
                  <div className="text-[9px] font-black uppercase text-white/70">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Legacy Perks */}
          {career.activePerks.length > 0 && (
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-white/60 mb-1.5">
                Active Legacy Perks
              </div>
              <div className="flex flex-wrap gap-1.5">
                {career.activePerks.map((p) => {
                  const def = getLegacyPerkDef(p);
                  const lvl = getPerkLevel(career.activePerkLevels, career.activePerks, p);
                  const label = def
                    ? `${def.name} · Lv ${lvl}/${def.maxLevel}`
                    : p.replace(/-/g, ' ');
                  return (
                    <span
                      key={p}
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border"
                      style={{
                        borderColor: `${theme.accent}55`,
                        backgroundColor: `${theme.accent}1A`,
                        color: theme.accent,
                      }}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Season Log */}
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-white/60 mb-1.5">
              Recent Season Log
            </div>
            <div
              className="rounded-xl border border-white/10 p-3 space-y-1.5"
              style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}
            >
              {career.log.map((entry) => (
                <div
                  key={entry.id}
                  className={`text-xs leading-snug ${
                    entry.tone === 'warn'
                      ? 'text-rose-300 font-bold'
                      : entry.tone === 'accent'
                        ? 'font-bold'
                        : 'text-white/80'
                  }`}
                  style={entry.tone === 'accent' ? { color: theme.accent } : undefined}
                >
                  • {entry.text}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="touch-btn w-full py-2.5 rounded-xl font-black text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98]"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            Back to Hub
          </button>
        </div>
      </div>
    </div>
  );
}
