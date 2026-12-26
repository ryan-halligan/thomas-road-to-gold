import { useMemo, useState } from 'react';
import {
  METRO_ATLANTA_CLUBS,
  METRO_ATLANTA_SCHOOLS,
  SWIMMER_COLOR_PRESETS,
  type MetroAtlantaSchool,
} from '../data/metroAtlantaSchools';
import { swimAudio } from '../engine/audio';
import type { DraftedCareerStats } from './BuildSwimmerMode';

export interface CustomSwimmerProfile {
  isCustom: boolean;
  name: string;
  clubName: string;
  schoolId: string;
  schoolName: string;
  schoolShortName: string;
  schoolMascot: string;
  schoolPrimary: string;
  schoolPrimaryDark: string;
  schoolAccent: string;
  schoolAccentText: string;
  rivalName: string;
  capColor: string;
  suitColor: string;
  draftedStats?: DraftedCareerStats;
}

interface CustomCareerModalProps {
  initialDraftedStats?: DraftedCareerStats | null;
  onStartCareer: (profile: CustomSwimmerProfile | null) => void;
  onClose: () => void;
}

export function CustomCareerModal({
  initialDraftedStats,
  onStartCareer,
  onClose,
}: CustomCareerModalProps) {
  const [mode, setMode] = useState<'thomas' | 'custom'>(
    initialDraftedStats ? 'custom' : 'thomas'
  );
  const [name, setName] = useState('');
  const [schoolSearch, setSchoolSearch] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('dunwoody');
  const [clubName, setClubName] = useState<string>(METRO_ATLANTA_CLUBS[0]);
  const [rivalName, setRivalName] = useState('');
  const [colorPresetId, setColorPresetId] = useState<string>(SWIMMER_COLOR_PRESETS[0].id);

  const selectedSchool: MetroAtlantaSchool = useMemo(
    () =>
      METRO_ATLANTA_SCHOOLS.find((s) => s.id === selectedSchoolId) ?? METRO_ATLANTA_SCHOOLS[0],
    [selectedSchoolId]
  );

  const selectedColors = useMemo(
    () => SWIMMER_COLOR_PRESETS.find((c) => c.id === colorPresetId) ?? SWIMMER_COLOR_PRESETS[0],
    [colorPresetId]
  );

  const filteredSchools = useMemo(() => {
    const q = schoolSearch.trim().toLowerCase();
    if (!q) return METRO_ATLANTA_SCHOOLS;
    return METRO_ATLANTA_SCHOOLS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.mascot.toLowerCase().includes(q) ||
        s.area.toLowerCase().includes(q)
    );
  }, [schoolSearch]);

  const handleLaunchThomas = () => {
    swimAudio.unlock();
    swimAudio.playFanfare('cut');
    if (initialDraftedStats) {
      // Allow playing Thomas's story with the drafted Build a Swimmer stats!
      onStartCareer({
        isCustom: false,
        name: 'Thomas Halligan',
        clubName: 'Dynamo Swim Club',
        schoolId: 'dunwoody',
        schoolName: 'Dunwoody High School',
        schoolShortName: 'DUNWOODY',
        schoolMascot: 'Wildcats',
        schoolPrimary: '#1E3A8A',
        schoolPrimaryDark: '#172554',
        schoolAccent: '#FACC15',
        schoolAccentText: '#1E3A8A',
        rivalName: 'Parker Wheeler',
        capColor: '#FACC15',
        suitColor: '#1E3A8A',
        draftedStats: initialDraftedStats,
      });
    } else {
      onStartCareer(null);
    }
  };

  const handleLaunchCustom = () => {
    const trimmedName = name.trim() || 'Metro Atlanta Swimmer';
    const trimmedRival = rivalName.trim() || 'Parker Wheeler';
    swimAudio.unlock();
    swimAudio.playFanfare('gold');
    onStartCareer({
      isCustom: true,
      name: trimmedName,
      clubName,
      schoolId: selectedSchool.id,
      schoolName: selectedSchool.name,
      schoolShortName: selectedSchool.shortName,
      schoolMascot: selectedSchool.mascot,
      schoolPrimary: selectedSchool.primary,
      schoolPrimaryDark: selectedSchool.primaryDark,
      schoolAccent: selectedSchool.accent,
      schoolAccentText: selectedSchool.accentText,
      rivalName: trimmedRival,
      capColor: selectedColors.capColor,
      suitColor: selectedColors.suitColor,
      draftedStats: initialDraftedStats ?? undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg max-h-[90dvh] flex flex-col rounded-3xl border-2 border-amber-300/60 bg-gradient-to-b from-[#071C34] to-[#040E1C] text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-300">
              Road to Gold • Career Setup
            </div>
            <h2 className="text-lg font-black text-white leading-tight">
              Choose Your Swimmer
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="touch-btn w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white font-black text-sm cursor-pointer flex items-center justify-center"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Drafted Stats Banner (when launched from Build a Swimmer) */}
        {initialDraftedStats && (
          <div className="mx-4 sm:mx-5 mt-3 rounded-2xl border border-emerald-400/50 bg-emerald-950/40 px-3.5 py-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                  ✨ Raw Drafted Stats Loaded
                </div>
                <div className="text-xs font-bold text-white truncate">
                  {initialDraftedStats.archetype}
                </div>
              </div>
              <span className="omega-digits px-2.5 py-1 rounded-xl bg-emerald-400 text-slate-950 font-black text-sm shrink-0">
                {initialDraftedStats.overall} OVR
              </span>
            </div>
            <div className="omega-digits mt-1.5 grid grid-cols-5 gap-1 text-center text-[10px] font-bold text-white/80">
              <div className="rounded bg-black/35 py-0.5">SPD {initialDraftedStats.speed}</div>
              <div className="rounded bg-black/35 py-0.5">END {initialDraftedStats.endurance}</div>
              <div className="rounded bg-black/35 py-0.5">UW {initialDraftedStats.underwaters}</div>
              <div className="rounded bg-black/35 py-0.5">CMP {initialDraftedStats.composure}</div>
              <div className="rounded bg-black/35 py-0.5">STR {initialDraftedStats.stroke}</div>
            </div>
          </div>
        )}

        {/* Mode Toggle Tabs */}
        <div className="px-4 sm:px-5 pt-3 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-black/45 border border-white/15">
            <button
              type="button"
              onClick={() => {
                swimAudio.playClick();
                setMode('thomas');
              }}
              className={`touch-btn py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wide cursor-pointer transition-all ${
                mode === 'thomas'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              🐊 Thomas Story
            </button>
            <button
              type="button"
              onClick={() => {
                swimAudio.playClick();
                setMode('custom');
              }}
              className={`touch-btn py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wide cursor-pointer transition-all ${
                mode === 'custom'
                  ? 'bg-emerald-400 text-slate-950 shadow'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              🏊 Create Swimmer
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-3.5">
          {mode === 'thomas' ? (
            <div className="space-y-3">
              <div className="rounded-2xl border border-amber-300/35 bg-white/[0.04] p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🐊</span>
                  <div>
                    <h3 className="text-base font-black text-amber-300">
                      Thomas Halligan — Original Story
                    </h3>
                    <p className="text-xs text-white/75 font-semibold">
                      Branches → Dunwoody High → Dynamo → D1 Recruiting → Brisbane 2032
                    </p>
                  </div>
                </div>
                <p className="text-xs text-white/80 leading-relaxed">
                  Play the full signature career featuring Coach Michael Halligan, Parker Wheeler,
                  the Dynamo 400 Medley Relay redemption, D1 college offers, and the Halligan
                  family cheering section all the way to the Olympic final.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLaunchThomas}
                className="touch-btn w-full py-3.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-wider cursor-pointer shadow-[0_0_24px_rgba(250,204,21,0.4)] active:scale-[0.98]"
              >
                {initialDraftedStats
                  ? `Start Thomas Story with ${initialDraftedStats.overall} OVR →`
                  : 'Start Thomas Halligan Career →'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Swimmer Name */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-amber-300 mb-1">
                  Swimmer Name
                </label>
                <input
                  type="text"
                  maxLength={28}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name (e.g., Alex Carter)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/20 focus:border-amber-300 focus:outline-none text-sm font-bold text-white placeholder:text-white/40"
                />
              </div>

              {/* Metro Atlanta High School Picker */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                    Metro Atlanta High School ({METRO_ATLANTA_SCHOOLS.length} GHSA Teams)
                  </label>
                  <span
                    className="text-[10px] font-black px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: selectedSchool.primary,
                      color: selectedSchool.accent,
                      border: `1px solid ${selectedSchool.accent}88`,
                    }}
                  >
                    {selectedSchool.shortName} {selectedSchool.mascot}
                  </span>
                </div>
                <input
                  type="text"
                  value={schoolSearch}
                  onChange={(e) => setSchoolSearch(e.target.value)}
                  placeholder="Search school, mascot, or county (e.g., Walton, Marist, Cobb)..."
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 focus:border-amber-300 focus:outline-none text-xs font-semibold text-white placeholder:text-white/40 mb-1.5"
                />
                <div className="max-h-36 overflow-y-auto rounded-xl border border-white/15 bg-black/40 p-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {filteredSchools.map((school) => {
                    const active = school.id === selectedSchoolId;
                    return (
                      <button
                        key={school.id}
                        type="button"
                        onClick={() => {
                          swimAudio.playClick();
                          setSelectedSchoolId(school.id);
                        }}
                        className={`touch-btn px-2.5 py-1.5 rounded-lg text-left border transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                          active
                            ? 'bg-amber-400/20 border-amber-300 text-white'
                            : 'bg-white/[0.03] border-transparent hover:border-white/20 text-white/80'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-black truncate">{school.name}</div>
                          <div className="text-[9px] font-semibold text-white/55 truncate">
                            {school.mascot} • {school.area}
                          </div>
                        </div>
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/40"
                          style={{
                            background: `linear-gradient(135deg, ${school.primary} 50%, ${school.accent} 50%)`,
                          }}
                        />
                      </button>
                    );
                  })}
                  {filteredSchools.length === 0 && (
                    <div className="col-span-full py-3 text-center text-xs text-white/50 font-semibold">
                      No matching Metro Atlanta swim schools found.
                    </div>
                  )}
                </div>
              </div>

              {/* Club Team */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-amber-300 mb-1">
                    Club Team
                  </label>
                  <select
                    value={clubName}
                    onChange={(e) => setClubName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/20 focus:border-amber-300 focus:outline-none text-xs font-bold text-white"
                  >
                    {METRO_ATLANTA_CLUBS.map((club) => (
                      <option key={club} value={club} className="bg-slate-900 text-white">
                        {club}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Optional Custom Rival */}
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-amber-300 mb-1">
                    Rival Name (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={rivalName}
                    onChange={(e) => setRivalName(e.target.value)}
                    placeholder="Default: Parker Wheeler"
                    className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/20 focus:border-amber-300 focus:outline-none text-xs font-bold text-white placeholder:text-white/40"
                  />
                </div>
              </div>

              {/* Cap & Suit Colors */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-amber-300 mb-1.5">
                  Act 1 Cap & Suit Colors
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {SWIMMER_COLOR_PRESETS.map((preset) => {
                    const active = preset.id === colorPresetId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          swimAudio.playClick();
                          setColorPresetId(preset.id);
                        }}
                        className={`touch-btn px-2 py-1.5 rounded-xl border text-[10px] font-black cursor-pointer flex items-center gap-1.5 ${
                          active
                            ? 'bg-amber-400/20 border-amber-300 text-white'
                            : 'bg-black/35 border-white/15 text-white/75'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/50"
                          style={{
                            background: `linear-gradient(135deg, ${preset.capColor} 50%, ${preset.suitColor} 50%)`,
                          }}
                        />
                        <span className="truncate">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleLaunchCustom}
                className="touch-btn w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:from-emerald-300 hover:to-teal-200 text-slate-950 font-black text-sm uppercase tracking-wider cursor-pointer shadow-[0_0_24px_rgba(52,211,153,0.4)] active:scale-[0.98]"
              >
                {initialDraftedStats
                  ? `Launch Career with ${initialDraftedStats.overall} OVR Stats →`
                  : `Start ${selectedSchool.shortName} Career →`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
