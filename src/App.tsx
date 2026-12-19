import { useCallback, useEffect, useRef, useState } from 'react';
import { AthleteStatsModal } from './components/AthleteStatsModal';
import { CareerHub } from './components/CareerHub';
import { EventCardModal } from './components/EventCardModal';
import { FamilyLegacyModal } from './components/FamilyLegacyModal';
import { GearLockerModal } from './components/GearLockerModal';
import { IntroSequence } from './components/IntroSequence';
import { LegacyShopModal } from './components/LegacyShopModal';
import { OlympicScheduleModal } from './components/OlympicScheduleModal';
import { OlympicWalkoutModal } from './components/OlympicWalkoutModal';
import { PoolCanvas } from './components/PoolCanvas';
import { PortraitAvatar } from './components/PortraitAvatar';
import { RaceResultsModal } from './components/RaceResultsModal';
import { RecruitingPortal } from './components/RecruitingPortal';
import { RelayModal, type RelayOutcome } from './components/RelayModal';
import { StageTransitionModal } from './components/StageTransitionModal';
import { getCollegeById } from './data/colleges';
import { getCurrentFamilyRank } from './data/familyLegacy';
import type { GearId } from './data/gear';
import { swimAudio } from './engine/audio';
import {
  PLAYABLE_EVENTS,
  type PlayableEventId,
  type TrainingFocusId,
} from './engine/balance';
import {
  createQuickEventVariant,
  createRaceState,
  formatSwimTime,
  type EventStrokeProfile,
  type RaceResult,
  type RaceState,
} from './engine/raceEngine';
import {
  advanceAfterMeet,
  applyEventChoice,
  applyTrainingTurn,
  buildDynamo400MedleyRelaySpec,
  buildOlympic4x100MedleyRelaySpec,
  buildRaceConfigForMeet,
  chooseNationalBranch,
  clearCareerStorage,
  clearFamilyToast,
  clearGearToast,
  commitToCollege,
  computePowerPoints,
  confirmOlympicSchedule,
  createNewCareer,
  dismissStageTransition,
  equipSuit,
  getActiveStageKey,
  getCurrentMeet,
  loadCareerFromStorage,
  recordMeetResult,
  recordRelayOutcome,
  saveCareerToStorage,
  switchPrimaryEvent,
  type CareerState,
} from './engine/sim';
import {
  computeLegacyPointsForRun,
  loadMetaProgress,
  markIntroSeen,
  recordCompletedRun,
  unlockLegacyPerk,
  type LegacyPerkId,
  type MetaProgress,
} from './storage/saveManager';
import { DYNAMO_THEME, useStageTheme } from './theme/stageTheme';

type AppMode = 'title' | 'career' | 'practice';

const PRACTICE_EVENTS: {
  id: EventStrokeProfile | '100-bk';
  label: string;
  baseline: string;
}[] = [
  { id: 'backstroke', label: '200 Back', baseline: '1:58.01' },
  { id: '100-bk', label: '100 Back', baseline: '54.90' },
  { id: 'freestyle', label: '200 Free', baseline: '1:53.06' },
  { id: 'butterfly', label: '200 Fly', baseline: '2:10.38' },
  { id: 'im', label: '200 IM', baseline: '2:03.21' },
];

export function App() {
  const [mode, setMode] = useState<AppMode>('title');
  const [career, setCareer] = useState<CareerState | null>(() =>
    loadCareerFromStorage()
  );
  const [meta, setMeta] = useState<MetaProgress>(() => loadMetaProgress());
  const [muted, setMuted] = useState<boolean>(() => swimAudio.isMuted());

  // Modals & Intro
  const [showIntro, setShowIntro] = useState(false);
  const [introThenStartCareer, setIntroThenStartCareer] = useState(false);
  const [showFamilyModal, setShowFamilyModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showGearModal, setShowGearModal] = useState(false);
  const [showLegacyShop, setShowLegacyShop] = useState(false);
  const [showWalkout, setShowWalkout] = useState(false);
  const [showRelayWalkout, setShowRelayWalkout] = useState(false);
  const [walkoutRelayDone, setWalkoutRelayDone] = useState(false);
  const [delayedEventVisible, setDelayedEventVisible] = useState(false);
  const [runPointsAwarded, setRunPointsAwarded] = useState<number | null>(null);
  const recordedRunIdRef = useRef<number | null>(null);

  // Practice Pool state
  const [practiceEvent, setPracticeEvent] = useState<EventStrokeProfile | '100-bk'>('backstroke');
  const [practiceResult, setPracticeResult] = useState<RaceResult | null>(null);
  const [raceVersion, setRaceVersion] = useState(0);

  const raceStateRef = useRef<RaceState>(
    createRaceState(createQuickEventVariant('backstroke'))
  );

  const college = career ? getCollegeById(career.committedCollegeId) : null;
  const activeStageKey =
    mode === 'career' && career ? getActiveStageKey(career) : 'dynamo';
  const theme = useStageTheme(activeStageKey, college?.theme ?? null);

  useEffect(() => {
    if (career) {
      saveCareerToStorage(career);
    }
  }, [career]);

  // Delay story event popup by 380ms so the floating +SPEED/+PEAK pop shines first!
  useEffect(() => {
    if (career?.screen === 'hub' && career.activeEvent) {
      setDelayedEventVisible(false);
      const timer = setTimeout(() => setDelayedEventVisible(true), 380);
      return () => clearTimeout(timer);
    }
    setDelayedEventVisible(false);
  }, [career?.activeEvent?.id, career?.screen]);

  // Trigger celebratory sound on Gear Unlock Toast
  useEffect(() => {
    if (career?.pendingGearToast) {
      swimAudio.playFanfare('cut');
      const timer = setTimeout(() => {
        setCareer((prev) => (prev ? clearGearToast(prev) : prev));
      }, 3600);
      return () => clearTimeout(timer);
    }
  }, [career?.pendingGearToast]);

  // Trigger celebratory sound on Family Milestone Toast
  useEffect(() => {
    if (career?.pendingFamilyToast) {
      swimAudio.playFanfare(
        career.outcome === 'olympic-gold' ? 'gold' : 'family'
      );
      const timer = setTimeout(() => {
        setCareer((prev) => (prev ? clearFamilyToast(prev) : prev));
      }, 4200);
      return () => clearTimeout(timer);
    }
  }, [career?.pendingFamilyToast, career?.outcome]);

  // Record finished run into MetaProgress once per completed career
  useEffect(() => {
    if (
      career &&
      career.screen === 'career-complete' &&
      career.outcome &&
      recordedRunIdRef.current !== career.createdAt
    ) {
      recordedRunIdRef.current = career.createdAt;
      const powerPts = computePowerPoints(career);
      const wonGold = career.outcome === 'olympic-gold';
      const familyRank = getCurrentFamilyRank(powerPts, wonGold);
      const rivalWins = career.meetHistory.filter((h) => h.beatMainRival).length;
      const legacyPts = computeLegacyPointsForRun({
        actReached: career.act,
        meetsCompleted: career.meetHistory.length,
        rivalWins,
        jackpotWins: career.jackpotWins,
        outcome: career.outcome,
        familyMembersPassed: Math.max(0, career.passedFamilyIds.length),
      });
      const bestRank = career.meetHistory.reduce(
        (best, m) => Math.min(best, m.rank),
        8
      );
      setRunPointsAwarded(legacyPts);
      setMeta((prevMeta) =>
        recordCompletedRun(
          prevMeta,
          {
            id: `run-${career.createdAt}`,
            timestamp: Date.now(),
            outcome: career.outcome!,
            actReached: career.act,
            collegeName: college?.shortName ?? null,
            branch: career.nationalBranch,
            primaryEvent: career.primaryEvent,
            bestRank,
            powerPts,
            familyRankReached: familyRank,
            legacyPointsEarned: legacyPts,
          },
          career.bestTimesScy
        )
      );
      if (wonGold) swimAudio.playFanfare('gold');
      else swimAudio.playFanfare('cut');
    }
  }, [career, college]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = swimAudio.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      swimAudio.unlock();
      swimAudio.playClick();
    }
  }, []);

  const launchFreshCareer = useCallback((perks: LegacyPerkId[]) => {
    recordedRunIdRef.current = null;
    setRunPointsAwarded(null);
    const fresh = createNewCareer(perks);
    setCareer(fresh);
    saveCareerToStorage(fresh);
    setMode('career');
  }, []);

  const handleStartNewCareerClick = useCallback(() => {
    swimAudio.unlock();
    swimAudio.playClick();
    if (!meta.seenIntro) {
      setIntroThenStartCareer(true);
      setShowIntro(true);
    } else {
      launchFreshCareer(meta.unlockedPerks);
    }
  }, [meta.seenIntro, meta.unlockedPerks, launchFreshCareer]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setMeta((prev) => markIntroSeen(prev));
    if (introThenStartCareer) {
      setIntroThenStartCareer(false);
      launchFreshCareer(meta.unlockedPerks);
    }
  }, [introThenStartCareer, launchFreshCareer, meta.unlockedPerks]);

  const continueSavedCareer = useCallback(() => {
    if (!career) return;
    swimAudio.unlock();
    swimAudio.playClick();
    if (career.screen === 'racing') {
      setCareer({ ...career, screen: 'hub' });
    }
    setMode('career');
  }, [career]);

  const startPracticeRace = useCallback((evId: EventStrokeProfile | '100-bk') => {
    swimAudio.unlock();
    setPracticeEvent(evId);
    setPracticeResult(null);
    const cfg = createQuickEventVariant(evId);
    cfg.seed = 20261218 + Math.floor(Date.now() % 10000);
    raceStateRef.current = createRaceState(cfg);
    setRaceVersion((v) => v + 1);
    setMode('practice');
  }, []);

  const handleLaunchCareerMeet = useCallback(() => {
    if (!career) return;
    swimAudio.unlock();
    const cfg = buildRaceConfigForMeet(career);
    raceStateRef.current = createRaceState(cfg);
    setRaceVersion((v) => v + 1);
    if (career.meetOrder === 13) {
      setShowWalkout(true);
      return;
    }
    setCareer((prev) => (prev ? { ...prev, screen: 'racing' } : prev));
  }, [career]);

  const handleWalkOutComplete = useCallback(() => {
    setShowWalkout(false);
    setCareer((prev) => (prev ? { ...prev, screen: 'racing' } : prev));
  }, []);

  const handleRaceFinish = useCallback(
    (finishedState: RaceState) => {
      if (!finishedState.result) return;
      if (mode === 'practice') {
        setPracticeResult(finishedState.result);
        return;
      }
      setCareer((prev) => (prev ? recordMeetResult(prev, finishedState.result!) : prev));
    },
    [mode]
  );

  const handleTraining = useCallback((focus: TrainingFocusId) => {
    swimAudio.unlock();
    swimAudio.playClick();
    setCareer((prev) => (prev ? applyTrainingTurn(prev, focus) : prev));
  }, []);

  const handleEventChoice = useCallback((choiceIndex: number) => {
    setCareer((prev) => (prev ? applyEventChoice(prev, choiceIndex) : prev));
  }, []);

  const handleSwitchEvent = useCallback((evId: PlayableEventId) => {
    swimAudio.unlock();
    swimAudio.playClick();
    setCareer((prev) => (prev ? switchPrimaryEvent(prev, evId) : prev));
  }, []);

  const handleCommitCollege = useCallback((collegeId: string, officialVisitsTaken = 0) => {
    swimAudio.unlock();
    swimAudio.playFanfare('cut');
    setCareer((prev) => (prev ? commitToCollege(prev, collegeId, officialVisitsTaken) : prev));
  }, []);

  const handleEquipSuit = useCallback((suitId: GearId) => {
    setCareer((prev) => (prev ? equipSuit(prev, suitId) : prev));
  }, []);

  // Trigger Olympic 4x100 Medley Relay walkout automatically once when entering relay-olympic
  useEffect(() => {
    if (career?.screen === 'relay-olympic' && !walkoutRelayDone) {
      setShowRelayWalkout(true);
    } else if (career?.screen !== 'relay-olympic') {
      setShowRelayWalkout(false);
      setWalkoutRelayDone(false);
    }
  }, [career?.screen, walkoutRelayDone]);

  const handleRelayComplete = useCallback(
    (relayId: 'dynamo-400mr' | 'olympic-4x100mr', outcome: RelayOutcome) => {
      setCareer((prev) => (prev ? recordRelayOutcome(prev, relayId, outcome) : prev));
    },
    []
  );

  const handleNationalBranch = useCallback((branch: 'usa' | 'taiwan') => {
    swimAudio.unlock();
    swimAudio.playFanfare('cut');
    setCareer((prev) => (prev ? chooseNationalBranch(prev, branch) : prev));
  }, []);

  const handleConfirmOlympicSchedule = useCallback((events: PlayableEventId[]) => {
    setCareer((prev) => (prev ? confirmOlympicSchedule(prev, events) : prev));
  }, []);

  const handleDismissStageTransition = useCallback(() => {
    setCareer((prev) => (prev ? dismissStageTransition(prev) : prev));
  }, []);

  const handleAdvanceAfterMeet = useCallback(() => {
    swimAudio.unlock();
    swimAudio.playClick();
    setCareer((prev) => (prev ? advanceAfterMeet(prev) : prev));
  }, []);

  const handleUnlockPerk = useCallback((perkId: LegacyPerkId) => {
    setMeta((prev) => unlockLegacyPerk(prev, perkId));
  }, []);

  const MuteButton = (
    <button
      type="button"
      onClick={handleToggleMute}
      aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
      className="touch-btn min-h-[40px] min-w-[40px] rounded-lg bg-black/40 border border-white/20 flex items-center justify-center text-sm cursor-pointer shrink-0"
      title={muted ? 'Sound Off' : 'Sound On'}
    >
      {muted ? '🔇' : '🔊'}
    </button>
  );

  // ===================== INTRO STORYBOARD =====================
  if (showIntro) {
    return <IntroSequence onComplete={handleIntroComplete} />;
  }

  // ===================== TITLE SCREEN =====================
  if (mode === 'title') {
    const savedMeet = career ? getCurrentMeet(career) : null;
    return (
      <div
        className="min-h-[100dvh] w-full flex flex-col justify-between px-4 py-5 safe-top safe-bottom"
        style={{
          background: `radial-gradient(circle at top, #009A4438, ${DYNAMO_THEME.bgDark} 62%)`,
        }}
      >
        <div className="max-w-md mx-auto w-full flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              swimAudio.unlock();
              swimAudio.playClick();
              setShowLegacyShop(true);
            }}
            className="touch-btn px-3 py-1.5 rounded-full bg-black/40 border border-[#D6E800]/45 text-[#D6E800] text-[11px] font-black uppercase tracking-wider cursor-pointer"
          >
            🏆 {meta.legacyPoints} LP • Shop
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                swimAudio.unlock();
                setIntroThenStartCareer(false);
                setShowIntro(true);
              }}
              className="touch-btn px-3 py-1.5 rounded-full bg-black/35 border border-white/20 text-white/85 text-[11px] font-bold cursor-pointer"
            >
              Origin Story
            </button>
            {MuteButton}
          </div>
        </div>

        <div className="max-w-md mx-auto w-full my-auto flex flex-col items-center text-center gap-4 py-4">
          <div className="relative">
            <div className="absolute -inset-2 rounded-full bg-[#D6E800]/20 blur-xl" />
            <PortraitAvatar
              portraitKey="dynamo"
              alt="Thomas Halligan - Road to Gold"
              borderColor="#D6E800"
              className="relative w-28 h-28 sm:w-32 sm:h-32 shadow-2xl"
            />
          </div>

          <div>
            <div className="text-[11px] font-black uppercase tracking-[0.26em] text-[#D6E800]">
              Dynamo Swim Club • #DynaDNA
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white mt-1 leading-[0.95]">
              THOMAS
              <span className="block text-[#D6E800] text-3xl sm:text-4xl mt-1">
                ROAD TO GOLD
              </span>
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-emerald-100/95 mt-2 max-w-xs mx-auto leading-snug">
              Thomas, you&apos;re 2.02 seconds from AAAA. Can you beat Parker and make it to Brisbane 2032?
            </p>
          </div>

          <div className="w-full space-y-2.5 mt-1">
            {career && career.screen !== 'career-complete' && savedMeet && (
              <button
                type="button"
                onClick={continueSavedCareer}
                className="touch-btn w-full py-3.5 px-4 rounded-2xl bg-[#D6E800] hover:bg-[#e5f616] active:scale-[0.98] text-[#04381D] font-black text-base uppercase tracking-wider shadow-[0_0_24px_rgba(214,232,0,0.35)] cursor-pointer transition-transform"
              >
                Continue Career
                <span className="block text-[10px] font-extrabold opacity-80 tracking-wide mt-0.5">
                  Act {career.act} • Age {career.age} • {savedMeet.shortName}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStartNewCareerClick}
              className={`touch-btn w-full py-3.5 px-4 rounded-2xl font-black text-base uppercase tracking-wider active:scale-[0.98] cursor-pointer transition-transform ${
                career && career.screen !== 'career-complete'
                  ? 'bg-[#009A44] hover:bg-[#00b04e] text-white border border-[#D6E800]/50'
                  : 'bg-[#D6E800] hover:bg-[#e5f616] text-[#04381D] shadow-[0_0_24px_rgba(214,232,0,0.35)]'
              }`}
            >
              {career && career.screen !== 'career-complete'
                ? 'Start New Career'
                : 'Start Career'}
            </button>

            <button
              type="button"
              onClick={() => startPracticeRace('backstroke')}
              className="touch-btn w-full py-3 px-4 rounded-2xl bg-[#082017] hover:bg-[#0d3023] border border-[#D6E800]/35 text-[#D6E800] font-black text-sm uppercase tracking-wider active:scale-[0.98] cursor-pointer transition-transform"
            >
              Practice Pool (3D Quick Race)
            </button>
          </div>

          <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-emerald-300/65">
            <span>Runs: {meta.totalRuns}</span>
            <span>•</span>
            <span>Golds: {meta.goldWins}</span>
            <span>•</span>
            <span>Perks: {meta.unlockedPerks.length}/6</span>
          </div>
        </div>

        <footer className="text-center text-[10px] font-semibold text-emerald-200/45">
          Coded For Excellence • Merry Christmas 2026, Thomas
        </footer>

        {showLegacyShop && (
          <LegacyShopModal
            meta={meta}
            theme={DYNAMO_THEME}
            onUnlockPerk={handleUnlockPerk}
            onClose={() => setShowLegacyShop(false)}
          />
        )}
      </div>
    );
  }

  // ===================== PRACTICE POOL MODE =====================
  if (mode === 'practice') {
    return (
      <div
        className="min-h-[100dvh] h-[100dvh] w-full flex flex-col overflow-hidden"
        style={{ backgroundColor: theme.bgDark }}
      >
        <header
          className="safe-top shrink-0 px-3 sm:px-5 pb-2 border-b shadow-md"
          style={{
            background: `linear-gradient(90deg, ${theme.primaryDark}, ${theme.primary})`,
            borderColor: theme.border,
          }}
        >
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <PortraitAvatar
                portraitKey="dynamo"
                alt="Thomas Halligan"
                borderColor={theme.accent}
                className="w-9 h-9"
              />
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-black text-white truncate">
                  PRACTICE <span style={{ color: theme.accent }}>POOL</span>
                </h1>
                <div
                  className="text-[10px] font-bold uppercase tracking-wider truncate opacity-90"
                  style={{ color: theme.accent }}
                >
                  Pure Sprinter Controls • vs Parker Wheeler
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {MuteButton}
              <button
                type="button"
                onClick={() => startPracticeRace(practiceEvent)}
                className="touch-btn px-2.5 py-1.5 rounded-lg bg-black/35 border border-white/25 text-white text-[11px] font-black uppercase cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  setPracticeResult(null);
                  setMode('title');
                }}
                className="touch-btn px-2.5 py-1.5 rounded-lg bg-black/45 border text-[11px] font-black uppercase cursor-pointer"
                style={{ borderColor: theme.border, color: theme.accent }}
              >
                Home
              </button>
            </div>
          </div>

          <div className="max-w-4xl mx-auto mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {PRACTICE_EVENTS.map((ev) => {
              const active = ev.id === practiceEvent;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => startPracticeRace(ev.id)}
                  className="touch-btn shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black tracking-wide cursor-pointer"
                  style={
                    active
                      ? { backgroundColor: theme.accent, color: theme.accentText }
                      : { backgroundColor: 'rgba(0,0,0,0.35)', color: '#FFFFFF' }
                  }
                >
                  {ev.label}{' '}
                  <span className="omega-digits text-[10px] opacity-75">
                    {ev.baseline}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        <main className="flex-1 min-h-0 w-full max-w-4xl mx-auto px-2.5 sm:px-5 pt-2 flex flex-col">
          <PoolCanvas
            raceStateRef={raceStateRef}
            raceVersion={raceVersion}
            onFinish={handleRaceFinish}
            theme={theme}
          />
        </main>

        {practiceResult && (
          <RaceResultsModal
            title="Practice Results"
            eventLabel={raceStateRef.current.config.eventLabel}
            result={practiceResult}
            theme={theme}
            primaryButtonLabel="Race Again"
            onPrimaryAction={() => startPracticeRace(practiceEvent)}
            secondaryButtonLabel="Next Event →"
            onSecondaryAction={() => {
              const idx = PRACTICE_EVENTS.findIndex((e) => e.id === practiceEvent);
              startPracticeRace(
                PRACTICE_EVENTS[(idx + 1) % PRACTICE_EVENTS.length].id
              );
            }}
          />
        )}
      </div>
    );
  }

  // ===================== CAREER MODE =====================
  if (!career) return null;

  const powerPts = computePowerPoints(career);
  const familyRank = getCurrentFamilyRank(powerPts, career.outcome === 'olympic-gold');

  return (
    <div
      className="min-h-[100dvh] h-[100dvh] w-full flex flex-col overflow-hidden text-white stadium-stripes"
      style={{
        background: `radial-gradient(ellipse at 50% -8%, ${theme.primary}66, ${theme.surface} 42%, ${theme.bgDark} 88%)`,
      }}
    >
      {/* Dynamic Stage Header */}
      <header
        className="safe-top shrink-0 px-3 sm:px-5 pb-2 border-b shadow-md"
        style={{
          background: `linear-gradient(90deg, ${theme.primaryDark}E8, ${theme.primary}E8)`,
          borderColor: theme.border,
        }}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {/* Always-visible unmistakable AGE badge top-left! */}
            <div className="relative shrink-0">
              <PortraitAvatar
                portraitKey={theme.portraitKey}
                alt={`Thomas Halligan - ${theme.name}`}
                borderColor={theme.accent}
                className="w-10 h-10"
              />
              <span
                className="omega-digits absolute -top-1 -left-1 px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase leading-none shadow-md border border-black/60 whitespace-nowrap"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                AGE {career.age}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-xs sm:text-sm font-black text-white truncate leading-tight">
                {theme.name
                  .replace(' Swim Club', '')
                  .replace(' High School', '')
                  .replace(' Wildcats', '')
                  .replace('University of ', '')}
              </h1>
              <span
                className="inline-block text-[9px] font-black uppercase px-1.5 py-0.2 rounded mt-0.5"
                style={{ backgroundColor: `${theme.accent}28`, color: theme.accent }}
              >
                Act {career.act}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                swimAudio.unlock();
                swimAudio.playClick();
                setShowGearModal(true);
              }}
              className="touch-btn min-h-[40px] min-w-[40px] px-2 rounded-lg bg-black/40 border border-white/20 text-[11px] font-black text-white cursor-pointer flex items-center justify-center"
              title="Gear & Tech Suit Locker"
              aria-label="Gear Locker"
            >
              🩳<span className="hidden sm:inline ml-1 text-[10px] uppercase">Gear</span>
            </button>
            <button
              type="button"
              onClick={() => {
                swimAudio.unlock();
                swimAudio.playClick();
                setShowStatsModal(true);
              }}
              className="touch-btn min-h-[40px] min-w-[40px] px-2 rounded-lg bg-black/40 border border-white/20 text-[11px] font-black text-white cursor-pointer flex items-center justify-center"
              title="Athlete Stats & Log"
              aria-label="Stats"
            >
              📊<span className="hidden sm:inline ml-1 text-[10px] uppercase">Stats</span>
            </button>
            <button
              type="button"
              onClick={() => {
                swimAudio.unlock();
                swimAudio.playClick();
                setShowFamilyModal(true);
              }}
              className="touch-btn min-h-[40px] px-2 rounded-lg bg-black/40 border border-white/20 text-[10px] font-black uppercase text-white cursor-pointer flex items-center justify-center whitespace-nowrap"
              title="Halligan Family Leaderboard"
            >
              Fam<span className="hidden sm:inline ml-1">#{familyRank}</span>
            </button>
            {MuteButton}
            <button
              type="button"
              onClick={() => setMode('title')}
              className="touch-btn min-h-[40px] px-2 rounded-lg bg-black/45 border text-[10px] font-black uppercase cursor-pointer flex items-center justify-center"
              style={{ borderColor: theme.border, color: theme.accent }}
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Celebratory Gear Unlock Toast */}
      {career.pendingGearToast && (
        <div
          className="fixed top-28 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full border-2 border-amber-300 bg-[#05070A] shadow-2xl text-xs sm:text-sm font-black tracking-wide text-amber-200 whitespace-nowrap"
        >
          {career.pendingGearToast}
        </div>
      )}

      {/* Celebratory Family Milestone Toast */}
      {career.pendingFamilyToast && (
        <div
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full border-2 shadow-2xl text-xs sm:text-sm font-black tracking-wide whitespace-nowrap"
          style={{
            backgroundColor: theme.bgDark,
            borderColor: theme.accent,
            color: theme.accent,
          }}
        >
          {career.pendingFamilyToast}
        </div>
      )}

      {/* ACTIVE RACE */}
      {career.screen === 'racing' && (
        <main className="flex-1 min-h-0 w-full max-w-4xl mx-auto px-2.5 sm:px-5 pt-2 flex flex-col">
          <PoolCanvas
            raceStateRef={raceStateRef}
            raceVersion={raceVersion}
            onFinish={handleRaceFinish}
            theme={theme}
          />
        </main>
      )}

      {/* TOP 25 RECRUITING PORTAL */}
      {career.screen === 'recruiting' && (
        <main className="flex-1 min-h-0 overflow-hidden">
          <RecruitingPortal
            powerPts={powerPts}
            gpa={career.gpa}
            onCommit={handleCommitCollege}
          />
        </main>
      )}

      {/* TAIWAN CITIZENSHIP VS TEAM USA CHOICE */}
      {career.screen === 'taiwan-choice' && (
        <main className="flex-1 min-h-0 overflow-y-auto px-4 py-6 max-w-2xl mx-auto w-full flex flex-col justify-center gap-4">
          <div className="text-center">
            <div className="text-[11px] font-black uppercase tracking-[0.22em] text-amber-300">
              Act 4 Decision • Olympic Qualification Path
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Surprise Offer from Team Taiwan!
            </h2>
            <p className="text-xs sm:text-sm text-white/80 mt-2">
              U.S. Olympic Trials is the deepest meet on earth. Team Taiwan offers an easier Trials path—with a harsh -28% training funding penalty—for a legendary underdog shot at Gold!
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleNationalBranch('usa')}
              className="touch-btn rounded-2xl border-2 border-[#FFD700]/70 bg-[#0A3161]/70 hover:bg-[#0A3161] p-4 text-left flex flex-col items-center gap-2.5 cursor-pointer transition-all active:scale-[0.98]"
            >
              <PortraitAvatar
                portraitKey="usa"
                alt="Thomas Team USA"
                borderColor="#FFD700"
                className="w-24 h-24"
              />
              <div className="text-center">
                <div className="text-lg font-black text-white">Team USA</div>
                <div className="text-[11px] font-bold text-[#FFD700] mt-0.5">
                  Full Training Buff • Tougher Trials
                </div>
                <div className="text-xs text-white/75 mt-1">
                  Chase Top 2 at U.S. Olympic Trials &amp; tie Uncle Tim’s Trials legacy!
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleNationalBranch('taiwan')}
              className="touch-btn rounded-2xl border-2 border-[#FE0000]/70 bg-[#003594]/70 hover:bg-[#003594] p-4 text-left flex flex-col items-center gap-2.5 cursor-pointer transition-all active:scale-[0.98]"
            >
              <PortraitAvatar
                portraitKey="taiwan"
                alt="Thomas Team Taiwan"
                borderColor="#FFFFFF"
                className="w-24 h-24"
              />
              <div className="text-center">
                <div className="text-lg font-black text-white">Team Taiwan</div>
                <div className="text-[11px] font-bold text-sky-200 mt-0.5">
                  Easier Trials • Lower Funding (-28% Train)
                </div>
                <div className="text-xs text-white/75 mt-1">
                  Ultra-rare underdog Olympic Gold badge of honor!
                </div>
              </div>
            </button>
          </div>
        </main>
      )}

      {/* CAREER HUB — One Question at a Time */}
      {career.screen === 'hub' && (
        <CareerHub
          career={career}
          theme={theme}
          trainingLocked={Boolean(career.activeEvent)}
          onTrain={handleTraining}
          onRace={handleLaunchCareerMeet}
          onSwitchEvent={handleSwitchEvent}
        />
      )}

      {/* CAREER COMPLETE */}
      {career.screen === 'career-complete' && (
        <main className="flex-1 min-h-0 overflow-y-auto px-4 py-5 max-w-2xl mx-auto w-full space-y-4">
          <div
            className="rounded-2xl border-2 p-5 text-center shadow-2xl"
            style={{
              background: `linear-gradient(135deg, ${theme.primaryDark}, ${theme.primary})`,
              borderColor: theme.accent,
            }}
          >
            <PortraitAvatar
              portraitKey={theme.portraitKey}
              alt="Thomas Career Finish"
              borderColor={theme.accent}
              className="w-24 h-24 mx-auto mb-3"
            />
            <div
              className="text-[11px] font-black uppercase tracking-[0.24em]"
              style={{ color: theme.accent }}
            >
              Brisbane 2032 • {career.nationalBranch === 'taiwan' ? 'Team Taiwan' : 'Team USA'}
            </div>
            <h2 className="text-3xl font-black text-white mt-1">
              {career.outcome === 'olympic-gold'
                ? '🥇 BRISBANE 2032 GOLD!'
                : career.outcome === 'olympic-podium'
                  ? '🏅 BRISBANE 2032 MEDALIST!'
                  : career.outcome === 'olympic-finalist'
                    ? 'BRISBANE 2032 FINALIST'
                    : 'TRIALS FINALIST'}
            </h2>
            {runPointsAwarded !== null && (
              <div
                className="inline-block mt-2.5 px-3 py-1 rounded-full bg-black/40 border text-xs font-black omega-digits"
                style={{ borderColor: theme.accent, color: theme.accent }}
              >
                +{runPointsAwarded} Legacy Points Earned!
              </div>
            )}

            {/* Olympic Medal Tally */}
            {career.olympicMedals.length > 0 && (
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {career.olympicMedals.map((m, i) => (
                  <span
                    key={`${m.eventId}-${i}`}
                    className="px-2.5 py-1 rounded-full bg-black/45 border border-white/25 text-xs font-black text-white omega-digits"
                  >
                    {m.medal === 'gold'
                      ? '🥇'
                      : m.medal === 'silver'
                        ? '🥈'
                        : m.medal === 'bronze'
                          ? '🥉'
                          : `#${m.rank}`}{' '}
                    {m.eventLabel} ({formatSwimTime(m.officialTimeSec)})
                  </span>
                ))}
              </div>
            )}
            <p className="text-xs sm:text-sm text-white/85 mt-2">
              {career.outcome === 'olympic-gold'
                ? '#1 in the Halligan Family Swimming Dynasty! From The Branches ribbons to Olympic Champion.'
                : 'Spend your Legacy Points on Halligan Perks to chase Olympic Gold next run!'}
            </p>
            {college && (
              <div className="text-xs font-bold mt-2" style={{ color: theme.accent }}>
                NCAA: #{college.rank} {college.name} • Power Pts: {powerPts} • Fam #{familyRank}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShowLegacyShop(true)}
              className="touch-btn py-3 rounded-xl border font-black text-xs uppercase tracking-wider cursor-pointer"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.accent,
                color: theme.accent,
              }}
            >
              🏆 Legacy Shop ({meta.legacyPoints} LP)
            </button>
            <button
              type="button"
              onClick={() => setShowFamilyModal(true)}
              className="touch-btn py-3 rounded-xl border border-white/25 font-black text-xs uppercase tracking-wider text-white cursor-pointer"
              style={{ backgroundColor: theme.surface }}
            >
              Family Leaderboard (#{familyRank})
            </button>
          </div>

          <div
            className="rounded-2xl border border-white/15 p-3.5"
            style={{ backgroundColor: theme.surface }}
          >
            <div className="text-[10px] font-black uppercase tracking-wider text-white/65 mb-2">
              Career Meet Log ({career.meetHistory.length} Meets)
            </div>
            <div className="space-y-1.5">
              {career.meetHistory.map((h, i) => (
                <div
                  key={`${h.meetId}-${i}`}
                  className="flex items-center justify-between text-xs border-b last:border-b-0 border-white/10 pb-1.5 last:pb-0"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-white">{h.meetName}</span>
                    <span className="text-[10px] text-white/60 ml-1.5">
                      {h.eventLabel} ({h.course})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 omega-digits">
                    <span className="text-white/80">
                      {h.rank}/{h.laneCount}
                    </span>
                    <span className="font-black" style={{ color: theme.accent }}>
                      {formatSwimTime(h.officialTimeSec)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              clearCareerStorage();
              launchFreshCareer(meta.unlockedPerks);
            }}
            className="touch-btn w-full py-3.5 rounded-2xl font-black text-base uppercase tracking-wider cursor-pointer active:scale-[0.98]"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            Start Next Career →
          </button>
        </main>
      )}

      {/* STAGE WELCOME TRANSITION SCREEN */}
      {career.screen === 'stage-transition' && career.pendingStageTransition && (
        <StageTransitionModal
          data={career.pendingStageTransition}
          onContinue={handleDismissStageTransition}
        />
      )}

      {/* MULTI-EVENT OLYMPIC SCHEDULE PICKER */}
      {career.screen === 'olympic-schedule' && (
        <OlympicScheduleModal
          career={career}
          theme={theme}
          onConfirm={handleConfirmOlympicSchedule}
        />
      )}

      {/* STORY EVENT CARD MODAL (Delayed 380ms so stat pop shines!) */}
      {career.screen === 'hub' && career.activeEvent && delayedEventVisible && (
        <EventCardModal
          event={career.activeEvent}
          theme={theme}
          onChoose={handleEventChoice}
        />
      )}

      {/* PLAYABLE DYNAMO 400 MEDLEY RELAY */}
      {career.screen === 'relay-dynamo' && (
        <RelayModal
          spec={buildDynamo400MedleyRelaySpec(career)}
          theme={theme}
          onComplete={(out) => handleRelayComplete('dynamo-400mr', out)}
        />
      )}

      {/* PLAYABLE OLYMPIC 4x100 MEDLEY RELAY FINALE (with NBC-style Walkout!) */}
      {career.screen === 'relay-olympic' &&
        (showRelayWalkout ? (
          <OlympicWalkoutModal
            config={buildOlympic4x100MedleyRelaySpec(career).leadoffConfig}
            theme={theme}
            isRelay
            onWalkOut={() => {
              setShowRelayWalkout(false);
              setWalkoutRelayDone(true);
            }}
          />
        ) : (
          <RelayModal
            spec={buildOlympic4x100MedleyRelaySpec(career)}
            theme={theme}
            onComplete={(out) => handleRelayComplete('olympic-4x100mr', out)}
          />
        ))}

      {/* BRISBANE 2032 INDIVIDUAL OLYMPIC FINAL WALKOUT */}
      {showWalkout && (
        <OlympicWalkoutModal
          config={raceStateRef.current.config}
          theme={theme}
          onWalkOut={handleWalkOutComplete}
        />
      )}

      {/* MEET RESULT MODAL */}
      {career.screen === 'meet-result' && career.lastMeetResult && (
        <RaceResultsModal
          title={career.lastMeetResult.meet.shortName}
          eventLabel={`${PLAYABLE_EVENTS[career.lastMeetResult.eventId].label} (${career.lastMeetResult.meet.course})`}
          result={career.lastMeetResult.result}
          theme={theme}
          bannerMessage={career.lastMeetResult.message}
          prDropSec={career.lastMeetResult.prDropSec}
          newCutLabel={career.lastMeetResult.newCutLabel}
          primaryButtonLabel={
            career.lastMeetResult.meet.order === 2 && !career.dynamoRelayDone
              ? 'Bonus: 400 Medley Relay →'
              : career.lastMeetResult.meet.order === 7
                ? 'Open Top 25 Recruiting →'
                : career.lastMeetResult.meet.order === 11
                  ? 'Next: Olympic Path →'
                  : career.lastMeetResult.meet.order === 12
                    ? career.lastMeetResult.qualified
                      ? 'Pick Olympic Events →'
                      : 'View Career Recap →'
                    : career.lastMeetResult.meet.order === 13
                      ? career.olympicEventIndex + 1 < career.olympicSchedule.length
                        ? 'Next Olympic Final →'
                        : !career.olympicRelayDone
                          ? 'Bonus: 4×100 Medley Relay →'
                          : 'View Career Recap →'
                      : 'Next Milestone Meet →'
          }
          onPrimaryAction={handleAdvanceAfterMeet}
        />
      )}

      {/* GEAR LOCKER MODAL */}
      {showGearModal && (
        <GearLockerModal
          unlockedGear={career.unlockedGear ?? ['dynamo-brief']}
          equippedSuitId={career.equippedSuitId ?? 'dynamo-brief'}
          theme={theme}
          onEquipSuit={handleEquipSuit}
          onClose={() => setShowGearModal(false)}
        />
      )}

      {/* ATHLETE STATS & LOG MODAL */}
      {showStatsModal && (
        <AthleteStatsModal
          career={career}
          theme={theme}
          onClose={() => setShowStatsModal(false)}
        />
      )}

      {/* FAMILY LEADERBOARD MODAL */}
      {showFamilyModal && (
        <FamilyLegacyModal
          powerPts={powerPts}
          wonOlympicGold={career.outcome === 'olympic-gold'}
          theme={theme}
          onClose={() => setShowFamilyModal(false)}
        />
      )}

      {/* LEGACY SHOP MODAL */}
      {showLegacyShop && (
        <LegacyShopModal
          meta={meta}
          theme={theme}
          onUnlockPerk={handleUnlockPerk}
          onClose={() => setShowLegacyShop(false)}
        />
      )}
    </div>
  );
}
