import { useMemo, useState } from 'react';
import {
  TOP_25_COLLEGES,
  isCollegeOffered,
  type CollegeDef,
} from '../data/colleges';
import { swimAudio } from '../engine/audio';
import { ConfettiBurst } from './ConfettiBurst';
import { PortraitAvatar } from './PortraitAvatar';

interface RecruitingPortalProps {
  powerPts: number;
  gpa: number;
  visitedCollegeIds: string[];
  onTakeVisit: (collegeId: string) => void;
  onCommit: (collegeId: string, officialVisitsTaken: number) => void;
  onMissedRecruiting?: () => void;
}

type FilterKey = string;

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

const FAMILY_REACTIONS: Record<string, { caller: string; line: string }> = {
  gt: { caller: 'Uncle Tim', line: 'The ’96 Olympic Pool is waiting, Thomas. Go Jackets!' },
  auburn: { caller: 'Aunt Kathleen', line: 'War Eagle! Let’s see that first-50 sprint on The Plains!' },
  duke: { caller: 'Aunt Amy', line: 'Blue Devil pride — world-class classroom and fast water!' },
  vanderbilt: { caller: 'Aunt Trisha', line: 'Anchor Down! Nashville would love another Halligan!' },
  'wake-forest': { caller: 'Aunt Moira', line: 'Go Deacs! Poise, grit, and ACC speed in Winston-Salem.' },
  uga: { caller: 'Cousin Alex & Luke Sandberg', line: 'Right up 316 in Athens — come race with the Dawgs!' },
  'boston-college': { caller: 'Luke Amerson', line: 'Dunwoody pipeline to Chestnut Hill! Let’s run the ACC!' },
  buffalo: { caller: 'Mom & Dad', line: 'Horns Up! True Buffalo grit — we’ll be in the stands every meet!' },
  'miami-ohio': { caller: 'Mom & Dad', line: 'Love & Honor! RedHawks pride runs deep in this family!' },
  'notre-dame': { caller: 'Halligan Family', line: 'Go Irish! Touchdown Jesus and championship banners in South Bend!' },
};

const CONFETTI_COLORS = ['#FFD700', '#FFFFFF', '#38BDF8', '#4ADE80', '#FB7185', '#FACC15'];

export function RecruitingPortal({
  powerPts,
  gpa,
  visitedCollegeIds,
  onTakeVisit,
  onCommit,
  onMissedRecruiting,
}: RecruitingPortalProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const visitedIds = visitedCollegeIds;
  const [signingCollege, setSigningCollege] = useState<CollegeDef | null>(null);
  const [confirmCollege, setConfirmCollege] = useState<CollegeDef | null>(null);

  // Dynamic conference tabs straight from colleges.ts so Big 12 (ASU) & MAC are always reachable (W11)
  const conferenceTabs = useMemo(
    () => Array.from(new Set(TOP_25_COLLEGES.map((c) => c.conference))),
    []
  );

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
    if (visitedIds.includes(collegeId) || visitedIds.length >= 3) return;
    swimAudio.unlock();
    swimAudio.playGoodTurn();
    onTakeVisit(collegeId);
  };

  const handleSignNLI = (college: CollegeDef) => {
    setConfirmCollege(null);
    swimAudio.unlock();
    swimAudio.playFanfare('gold');
    // Hold the National Signing Day confetti card until Thomas taps Continue to Campus (W12)
    setSigningCollege(college);
  };

  // National Signing Day Confetti Reveal (held so Thomas can screenshot it! — W12)
  if (signingCollege) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center-safe px-5 safe-top safe-bottom text-center overflow-y-auto"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${signingCollege.theme.primary}, ${signingCollege.theme.primaryDark} 58%, ${signingCollege.theme.bgDark} 94%)`,
        }}
      >
        {/* GPU-friendly confetti burst behind portrait & text (respects reduced motion) */}
        <ConfettiBurst
          burstKey={`nsd-${signingCollege.id}`}
          colors={[
            signingCollege.theme.accent,
            signingCollege.theme.primary,
            ...CONFETTI_COLORS,
          ]}
          count={48}
        />

        <div className="relative z-10 flex flex-col items-center gap-4 max-w-sm w-full">
          <span
            className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-[0.22em] shadow-lg"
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
          <h2 className="text-3xl font-black text-white leading-tight drop-shadow-lg">
            COMMITTED TO #{signingCollege.rank} {signingCollege.shortName.toUpperCase()}!
          </h2>
          <p className="text-xs font-bold text-white/90">
            {signingCollege.conference} • {visitedIds.length} Official Visit
            {visitedIds.length === 1 ? '' : 's'} (+{visitedIds.length} Composure!)
          </p>
          <div className="keepsake-enter rounded-2xl border border-white/20 bg-black/40 px-4 py-3 text-left">
            <div className="text-[10px] font-black tracking-widest text-amber-200 uppercase">Halligan family chat · Ryan</div>
            <div className="text-sm font-semibold text-white mt-1">
              {signingCollege.id === 'gt'
                ? 'Uncle Tim just got company on the Georgia Tech wall.'
                : 'Send me your ' + signingCollege.shortName + ' shirt size. I’m ordering two. See you at the first meet.'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onCommit(signingCollege.id, visitedIds.length)}
            className="touch-btn w-full py-3.5 rounded-2xl font-black text-base uppercase tracking-wider cursor-pointer shadow-2xl active:scale-[0.98] mt-1"
            style={{
              backgroundColor: signingCollege.theme.accent,
              color: signingCollege.theme.accentText,
            }}
          >
            Continue to Campus →
          </button>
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

        {/* Dynamic Conference Filters with scroll fade hint (W11) */}
        <div className="relative mt-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pr-6">
            {([['all', 'All 25'], ['offered', `Offered (${offeredCount})`], ...conferenceTabs.map((c) => [c, c])] as [FilterKey, string][]).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`touch-btn shrink-0 px-2.5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wide cursor-pointer transition-colors ${
                  filter === key
                    ? 'bg-amber-300 text-slate-950'
                    : 'bg-white/10 text-white/85 hover:bg-white/20'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#13294B] to-transparent" />
        </div>
      </div>

      {/* V8 Roguelite Fail State: 0 Top 25 D1 Offers = Career Ends (NO free fallback offer!) */}
      {offeredCount === 0 && onMissedRecruiting && (
        <div className="rounded-2xl border-2 border-rose-400/75 bg-gradient-to-br from-rose-950/90 via-slate-950/90 to-slate-950/95 p-4 text-center space-y-2.5 shadow-2xl shrink-0">
          <div className="text-[10px] font-black uppercase tracking-[0.22em] text-rose-300">
            Recruiting Cutoff • Age 18
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
            No Top 25 D1 Offers This Run
          </h3>
          <p className="text-xs text-white/85 leading-relaxed">
            You finished Act 2 with <span className="omega-digits font-black text-amber-300">{powerPts} PTS</span> and{' '}
            <span className="omega-digits font-black text-amber-300">{gpa.toFixed(2)} GPA</span> — just shy of #25 Buffalo (690 PTS • 2.75 GPA). Bank your Legacy Points, unlock perks, and come back stronger at Age 14!
          </p>
          <button
            type="button"
            onClick={() => {
              swimAudio.unlock();
              swimAudio.playClick();
              onMissedRecruiting();
            }}
            className="touch-btn w-full min-h-[46px] py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98]"
          >
            Finish Run &amp; Earn Legacy Points →
          </button>
        </div>
      )}

      {/* Selected School Official Visit Preview Card */}
      {selectedCollege && (
        <div
          className="rounded-2xl border-2 p-3.5 shrink-0 max-h-[52%] overflow-y-auto shadow-xl"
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
                <span className="text-base sm:text-lg font-black text-white leading-tight">
                  {selectedCollege.name}
                </span>
              </div>
              <div className="text-[11px] font-bold text-white/80 mt-0.5">
                {selectedCollege.conference} • {selectedCollege.buffs.label}
              </div>
              <div className="text-xs text-amber-200 mt-1 font-semibold italic">
                {COACH_PITCHES[selectedCollege.id] ?? selectedCollege.coachNote}
              </div>
              {FAMILY_REACTIONS[selectedCollege.id] && (
                <div className="mt-1.5 rounded-lg border border-amber-300/40 bg-black/35 px-2.5 py-1.5 text-[11px] text-amber-100 leading-snug">
                  <span className="font-black uppercase tracking-wider text-amber-300 mr-1.5">
                    📞 {FAMILY_REACTIONS[selectedCollege.id].caller}:
                  </span>
                  <span>&ldquo;{FAMILY_REACTIONS[selectedCollege.id].line}&rdquo;</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2">
            {isCollegeOffered(selectedCollege, powerPts, gpa) ? (
              <>
                {!visitedIds.includes(selectedCollege.id) && visitedIds.length < 3 && (
                  <button
                    type="button"
                    onClick={() => handleTakeVisit(selectedCollege.id)}
                    className="touch-btn w-full sm:w-auto min-h-[44px] px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/30 text-white text-xs font-black uppercase tracking-wider cursor-pointer active:scale-[0.98]"
                  >
                    ✈️ Take Official Visit (+1 COMP)
                  </button>
                )}
                {visitedIds.includes(selectedCollege.id) && (
                  <span className="text-center px-2.5 py-1.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-[10px] font-black uppercase text-emerald-300">
                    ✓ Visited
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmCollege(selectedCollege)}
                  className="touch-btn w-full sm:flex-1 min-h-[44px] py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98] transition-transform"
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
              className="touch-btn min-h-[44px] px-3 py-2 rounded-xl bg-black/35 text-white/75 text-xs font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Quick Sign Confirmation Modal (W11) */}
      {confirmCollege && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4 safe-top safe-bottom [&>div]:max-h-full [&>div]:overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Sign with ${confirmCollege.shortName}?`}
            className="w-full max-w-sm rounded-2xl border-2 p-5 text-center space-y-3 shadow-2xl"
            style={{
              backgroundColor: confirmCollege.theme.bgDark,
              borderColor: confirmCollege.theme.accent,
            }}
          >
            <div className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: confirmCollege.theme.accent }}>
              Final Decision
            </div>
            <h3 className="text-xl font-black text-white">
              Sign with {confirmCollege.shortName}?
            </h3>
            <p className="text-xs text-white/80">
              {confirmCollege.conference} • {confirmCollege.buffs.label}
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleSignNLI(confirmCollege)}
                className="touch-btn w-full min-h-[44px] py-3 rounded-xl font-black text-sm uppercase tracking-wider cursor-pointer"
                style={{
                  backgroundColor: confirmCollege.theme.accent,
                  color: confirmCollege.theme.accentText,
                }}
              >
                ✍️ Yes, Sign NLI!
              </button>
              <button
                type="button"
                onClick={() => setConfirmCollege(null)}
                className="touch-btn w-full min-h-[44px] py-2.5 rounded-xl bg-white/10 text-white/85 font-black text-xs uppercase cursor-pointer"
              >
                Keep Browsing
              </button>
            </div>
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
                  {college.minPowerPts}p • {college.minGpa.toFixed(2)} GPA
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
