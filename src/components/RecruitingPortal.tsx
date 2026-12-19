import { useMemo, useState } from 'react';
import {
  TOP_25_COLLEGES,
  isCollegeOffered,
  type CollegeDef,
} from '../data/colleges';
import { swimAudio } from '../engine/audio';
import { PortraitAvatar } from './PortraitAvatar';

interface RecruitingPortalProps {
  powerPts: number;
  gpa: number;
  onCommit: (collegeId: string, officialVisitsTaken: number) => void;
}

type FilterKey = 'all' | 'offered' | 'SEC' | 'ACC' | 'Big Ten' | 'MAC';

const COACH_PITCHES: Record<string, string> = {
  texas: 'Bob Bowman @ Texas: "We’ll make your 15m underwaters unstoppable."',
  cal: 'Cal Staff: "Olympic gold standard in Berkeley—built for backstroke speed."',
  florida: 'Florida Staff: "SEC championship speed and world-class endurance."',
  indiana: 'Ray Looze @ Indiana: "Championship tapers built for 200 Back legends."',
  stanford: 'Stanford Staff: "Chase Olympic Finals and a Stanford degree side by side."',
  asu: 'Arizona State: "Desert sun, raw power, relentless sprint racing."',
  'nc-state': 'NC State: "CSL swagger and the toughest underwater room in the ACC."',
  uva: 'UVA Staff: "Technical mastery and championship relay culture."',
  uga: 'Cousin Alex BeMiller @ UGA: "Swim right up the road with Luke Sandberg & the Bulldogs!"',
  michigan: 'Michigan Staff: "Big Ten legacy, electric dual meets, elite academics."',
  tennessee: 'Tennessee Staff: "Rocky Top energy and fast SEC relays."',
  auburn: 'Aunt Kathleen @ Auburn: "War Eagle! Attack that first 50 like an SEC sprinter."',
  alabama: 'Alabama Staff: "CSL powerhouse speed with zero fear on big stages."',
  'virginia-tech': 'Virginia Tech: "Blue-collar ACC grit and explosive turns."',
  louisville: 'Louisville Staff: "Built for clutch finals swims when lights shine brightest."',
  'ohio-state': 'Ohio State: "Big Ten powerhouse ready for your breakout season."',
  gt: 'Uncle Tim @ Georgia Tech: "Swim in the ’96 Olympic Pool—just like family!"',
  'notre-dame': 'Notre Dame: "Championship focus and national alumni pride."',
  duke: 'Aunt Amy @ Duke: "Elite academics and ACC speed—keep that GPA soaring!"',
  usc: 'USC Staff: "SoCal speed laboratory chasing NCAA banners."',
  'wake-forest': 'Aunt Moira @ Wake Forest: "Poise, balance, and Demon Deacon grit."',
  'boston-college': 'Luke Amerson @ BC: "Join the Dunwoody pipeline in Chestnut Hill!"',
  vanderbilt: 'Aunt Trisha @ Vanderbilt: "Nashville energy and scholar-athlete excellence."',
  'miami-ohio': 'Mom & Dad: "Love & Honor! RedHawks pride from the whole family!"',
  buffalo: 'Mom & Dad: "Horns Up! Underdog grit straight out of Buffalo!"',
};

const CONFETTI_COLORS = ['#FFD700', '#FFFFFF', '#38BDF8', '#4ADE80', '#FB7185', '#FACC15'];

export function RecruitingPortal({
  powerPts,
  gpa,
  onCommit,
}: RecruitingPortalProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [signingCollege, setSigningCollege] = useState<CollegeDef | null>(null);

  const offeredCount = useMemo(
    () =>
      TOP_25_COLLEGES.filter((c) => isCollegeOffered(c, powerPts, gpa)).length,
    [powerPts, gpa]
  );

  const visibleColleges = useMemo(() => {
    return TOP_25_COLLEGES.filter((c) => {
      if (filter === 'offered') return isCollegeOffered(c, powerPts, gpa);
      if (filter === 'all') return true;
      return c.conference === filter;
    });
  }, [filter, powerPts, gpa]);

  const selectedCollege: CollegeDef | null = useMemo(
    () => TOP_25_COLLEGES.find((c) => c.id === selectedId) ?? null,
    [selectedId]
  );

  const handleTakeVisit = (collegeId: string) => {
    swimAudio.unlock();
    swimAudio.playGoodTurn();
    setVisitedIds((prev) =>
      prev.includes(collegeId) || prev.length >= 3 ? prev : [...prev, collegeId]
    );
  };

  const handleSignNLI = (college: CollegeDef) => {
    swimAudio.unlock();
    swimAudio.playFanfare('gold');
    setSigningCollege(college);
    setTimeout(() => {
      onCommit(college.id, visitedIds.length);
    }, 1550);
  };

  // National Signing Day Confetti Reveal!
  if (signingCollege) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center p-5 text-center overflow-hidden"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${signingCollege.theme.primary}, ${signingCollege.theme.primaryDark} 58%, ${signingCollege.theme.bgDark} 94%)`,
        }}
      >
        {/* Confetti burst */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {Array.from({ length: 36 }).map((_, i) => (
            <span
              key={i}
              className="absolute top-0 w-2.5 h-4 rounded-sm animate-bounce"
              style={{
                left: `${(i * 2.85) % 100}%`,
                top: `${(i * 7.3) % 85}%`,
                backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                transform: `rotate(${(i * 37) % 360}deg)`,
                animationDuration: `${0.7 + (i % 5) * 0.22}s`,
                opacity: 0.9,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center gap-4 max-w-sm">
          <span
            className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-[0.22em]"
            style={{
              backgroundColor: signingCollege.theme.accent,
              color: signingCollege.theme.accentText,
            }}
          >
            🎉 National Signing Day
          </span>
          <PortraitAvatar
            portraitKey={signingCollege.id}
            alt={signingCollege.name}
            borderColor={signingCollege.theme.accent}
            className="w-32 h-32 shadow-2xl"
          />
          <h2 className="text-3xl font-black text-white leading-tight">
            COMMITTED TO #{signingCollege.rank} {signingCollege.shortName.toUpperCase()}!
          </h2>
          <p className="text-xs font-bold text-white/85">
            {signingCollege.conference} • {visitedIds.length} Official Visit
            {visitedIds.length === 1 ? '' : 's'} (+{visitedIds.length} Composure!)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0 max-w-4xl mx-auto w-full px-3 sm:px-5 py-3 gap-3">
      {/* Header Banner */}
      <div className="rounded-2xl border border-white/20 bg-gradient-to-r from-[#0B1F3A] via-[#13294B] to-[#7C0A1D] p-3.5 sm:p-4 shadow-xl shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-300">
              NCAA Recruiting Portal • Visits Left: {3 - visitedIds.length}/3
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5 leading-tight">
              Top 25 College Rankings
            </h2>
            <p className="text-xs text-white/80 mt-1">
              Take up to 3 Official Visits (+1 Composure each), then sign your NLI!
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="omega-digits text-lg sm:text-xl font-black text-amber-300 leading-none">
              {powerPts} PTS
            </div>
            <div className="omega-digits text-xs font-bold text-white/85 mt-1">
              GPA {gpa.toFixed(2)}
            </div>
            <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300 mt-0.5">
              {offeredCount}/25 Offers
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              ['all', 'All 25'],
              ['offered', `Offered (${offeredCount})`],
              ['SEC', 'SEC'],
              ['ACC', 'ACC'],
              ['Big Ten', 'Big Ten'],
              ['MAC', 'MAC'],
            ] as [FilterKey, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`touch-btn shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wide cursor-pointer transition-colors ${
                filter === key
                  ? 'bg-amber-300 text-slate-950'
                  : 'bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Selected School Official Visit Preview Card */}
      {selectedCollege && (
        <div
          className="rounded-2xl border-2 p-3.5 shrink-0 shadow-xl"
          style={{
            backgroundColor: selectedCollege.theme.surface,
            borderColor: selectedCollege.theme.accent,
          }}
        >
          <div className="flex items-center gap-3.5">
            <PortraitAvatar
              portraitKey={selectedCollege.id}
              alt={`Thomas at ${selectedCollege.name}`}
              borderColor={selectedCollege.theme.accent}
              className="w-16 h-16 sm:w-20 sm:h-20"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="omega-digits text-xs font-black px-1.5 py-0.5 rounded"
                  style={{
                    backgroundColor: selectedCollege.theme.accent,
                    color: selectedCollege.theme.accentText,
                  }}
                >
                  #{selectedCollege.rank}
                </span>
                <span className="text-base sm:text-lg font-black text-white truncate">
                  {selectedCollege.name}
                </span>
              </div>
              <div className="text-[11px] font-bold text-white/80 mt-0.5">
                {selectedCollege.conference} • {selectedCollege.buffs.label}
              </div>
              <div className="text-xs text-amber-200 mt-1 font-semibold italic">
                {COACH_PITCHES[selectedCollege.id] ?? selectedCollege.coachNote}
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center flex-wrap gap-2">
            {isCollegeOffered(selectedCollege, powerPts, gpa) ? (
              <>
                {!visitedIds.includes(selectedCollege.id) && visitedIds.length < 3 && (
                  <button
                    type="button"
                    onClick={() => handleTakeVisit(selectedCollege.id)}
                    className="touch-btn px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/30 text-white text-xs font-black uppercase tracking-wider cursor-pointer active:scale-[0.98]"
                  >
                    ✈️ Official Visit (+1 COMP)
                  </button>
                )}
                {visitedIds.includes(selectedCollege.id) && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-[10px] font-black uppercase text-emerald-300">
                    ✓ Visited
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleSignNLI(selectedCollege)}
                  className="touch-btn flex-1 py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98] transition-transform"
                  style={{
                    backgroundColor: selectedCollege.theme.accent,
                    color: selectedCollege.theme.accentText,
                  }}
                >
                  Commit &amp; Sign NLI →
                </button>
              </>
            ) : (
              <div className="flex-1 py-2 px-3 rounded-xl bg-black/40 border border-white/15 text-center text-xs font-bold text-red-200">
                Requires {selectedCollege.minPowerPts} PTS (you: {powerPts}) &amp; GPA{' '}
                {selectedCollege.minGpa.toFixed(2)} (you: {gpa.toFixed(2)})
              </div>
            )}
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="touch-btn px-3 py-2.5 rounded-xl bg-black/35 text-white/75 text-xs font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Rankings List */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pb-4 pr-0.5">
        {visibleColleges.map((college) => {
          const offered = isCollegeOffered(college, powerPts, gpa);
          const visited = visitedIds.includes(college.id);
          const isSelected = selectedId === college.id;
          return (
            <button
              key={college.id}
              type="button"
              onClick={() => setSelectedId(college.id)}
              className={`touch-btn w-full text-left rounded-xl border p-2.5 sm:p-3 transition-all cursor-pointer flex items-center gap-3 ${
                isSelected
                  ? 'ring-2 ring-amber-300 bg-white/12 border-amber-300/70'
                  : offered
                    ? 'bg-white/[0.06] border-emerald-400/35 hover:bg-white/10'
                    : 'bg-black/25 border-white/10 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="flex flex-col items-center justify-center w-10 shrink-0">
                <span className="omega-digits text-sm font-black text-white">
                  #{college.rank}
                </span>
                <div className="flex w-7 h-2 rounded-full overflow-hidden mt-1 border border-white/25">
                  <span className="w-1/2 h-full" style={{ backgroundColor: college.primaryColor }} />
                  <span className="w-1/2 h-full" style={{ backgroundColor: college.secondaryColor }} />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="font-black text-sm text-white truncate">
                    {college.name}
                  </span>
                  <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-white/10 text-white/80">
                    {college.conference}
                  </span>
                  {visited && (
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-sky-500/25 text-sky-200">
                      Visited
                    </span>
                  )}
                </div>
                {college.loreBadge && (
                  <div className="text-[10px] font-bold text-amber-200/90 mt-0.5 truncate">
                    ★ {college.loreBadge}
                  </div>
                )}
                <div className="text-[10px] text-white/70 mt-0.5 truncate">
                  {college.buffs.label}
                </div>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                    offered
                      ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50'
                      : 'bg-red-950/50 text-red-300 border border-red-500/30'
                  }`}
                >
                  {offered ? 'OFFERED' : 'LOCKED'}
                </span>
                <div className="omega-digits text-[9px] text-white/65 mt-1">
                  {college.minPowerPts}p • {college.minGpa.toFixed(1)} GPA
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
