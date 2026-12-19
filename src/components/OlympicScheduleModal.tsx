import { useState } from 'react';
import {
  BALANCE,
  PLAYABLE_EVENTS,
  PLAYABLE_EVENT_ORDER,
  type PlayableEventId,
} from '../engine/balance';
import { swimAudio } from '../engine/audio';
import { formatSwimTime } from '../engine/raceEngine';
import { computeProjectedCourseTime, type CareerState } from '../engine/sim';
import type { StageTheme } from '../theme/stageTheme';

interface OlympicScheduleModalProps {
  career: CareerState;
  theme: StageTheme;
  onConfirm: (events: PlayableEventId[]) => void;
}

export function OlympicScheduleModal({
  career,
  theme,
  onConfirm,
}: OlympicScheduleModalProps) {
  const [selected, setSelected] = useState<PlayableEventId[]>([career.primaryEvent]);

  const toggleEvent = (evId: PlayableEventId) => {
    swimAudio.unlock();
    swimAudio.playClick();
    setSelected((prev) => {
      if (prev.includes(evId)) {
        return prev.length > 1 ? prev.filter((id) => id !== evId) : prev;
      }
      if (prev.length >= 3) return prev;
      return [...prev, evId];
    });
  };

  const count = Math.min(3, Math.max(1, selected.length)) as 1 | 2 | 3;
  const energies = BALANCE.olympics.scheduleEnergyByCount[count];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 safe-top safe-bottom stadium-stripes"
      style={{
        background: `radial-gradient(circle at 50% 20%, ${theme.primary}, ${theme.primaryDark} 55%, ${theme.bgDark} 94%)`,
      }}
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-3xl border-2 p-4 sm:p-5 shadow-2xl space-y-4"
        style={{ backgroundColor: theme.bgDark, borderColor: theme.accent }}
      >
        <div className="text-center space-y-1">
          <div
            className="text-[11px] font-black uppercase tracking-[0.24em]"
            style={{ color: theme.accent }}
          >
            Olympic Games • Event Entry
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Pick 1, 2, or 3 Olympic Events
          </h2>
          <p className="text-xs text-white/80">
            Entering more events means more medal chances—but real fatigue carries over!
          </p>
        </div>

        {/* Energy Carry-Over Preview */}
        <div
          className="rounded-2xl border p-3 text-center space-y-1.5"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <div className="text-[10px] font-black uppercase tracking-wider text-white/65">
            Starting Energy Carry-Over ({count} Event{count === 1 ? '' : 's'})
          </div>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {energies.map((en, i) => (
              <span
                key={i}
                className={`omega-digits px-2.5 py-1 rounded-full text-xs font-black border ${
                  en >= 90
                    ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200'
                    : en >= 70
                      ? 'bg-amber-400/25 border-amber-300/50 text-amber-200'
                      : 'bg-rose-500/25 border-rose-400/50 text-rose-200'
                }`}
              >
                {PLAYABLE_EVENTS[selected[i] ?? selected[0]].shortLabel}: {en}%
              </span>
            ))}
          </div>
          <div className="text-[10px] font-semibold text-white/65">
            {count === 1
              ? 'Peak freshness — best odds for Olympic Gold!'
              : count === 2
                ? 'Balanced double — shot at 2 medals!'
                : 'Brutal Phelps-style gauntlet — fatigue bites hard on Event 3!'}
          </div>
        </div>

        {/* Event Buttons */}
        <div className="space-y-2">
          {PLAYABLE_EVENT_ORDER.map((evId) => {
            const ev = PLAYABLE_EVENTS[evId];
            const idx = selected.indexOf(evId);
            const isPicked = idx !== -1;
            const projLcm = computeProjectedCourseTime(career, evId, 'LCM');
            return (
              <button
                key={evId}
                type="button"
                onClick={() => toggleEvent(evId)}
                className={`touch-btn w-full rounded-2xl border-2 p-3 flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.98] ${
                  isPicked ? 'shadow-lg' : 'opacity-80 hover:opacity-100'
                }`}
                style={
                  isPicked
                    ? {
                        backgroundColor: `${theme.primary}66`,
                        borderColor: theme.accent,
                      }
                    : {
                        backgroundColor: theme.surface,
                        borderColor: 'rgba(255,255,255,0.14)',
                      }
                }
              >
                <div className="flex items-center gap-3 text-left">
                  <span
                    className="omega-digits w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0"
                    style={
                      isPicked
                        ? { backgroundColor: theme.accent, color: theme.accentText }
                        : { backgroundColor: 'rgba(255,255,255,0.1)', color: '#FFFFFF' }
                    }
                  >
                    {isPicked ? idx + 1 : '+'}
                  </span>
                  <div>
                    <div className="font-black text-sm text-white">{ev.label}</div>
                    <div className="text-[10px] font-semibold text-white/65 omega-digits">
                      Proj. {formatSwimTime(projLcm)} LCM
                    </div>
                  </div>
                </div>
                {isPicked && (
                  <span
                    className="omega-digits text-[10px] font-black uppercase px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    {energies[idx]}% ENG
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            swimAudio.unlock();
            swimAudio.playFanfare('cut');
            onConfirm(selected);
          }}
          className="touch-btn w-full py-3.5 rounded-2xl font-black text-base uppercase tracking-wider cursor-pointer active:scale-[0.98] transition-transform shadow-xl"
          style={{ backgroundColor: theme.accent, color: theme.accentText }}
        >
          Lock In Olympic Schedule ({count}) →
        </button>
      </div>
    </div>
  );
}
