import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AthleteStatsModal } from './components/AthleteStatsModal';
import {
  BuildSwimmerMode,
  type BuildRaceReport,
  type DraftedCareerStats,
} from './components/BuildSwimmerMode';
import { CareerHub } from './components/CareerHub';
import { ConfettiBurst } from './components/ConfettiBurst';
import { CustomCareerModal, type CustomSwimmerProfile } from './components/CustomCareerModal';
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
import { getAchievementById } from './data/achievements';
import { TOP_25_COLLEGES, getCollegeById, isCollegeOffered } from './data/colleges';
import { getCurrentFamilyRank } from './data/familyLegacy';
import type { GearId } from './data/gear';
import { buildCareerNewspaper } from './data/headlines';
import { MUSIC_TRACKS, swimAudio, type MusicTrackId } from './engine/audio';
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
  confirmTrialsSchedule,
  createNewCareer,
  dismissStageTransition,
  equipSuit,
  finishMissedRecruiting,
  getActiveStageKey,
  getActiveTheme,
  getCurrentMeet,
  getSwimmerDisplayName,
  loadCareerFromStorage,
  recordMeetResult,
  recordOfficialVisit,
  recordRelayOutcome,
  saveCareerToStorage,
  switchPrimaryEvent,
  type CareerState,
} from './engine/sim';
import {
  TOTAL_LEGACY_PERK_LEVELS,
  awardBuildSwimmerBonus,
  computeLegacyPointsForRun,
  getTotalPerkLevels,
  isRunAlreadyAwarded,
  loadMetaProgress,
  markChristmasEndingSeen,
  markIntroSeen,
  recordBuildDraft,
  recordCompletedRun,
  recordPracticeRaceMeta,
  recordSecretBoostMeta,
  unlockAchievements,
  unlockLegacyPerk,
  type LegacyPerkId,
  type LegacyPerkLevels,
  type MetaProgress,
} from './storage/saveManager';
import { DYNAMO_THEME, useStageTheme } from './theme/stageTheme';
import { shareOrDownloadTrophyCard } from './utils/trophyCard';

type AppMode = 'title' | 'career' | 'practice' | 'build-swimmer';

type PracticeMode = 'parker' | 'pb-ghost' | 'ryan' | 'uncle-tim';

const PRACTICE_MODES: { id: PracticeMode; label: string }[] = [
  { id: 'parker', label: 'Parker W.' },
  { id: 'pb-ghost', label: '👻 PB Ghost' },
  { id: 'ryan', label: '🥊 Beat Ryan' },
  { id: 'uncle-tim', label: '🦋 Uncle Tim' },
];

const SECRET_BOOST_KEY = 'thomas_rtg_secret_boost_v1';

const PRACTICE_EVENTS: {
  id: EventStrokeProfile | '100-bk' | '50-fr';
  label: string;
  baseline: string;
}[] = [
  { id: 'backstroke', label: '200 Back', baseline: '1:58.01' },
  { id: '100-bk', label: '100 Back', baseline: '54.90' },
  { id: '50-fr', label: '50 Free ⚡', baseline: '23.45' },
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
  const [musicTrack, setMusicTrack] = useState<MusicTrackId>(() => swimAudio.getMusicTrack());
  const [secretBoost, setSecretBoost] = useState<boolean>(() => {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem(SECRET_BOOST_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [secretToast, setSecretToast] = useState<string | null>(null);
  const secretTapRef = useRef<{ count: number; lastTap: number }>({ count: 0, lastTap: 0 });

  // Modals & Intro
  const [showIntro, setShowIntro] = useState(false);
  const [introThenStartCareer, setIntroThenStartCareer] = useState(false);
  const [showFamilyModal, setShowFamilyModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showGearModal, setShowGearModal] = useState(false);
  const [showLegacyShop, setShowLegacyShop] = useState(false);
  const [showMusicModal, setShowMusicModal] = useState(false);
  const [showNewCareerConfirm, setShowNewCareerConfirm] = useState(false);
  const [showCustomCareerModal, setShowCustomCareerModal] = useState(false);
  const [pendingDraftedStats, setPendingDraftedStats] = useState<DraftedCareerStats | null>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [recapCopyStatus, setRecapCopyStatus] = useState<string | null>(null);
  const [isBrowserMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true;
    return !isStandalone;
  });
  const pendingProfileAfterIntroRef = useRef<CustomSwimmerProfile | null>(null);
  const [showAbandonRaceConfirm, setShowAbandonRaceConfirm] = useState(false);
  const [showWalkout, setShowWalkout] = useState(false);
  const [showRelayWalkout, setShowRelayWalkout] = useState(false);
  const [walkoutRelayDone, setWalkoutRelayDone] = useState(false);
  const [delayedEventVisible, setDelayedEventVisible] = useState(false);
  const [eventPopBanner, setEventPopBanner] = useState<{ id: number; text: string } | null>(null);
  const [achievementToast, setAchievementToast] = useState<string | null>(null);
  const [runPointsAwarded, setRunPointsAwarded] = useState<number | null>(null);
  const [trophyStatus, setTrophyStatus] = useState<string | null>(null);
  const [showChristmasEnding, setShowChristmasEnding] = useState(false);
  const recordedRunIdRef = useRef<number | null>(null);
  const keepPlayingBtnRef = useRef<HTMLButtonElement>(null);
  const resumeRaceBtnRef = useRef<HTMLButtonElement>(null);

  // Practice Pool state
  const [practiceEvent, setPracticeEvent] = useState<EventStrokeProfile | '100-bk' | '50-fr'>('backstroke');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('parker');
  const [practiceResult, setPracticeResult] = useState<RaceResult | null>(null);
  const [raceVersion, setRaceVersion] = useState(0);

  const raceStateRef = useRef<RaceState>(
    createRaceState(createQuickEventVariant('backstroke'))
  );

  const college = career ? getCollegeById(career.committedCollegeId) : null;
  const activeStageKey =
    mode === 'career' && career ? getActiveStageKey(career) : 'dynamo';
  const baseTheme = useStageTheme(activeStageKey, college?.theme ?? null);
  const theme = useMemo(
    () => (mode === 'career' && career ? getActiveTheme(career) : baseTheme),
    [mode, career, baseTheme]
  );

  // Sync CSS custom properties for custom Metro Atlanta school/club colors
  useEffect(() => {
    if (mode !== 'career' || !career?.swimmerProfile?.isCustom) return;
    const root = document.documentElement;
    root.style.setProperty('--stage-primary', theme.primary);
    root.style.setProperty('--stage-primary-dark', theme.primaryDark);
    root.style.setProperty('--stage-accent', theme.accent);
    root.style.setProperty('--stage-accent-text', theme.accentText);
    root.style.setProperty('--stage-bg-dark', theme.bgDark);
    root.style.setProperty('--stage-surface', theme.surface);
    root.style.setProperty('--stage-border', theme.border);
  }, [mode, career?.swimmerProfile?.isCustom, theme]);

  const toggleSecretBoost = useCallback(() => {
    setSecretBoost((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SECRET_BOOST_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      swimAudio.unlock();
      swimAudio.playFanfare(next ? 'gold' : 'cut');
      setSecretToast(
        next
          ? '⚡ HALLIGAN TURBO BOOST: ON (+8% Speed, -25% Stamina)'
          : '⚡ HALLIGAN TURBO BOOST: OFF (Authentic Balance)'
      );
      if (next) {
        setMeta((prevMeta) => {
          const { meta: nextMeta, newlyUnlocked } = recordSecretBoostMeta(prevMeta);
          if (newlyUnlocked.length > 0) {
            const def = getAchievementById(newlyUnlocked[0]);
            if (def) {
              setAchievementToast(`${def.icon} TROPHY UNLOCKED: ${def.title.toUpperCase()}!`);
            }
          }
          return nextMeta;
        });
      }
      return next;
    });
  }, []);

  const handleSecretAvatarTap = useCallback(() => {
    const now = Date.now();
    const prev = secretTapRef.current;
    const nextCount = now - prev.lastTap <= 2500 ? prev.count + 1 : 1;
    if (nextCount >= 5) {
      secretTapRef.current = { count: 0, lastTap: 0 };
      toggleSecretBoost();
    } else {
      secretTapRef.current = { count: nextCount, lastTap: now };
    }
  }, [toggleSecretBoost]);

  useEffect(() => {
    if (!secretToast) return;
    const t = setTimeout(() => setSecretToast(null), 3200);
    return () => clearTimeout(t);
  }, [secretToast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() !== 'g') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      toggleSecretBoost();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleSecretBoost]);

  useEffect(() => {
    if (career) {
      saveCareerToStorage(career);
    }
  }, [career]);

  // Delay story event popup briefly so the floating +SPEED/+PEAK pop shines first (shorter on final turn so DIVE IN isn't blocked)
  useEffect(() => {
    if (career?.screen === 'hub' && career.activeEvent) {
      setDelayedEventVisible(false);
      const delayMs = career.trainingTurnsLeft === 0 ? 140 : 320;
      const timer = setTimeout(() => setDelayedEventVisible(true), delayMs);
      return () => clearTimeout(timer);
    }
    setDelayedEventVisible(false);
  }, [career?.activeEvent?.id, career?.screen, career?.trainingTurnsLeft]);

  const anyOptionalModalOpen =
    showGearModal ||
    showStatsModal ||
    showFamilyModal ||
    showLegacyShop ||
    showMusicModal ||
    showNewCareerConfirm ||
    showCustomCareerModal ||
    showInstallModal ||
    showAbandonRaceConfirm;

  const isInActiveRace =
    mode === 'career' &&
    career !== null &&
    (career.screen === 'racing' ||
      career.screen === 'relay-dynamo' ||
      career.screen === 'relay-olympic');

  // Duck upbeat Olympic BGM smoothly during live races and evolve harmonic era across acts
  useEffect(() => {
    swimAudio.setMusicMode(isInActiveRace || mode === 'practice' ? 'race' : 'menu');
    const era =
      mode === 'career' && career
        ? career.act >= 4
          ? 'olympic'
          : career.act === 3
            ? 'ncaa'
            : 'club'
        : 'club';
    swimAudio.setMusicEra(era);
  }, [isInActiveRace, mode, career?.act]);

  const canShowHubToasts =
    mode === 'career' &&
    career !== null &&
    career.screen === 'hub' &&
    !anyOptionalModalOpen &&
    !delayedEventVisible &&
    !showWalkout &&
    !showRelayWalkout;

  // Trigger celebratory sound & auto-clear Gear Unlock Toast ONLY on Hub with no modal (B09/B30)
  useEffect(() => {
    if (canShowHubToasts && career?.pendingGearToast) {
      swimAudio.playFanfare('cut');
      const timer = setTimeout(() => {
        setCareer((prev) => (prev ? clearGearToast(prev) : prev));
      }, 3600);
      return () => clearTimeout(timer);
    }
  }, [canShowHubToasts, career?.pendingGearToast]);

  // Trigger celebratory sound & auto-clear Family Milestone Toast ONLY on Hub with no modal (B09/B30)
  useEffect(() => {
    if (canShowHubToasts && career?.pendingFamilyToast) {
      swimAudio.playFanfare(
        career.outcome === 'olympic-gold' ? 'gold' : 'family'
      );
      const timer = setTimeout(() => {
        setCareer((prev) => (prev ? clearFamilyToast(prev) : prev));
      }, 4200);
      return () => clearTimeout(timer);
    }
  }, [canShowHubToasts, career?.pendingFamilyToast, career?.outcome]);

  // Close optional modals on Escape (B23)
  useEffect(() => {
    if (!anyOptionalModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showAbandonRaceConfirm) setShowAbandonRaceConfirm(false);
      else if (showNewCareerConfirm) setShowNewCareerConfirm(false);
      else if (showGearModal) setShowGearModal(false);
      else if (showStatsModal) setShowStatsModal(false);
      else if (showFamilyModal) setShowFamilyModal(false);
      else if (showLegacyShop) setShowLegacyShop(false);
      else if (showMusicModal) setShowMusicModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    anyOptionalModalOpen,
    showAbandonRaceConfirm,
    showNewCareerConfirm,
    showGearModal,
    showStatsModal,
    showFamilyModal,
    showLegacyShop,
    showMusicModal,
  ]);

  // Reset any iOS visual viewport scroll drift on screen/mode transitions
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [mode, career?.screen]);

  // Default focus to safe choice inside confirmation dialogs (B06/B07/B23 — preventScroll avoids iOS shift!)
  useEffect(() => {
    if (showNewCareerConfirm) keepPlayingBtnRef.current?.focus({ preventScroll: true });
  }, [showNewCareerConfirm]);

  useEffect(() => {
    if (showAbandonRaceConfirm) resumeRaceBtnRef.current?.focus({ preventScroll: true });
  }, [showAbandonRaceConfirm]);

  // Record finished run into MetaProgress idempotently (B03/B19/B30)
  useEffect(() => {
    if (
      career &&
      career.screen === 'career-complete' &&
      career.outcome &&
      recordedRunIdRef.current !== career.createdAt
    ) {
      recordedRunIdRef.current = career.createdAt;
      const runId = `run-${career.createdAt}`;
      // Read-only guard: never re-award LP or replay fanfare on page reload (B03/B30)
      if (isRunAlreadyAwarded(meta, runId)) {
        const existing = meta.runHistory.find((r) => r.id === runId);
        setRunPointsAwarded(existing?.legacyPointsEarned ?? null);
        return;
      }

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
      // Tally exact multi-event Olympic Gold & total Medal counts (B19)
      const goldsEarned = career.olympicMedals.filter((m) => m.medal === 'gold').length;
      const medalsEarned = career.olympicMedals.filter((m) => m.medal !== null).length;

      const lastUnfinishedGoal =
        career.outcome === 'olympic-gold'
          ? null
          : career.outcome === 'missed-recruiting'
            ? 'Top 25 D1 Offer'
            : career.outcome === 'ncaa-finalist'
              ? 'NCAA Top-6 & Olympic Trials Berth'
              : career.outcome === 'trials-finalist' || career.outcome === 'trials-miss'
                ? career.nationalBranch === 'taiwan'
                  ? 'Team Taiwan Olympic Standard'
                  : 'Team USA Top-2 Trials Finish'
                : 'Brisbane 2032 Olympic Gold';

      setRunPointsAwarded(legacyPts);
      setMeta((prevMeta) =>
        recordCompletedRun(
          prevMeta,
          {
            id: runId,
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
            goldsEarned,
            medalsEarned,
          },
          career.bestTimesScy,
          lastUnfinishedGoal
        )
      );
      if (wonGold && !meta.seenChristmasEnding && !career.swimmerProfile?.isCustom) {
        setShowChristmasEnding(true);
      }
      if (wonGold) swimAudio.playFanfare('gold');
      else swimAudio.playFanfare('cut');
    }
  }, [career, college, meta]);

  // Freeze relay specs so parent re-renders / clearing toasts never reset live relays (B04)
  const dynamoRelayKey =
    career?.screen === 'relay-dynamo' ? `${career.createdAt}-dynamo` : null;
  const dynamoRelaySpec = useMemo(
    () => (dynamoRelayKey && career ? buildDynamo400MedleyRelaySpec(career, secretBoost) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dynamoRelayKey]
  );

  const olympicRelayKey =
    career?.screen === 'relay-olympic' ? `${career.createdAt}-olympic` : null;
  const olympicRelaySpec = useMemo(
    () => (olympicRelayKey && career ? buildOlympic4x100MedleyRelaySpec(career, secretBoost) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [olympicRelayKey]
  );

  const handleToggleMute = useCallback(() => {
    const nextMuted = swimAudio.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      swimAudio.unlock();
      swimAudio.playClick();
    }
  }, []);

  const launchFreshCareer = useCallback(
    (
      perks: LegacyPerkId[],
      perkLevels?: LegacyPerkLevels,
      swimmerProfile?: CustomSwimmerProfile | null
    ) => {
      recordedRunIdRef.current = null;
      setRunPointsAwarded(null);
      const fresh = createNewCareer(perks, perkLevels, swimmerProfile);
      setCareer(fresh);
      saveCareerToStorage(fresh);
      setMode('career');
    },
    []
  );

  const handleCustomCareerStart = useCallback(
    (profile: CustomSwimmerProfile | null) => {
      setShowCustomCareerModal(false);
      setPendingDraftedStats(null);
      clearCareerStorage();
      if ((!profile || !profile.isCustom) && !meta.seenIntro) {
        pendingProfileAfterIntroRef.current = profile;
        setIntroThenStartCareer(true);
        setShowIntro(true);
      } else {
        launchFreshCareer(meta.unlockedPerks, meta.perkLevels, profile);
      }
    },
    [meta.seenIntro, meta.unlockedPerks, meta.perkLevels, launchFreshCareer]
  );

  const proceedStartNewCareer = useCallback(() => {
    setShowNewCareerConfirm(false);
    setPendingDraftedStats(null);
    setShowCustomCareerModal(true);
  }, []);

  const handleStartNewCareerClick = useCallback(() => {
    swimAudio.unlock();
    swimAudio.playClick();
    // Protect unfinished saved career behind a confirmation dialog (B07)
    if (career && career.screen !== 'career-complete') {
      setShowNewCareerConfirm(true);
      return;
    }
    proceedStartNewCareer();
  }, [career, proceedStartNewCareer]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setMeta((prev) => {
      const seen = markIntroSeen(prev);
      const { meta: nextMeta, newlyUnlocked } = unlockAchievements(seen, ['christmas-spirit']);
      if (newlyUnlocked.length > 0) {
        const def = getAchievementById(newlyUnlocked[0]);
        if (def) {
          setAchievementToast(`${def.icon} TROPHY UNLOCKED: ${def.title.toUpperCase()}!`);
        }
      }
      return nextMeta;
    });
    if (introThenStartCareer) {
      setIntroThenStartCareer(false);
      const profile = pendingProfileAfterIntroRef.current;
      pendingProfileAfterIntroRef.current = null;
      launchFreshCareer(meta.unlockedPerks, meta.perkLevels, profile);
    }
  }, [introThenStartCareer, launchFreshCareer, meta.unlockedPerks, meta.perkLevels]);

  const continueSavedCareer = useCallback(() => {
    if (!career) return;
    swimAudio.unlock();
    swimAudio.playClick();
    if (career.screen === 'racing') {
      setCareer({ ...career, screen: 'hub' });
    }
    setMode('career');
  }, [career]);

  // V15: Track & celebrate all 45 Career Mode achievements + cross-mode Century Club triggers
  useEffect(() => {
    if (!career) return;
    const earned: string[] = [];
    const pts = Math.max(computePowerPoints(career), career.bestFamilyPowerPts ?? 0);
    const offeredCount = TOP_25_COLLEGES.filter((c) => isCollegeOffered(c, pts, career.gpa)).length;
    const winsCount = career.meetHistory.filter((h) => h.rank === 1).length;
    const rivalWinsCount = career.meetHistory.filter((h) => h.beatMainRival).length;
    const famRank = getCurrentFamilyRank(pts, career.outcome === 'olympic-gold');
    const medalsCount = career.olympicMedals.filter((m) => m.medal !== null).length;

    // Original 12
    if (career.meetHistory.some((h) => h.meetId === 'woodie-b-malone' && h.rank === 1)) {
      earned.push('swimmer-of-the-week');
    }
    if (career.dynamoRelayDone && career.log.some((l) => l.text.includes('Dynamo avenged SwimAtlanta'))) {
      earned.push('avenged-028');
    }
    if ((career.bestTimesScy['200-bk'] ?? 999) <= 115.99) earned.push('aaaa-club');
    if (career.meetHistory.some((h) => h.meetId === 'ghsa-state' && h.rank === 1)) {
      earned.push('king-of-dekalb');
    }
    if (offeredCount >= 10) earned.push('blue-chip-recruit');
    if (career.gpa >= 3.9) earned.push('academic-all-american');
    if (career.passedFamilyIds.includes('ryan-halligan')) earned.push('beat-ryan');
    if (career.lastMeetResult && career.lastMeetResult.meet.course && career.lastMeetResult.result) {
      const res = career.lastMeetResult.result;
      const is200 = PLAYABLE_EVENTS[career.lastMeetResult.eventId].distanceYards === 200;
      const totalTurns = res.tracker.turnsGold + res.tracker.turnsGood + res.tracker.turnsMiss;
      if (is200 && totalTurns >= 3 && res.tracker.turnsGold === totalTurns) {
        earned.push('perfect-walls');
      }
      if (is200 && res.rank === 1 && res.splits.length >= 4) {
        const frontH = Math.round((res.splits[0].splitSec + res.splits[1].splitSec) * 100);
        const backH = Math.round((res.splits[2].splitSec + res.splits[3].splitSec) * 100);
        if (backH < frontH) earned.push('negative-split-master');
      }
    }
    if (career.outcome === 'olympic-gold' && career.nationalBranch === 'taiwan') {
      earned.push('underdog-legend');
    }
    if (medalsCount >= 2) earned.push('multi-event-monster');
    if (career.outcome === 'olympic-gold') earned.push('dynasty-1');

    // 33 New Career Mode Achievements
    if (career.meetHistory.length >= 1) earned.push('first-dive');
    if (career.act >= 2) earned.push('act-2-wildcat');
    if (career.act >= 3 && career.committedCollegeId) earned.push('act-3-collegian');
    if (career.act >= 4) earned.push('act-4-olympian');
    if (winsCount >= 3) earned.push('dynamo-champ');
    if (winsCount >= 6) earned.push('meet-sweeper');
    if (winsCount >= 10) earned.push('unstoppable-season');
    if (rivalWinsCount >= 3) earned.push('rival-crusher');
    if (career.meetHistory.some((h) => h.meetId === 'ncaa-d1' && h.rank === 1)) {
      earned.push('ncaa-champion');
    }
    if ((career.qualifiedOlympicEvents?.length ?? 0) >= 1) earned.push('trials-qualifier');
    if (career.outcome === 'olympic-gold' && career.nationalBranch === 'usa') {
      earned.push('usa-gold-eagle');
    }
    if (career.olympicRelayDone) earned.push('olympic-relay-hero');
    if (career.speed >= 80) earned.push('speed-demon-80');
    if (career.speed >= 95) earned.push('speed-god-95');
    if (career.endurance >= 80) earned.push('iron-lungs-80');
    if (career.endurance >= 95) earned.push('iron-lungs-95');
    if (career.underwaters >= 80) earned.push('dolphin-king-80');
    if (career.underwaters >= 95) earned.push('dolphin-king-95');
    if (career.composure >= 80) earned.push('ice-veins-80');
    if (career.gpa >= 4.0) earned.push('valedictorian-40');
    if (pts >= 800) earned.push('power-800');
    if (pts >= 900) earned.push('power-900');
    if ((career.unlockedGear?.length ?? 0) >= 3) earned.push('gear-collector');
    if ((career.visitedCollegeIds?.length ?? 0) >= 1) earned.push('campus-tourist');
    if (offeredCount >= 20) earned.push('full-ride-sweep');
    if (career.committedCollegeId === 'georgia-tech') earned.push('gt-yellow-jacket');
    if (famRank <= 5) earned.push('family-top-5');
    if (famRank <= 3) earned.push('family-top-3');
    if ((career.bestTimesScy['200-bk'] ?? 999) < 110.0) earned.push('sub-150-back');
    if ((career.bestTimesScy['200-bk'] ?? 999) < 102.0) earned.push('sub-142-back');
    if ((career.bestTimesScy['100-bk'] ?? 999) < 50.0) earned.push('sub-50-back');
    if ((career.bestTimesScy['50-fr'] ?? 999) < 21.0) earned.push('sub-21-sprint');
    if (medalsCount >= 3) earned.push('olympic-triple-crown');

    if (earned.length === 0) return;
    setMeta((prev) => {
      const { meta: nextMeta, newlyUnlocked } = unlockAchievements(prev, earned);
      if (newlyUnlocked.length > 0) {
        const def = getAchievementById(newlyUnlocked[0]);
        if (def) {
          const extra = newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1} more)` : '';
          setAchievementToast(`${def.icon} TROPHY UNLOCKED: ${def.title.toUpperCase()}!${extra}`);
        }
      }
      return nextMeta;
    });
  }, [career]);

  useEffect(() => {
    if (!achievementToast) return;
    const t = setTimeout(() => setAchievementToast(null), 3800);
    return () => clearTimeout(t);
  }, [achievementToast]);

  const startPracticeRace = useCallback(
    (evId: EventStrokeProfile | '100-bk' | '50-fr', pMode: PracticeMode = practiceMode) => {
      swimAudio.unlock();
      const resolvedEvent: EventStrokeProfile | '100-bk' | '50-fr' =
        pMode === 'uncle-tim' ? 'butterfly' : evId;
      setPracticeEvent(resolvedEvent);
      setPracticeMode(pMode);
      setPracticeResult(null);

      const cfg = createQuickEventVariant(resolvedEvent);
      cfg.seed = 20261218 + Math.floor(Date.now() % 10000);
      cfg.secretBoost = secretBoost;

      const evIdMap: Record<EventStrokeProfile | '100-bk' | '50-fr', PlayableEventId> = {
        backstroke: '200-bk',
        '100-bk': '100-bk',
        '50-fr': '50-fr',
        freestyle: '200-fr',
        butterfly: '200-fl',
        im: '200-im',
      };
      const prEvId = evIdMap[resolvedEvent];

      if (pMode === 'pb-ghost') {
        const savedPr =
          meta.allTimePRsScy[prEvId] ??
          career?.bestTimesScy[prEvId] ??
          PLAYABLE_EVENTS[prEvId].baselineScySec;
        cfg.title = 'Race Your PB Ghost';
        cfg.recordLine = { label: 'PB', targetTimeSec: savedPr };
        cfg.rivals = [
          {
            id: 'pb-ghost',
            name: 'Your PB Ghost',
            shortName: 'PB Ghost',
            team: 'PB',
            capColor: '#FACC15',
            suitColor: '#FDE047',
            targetTimeSec: savedPr,
            pacing: 'even',
            laneNumber: 3,
            isMainRival: true,
            isGhost: true,
          },
          ...cfg.rivals.filter((r) => r.laneNumber !== 3).map((r) => ({ ...r, isMainRival: false })),
        ];
      } else if (pMode === 'ryan') {
        const ryanTarget = Number((PLAYABLE_EVENTS[prEvId].baselineScySec - 1.9).toFixed(2));
        cfg.title = 'Halligan Duel: vs. Ryan';
        cfg.recordLine = { label: 'RYAN', targetTimeSec: ryanTarget };
        cfg.rivals = [
          {
            id: 'ryan-halligan',
            name: 'Ryan Halligan',
            shortName: 'Ryan H.',
            team: 'FAM',
            capColor: '#38BDF8',
            suitColor: '#0F172A',
            targetTimeSec: ryanTarget,
            pacing: 'negative',
            laneNumber: 3,
            isMainRival: true,
          },
          ...cfg.rivals.filter((r) => r.laneNumber !== 3).map((r) => ({ ...r, isMainRival: false })),
        ];
      } else if (pMode === 'uncle-tim') {
        cfg.title = "Uncle Tim's Trials 200 Fly";
        cfg.subtitle = 'Georgia Tech • Olympic Trials Showdown';
        cfg.isOlympicArena = true;
        cfg.recordLine = { label: 'TRIALS', targetTimeSec: 121.4 };
        cfg.rivals = [
          {
            id: 'uncle-tim',
            name: 'Uncle Tim',
            shortName: 'Uncle Tim',
            team: 'GT',
            capColor: '#B3A369',
            suitColor: '#003057',
            targetTimeSec: 121.4,
            pacing: 'even',
            laneNumber: 3,
            isMainRival: true,
          },
          ...cfg.rivals.filter((r) => r.laneNumber !== 3).map((r) => ({ ...r, isMainRival: false })),
        ];
      } else {
        const aaaaTarget =
          prEvId === '200-bk' ? 115.99 : PLAYABLE_EVENTS[prEvId].baselineScySec - 2.0;
        cfg.recordLine = { label: prEvId === '200-bk' ? 'AAAA' : 'CUT', targetTimeSec: aaaaTarget };
      }

      raceStateRef.current = createRaceState(cfg);
      setRaceVersion((v) => v + 1);
      setMode('practice');
    },
    [practiceMode, meta.allTimePRsScy, career?.bestTimesScy, secretBoost]
  );

  const handleLaunchCareerMeet = useCallback(() => {
    if (!career) return;
    // If a story event card is pending, reveal it immediately rather than ignoring the tap (V11)
    if (career.activeEvent !== null) {
      setDelayedEventVisible(true);
      return;
    }
    swimAudio.unlock();
    const cfg = buildRaceConfigForMeet(career, secretBoost);
    raceStateRef.current = createRaceState(cfg);
    setRaceVersion((v) => v + 1);
    if (career.meetOrder === 13) {
      setShowWalkout(true);
      return;
    }
    setCareer((prev) =>
      prev && prev.activeEvent === null ? { ...prev, screen: 'racing' } : prev
    );
  }, [career, secretBoost]);

  const handleWalkOutComplete = useCallback(() => {
    setShowWalkout(false);
    setCareer((prev) => (prev ? { ...prev, screen: 'racing' } : prev));
  }, []);

  const handleRaceFinish = useCallback(
    (finishedState: RaceState) => {
      if (!finishedState.result) return;
      if (mode === 'practice') {
        setPracticeResult(finishedState.result);
        const evIdMap: Record<EventStrokeProfile | '100-bk' | '50-fr', PlayableEventId> = {
          backstroke: '200-bk',
          '100-bk': '100-bk',
          '50-fr': '50-fr',
          freestyle: '200-fr',
          butterfly: '200-fl',
          im: '200-im',
        };
        setMeta((prev) => {
          const { meta: nextMeta, newlyUnlocked } = recordPracticeRaceMeta(prev, evIdMap[practiceEvent]);
          if (newlyUnlocked.length > 0) {
            const def = getAchievementById(newlyUnlocked[0]);
            if (def) {
              setAchievementToast(`${def.icon} TROPHY UNLOCKED: ${def.title.toUpperCase()}!`);
            }
          }
          return nextMeta;
        });
        return;
      }
      setCareer((prev) => (prev ? recordMeetResult(prev, finishedState.result!) : prev));
    },
    [mode, practiceEvent]
  );

  const handleTraining = useCallback((focus: TrainingFocusId) => {
    swimAudio.unlock();
    swimAudio.playClick();
    setCareer((prev) => (prev ? applyTrainingTurn(prev, focus) : prev));
  }, []);

  // W09: Flash crisp 1-line punchline in the floating stat-pop space after choosing a story event
  const handleEventChoice = useCallback(
    (choiceIndex: number) => {
      const activeEv = career?.activeEvent;
      if (activeEv) {
        const ch = activeEv.choices[choiceIndex] ?? activeEv.choices[0];
        if (ch?.effect?.resultText) {
          setEventPopBanner({ id: Date.now(), text: `${activeEv.icon} ${ch.effect.resultText}` });
          setTimeout(() => setEventPopBanner(null), 2600);
        }
      }
      setCareer((prev) => (prev ? applyEventChoice(prev, choiceIndex) : prev));
    },
    [career?.activeEvent]
  );

  // W20: Read-only Practice Pool launch seeded to exact Trials qualifying time (never alters save/LP!)
  const handlePracticeTrialsRace = useCallback(() => {
    if (!career?.lastMeetResult) return;
    swimAudio.unlock();
    const last = career.lastMeetResult;
    const cutoffSec =
      career.nationalBranch === 'taiwan' && last.taiwanStandardSec
        ? last.taiwanStandardSec
        : (last.result.standings[1]?.officialTimeSec ?? last.result.officialTimeSec - 0.5);
    const evMap: Record<PlayableEventId, EventStrokeProfile | '100-bk' | '50-fr'> = {
      '200-bk': 'backstroke',
      '100-bk': '100-bk',
      '50-fr': '50-fr',
      '200-fr': 'freestyle',
      '200-fl': 'butterfly',
      '200-im': 'im',
    };
    const evKey = evMap[last.eventId];
    const cfg = createQuickEventVariant(evKey);
    cfg.title = `${last.meet.shortName} (Practice)`;
    cfg.eventLabel = `${PLAYABLE_EVENTS[last.eventId].label} (${last.meet.course})`;
    cfg.poolCourse = last.meet.course;
    cfg.playerTargetTimeSec = Number(cutoffSec.toFixed(2));
    cfg.secretBoost = secretBoost;
    cfg.rivals = cfg.rivals.map((r, i) => ({
      ...r,
      targetTimeSec: Number((cutoffSec + (i === 0 ? 0 : (i - 1) * 0.45)).toFixed(2)),
    }));
    raceStateRef.current = createRaceState(cfg);
    setPracticeEvent(evKey);
    setPracticeResult(null);
    setRaceVersion((v) => v + 1);
    setMode('practice');
  }, [career?.lastMeetResult, secretBoost]);

  const handleSwitchEvent = useCallback((evId: PlayableEventId) => {
    if (career?.activeEvent !== null && career?.activeEvent !== undefined) return;
    swimAudio.unlock();
    swimAudio.playClick();
    setCareer((prev) => (prev ? switchPrimaryEvent(prev, evId) : prev));
  }, [career?.activeEvent]);

  const handleOfficialVisit = useCallback((collegeId: string) => {
    setCareer((prev) => (prev ? recordOfficialVisit(prev, collegeId) : prev));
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

  const handleConfirmTrialsSchedule = useCallback((events: PlayableEventId[]) => {
    swimAudio.unlock();
    swimAudio.playFanfare('cut');
    setCareer((prev) => (prev ? confirmTrialsSchedule(prev, events) : prev));
  }, []);

  const handleMissedRecruiting = useCallback(() => {
    setCareer((prev) => (prev ? finishMissedRecruiting(prev) : prev));
  }, []);

  const handleDismissStageTransition = useCallback(() => {
    setCareer((prev) => (prev ? dismissStageTransition(prev) : prev));
  }, []);

  const handleAdvanceAfterMeet = useCallback(() => {
    swimAudio.unlock();
    swimAudio.playClick();
    setShowWalkout(false);
    setShowRelayWalkout(false);
    setWalkoutRelayDone(false);
    setShowAbandonRaceConfirm(false);
    setCareer((prev) => (prev ? advanceAfterMeet(prev) : prev));
  }, []);

  const handleUnlockPerk = useCallback((perkId: LegacyPerkId) => {
    setMeta((prev) => {
      const afterPerk = unlockLegacyPerk(prev, perkId);
      const { meta: nextMeta, newlyUnlocked } = unlockAchievements(afterPerk, []);
      if (newlyUnlocked.length > 0) {
        const def = getAchievementById(newlyUnlocked[0]);
        if (def) {
          const extra = newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1} more)` : '';
          setAchievementToast(`${def.icon} TROPHY UNLOCKED: ${def.title.toUpperCase()}!${extra}`);
        }
      }
      return nextMeta;
    });
  }, []);

  const handleBuildDraftComplete = useCallback((earnedIds: string[]) => {
    setMeta((prev) => {
      const { meta: nextMeta, newlyUnlocked } = recordBuildDraft(prev, earnedIds);
      if (newlyUnlocked.length > 0) {
        const def = getAchievementById(newlyUnlocked[0]);
        if (def) {
          const extra = newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1} more)` : '';
          setAchievementToast(`${def.icon} TROPHY UNLOCKED: ${def.title.toUpperCase()}!${extra}`);
        }
      }
      return nextMeta;
    });
  }, []);

  const handleAwardBuildLp = useCallback(
    (amount: number, buildScore: number, raceInfo: BuildRaceReport) => {
      setMeta((prev) => {
        const { meta: nextMeta, newlyUnlocked } = awardBuildSwimmerBonus(
          prev,
          amount,
          buildScore,
          raceInfo
        );
        if (newlyUnlocked.length > 0) {
          const def = getAchievementById(newlyUnlocked[0]);
          if (def) {
            const extra = newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1} more)` : '';
            setAchievementToast(`${def.icon} TROPHY UNLOCKED: ${def.title.toUpperCase()}!${extra}`);
          }
        }
        return nextMeta;
      });
    },
    []
  );

  const handleSelectMusicTrack = useCallback((track: MusicTrackId) => {
    swimAudio.unlock();
    if (track !== 'off' && swimAudio.isMuted()) {
      swimAudio.setMuted(false);
      setMuted(false);
    }
    swimAudio.setMusicTrack(track);
    setMusicTrack(track);
    swimAudio.playClick();
  }, []);

  const MusicButton = (
    <button
      type="button"
      onClick={() => {
        swimAudio.unlock();
        swimAudio.playClick();
        setShowMusicModal(true);
      }}
      aria-label="Choose Music Track"
      className="touch-btn min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] rounded-lg bg-black/40 border border-white/20 flex items-center justify-center text-sm cursor-pointer shrink-0"
      title="Choose Music Track"
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13M9 9l12-2" />
        <ellipse cx="6" cy="18" rx="3" ry="2.5" /><ellipse cx="18" cy="16" rx="3" ry="2.5" />
      </svg>
    </button>
  );

  const MuteButton = (
    <button
      type="button"
      onClick={handleToggleMute}
      aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
      className="touch-btn min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] rounded-lg bg-black/40 border border-white/20 flex items-center justify-center text-sm cursor-pointer shrink-0"
      title={muted ? 'Sound Off' : 'Sound On'}
    >
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M3 9h4l5-5v16l-5-5H3z" />
        {muted ? <path d="M16 9l6 6m0-6l-6 6" /> : <path d="M16 8q4 4 0 8m3-11q6 7 0 14" />}
      </svg>
    </button>
  );

  const MusicPickerModal = showMusicModal ? (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/82 backdrop-blur-sm px-4 safe-top safe-bottom"
      onClick={() => setShowMusicModal(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Soundtrack & Audio"
        className="w-full max-w-sm max-h-full overflow-y-auto rounded-2xl border-2 p-4 shadow-2xl space-y-3"
        style={{ backgroundColor: theme.bgDark, borderColor: theme.accent }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <div
              className="text-[10px] font-black uppercase tracking-[0.22em]"
              style={{ color: theme.accent }}
            >
              Pool Deck Jukebox
            </div>
            <h3 className="text-lg font-black text-white">Soundtrack &amp; Audio</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowMusicModal(false)}
            className="touch-btn px-2.5 py-1 rounded-lg bg-white/10 text-xs font-black text-white/85 cursor-pointer"
          >
            Done
          </button>
        </div>

        <div className="space-y-1.5">
          {MUSIC_TRACKS.map((t) => {
            const active = musicTrack === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectMusicTrack(t.id)}
                className="touch-btn w-full rounded-xl border-2 p-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer active:scale-[0.98] transition-transform"
                style={
                  active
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
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xl shrink-0">{t.icon}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-white truncate">{t.name}</div>
                    <div className="text-[10px] font-semibold text-white/65 truncate">{t.vibe}</div>
                  </div>
                </div>
                {active && (
                  <span
                    className="shrink-0 px-2 py-0.5 rounded-full text-[9px] font-black uppercase"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    Active
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          className="touch-btn w-full py-2.5 rounded-xl border border-white/20 bg-black/45 text-xs font-black uppercase tracking-wider text-white cursor-pointer"
        >
          {muted ? '🔇 All Sound Muted — Tap to Unmute' : '🔊 All Sound On — Tap to Mute Everything'}
        </button>
      </div>
    </div>
  ) : null;

  const CustomCareerModalEl = showCustomCareerModal ? (
    <CustomCareerModal
      initialDraftedStats={pendingDraftedStats}
      onStartCareer={handleCustomCareerStart}
      onClose={() => {
        setShowCustomCareerModal(false);
        setPendingDraftedStats(null);
      }}
    />
  ) : null;

  const InstallAppModalEl =
    isBrowserMode && showInstallModal ? (
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/84 backdrop-blur-sm px-4 safe-top safe-bottom"
        onClick={() => setShowInstallModal(false)}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install as App"
          className="w-full max-w-sm rounded-2xl border-2 border-[#D6E800] bg-[#061812] p-5 shadow-2xl space-y-3.5 text-left"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-black uppercase tracking-[0.22em] text-[#D6E800]">
                Free Home Screen App
              </div>
              <h3 className="text-lg font-black text-white">Install Road to Gold</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowInstallModal(false)}
              className="touch-btn px-2.5 py-1 rounded-lg bg-white/10 text-xs font-black text-white/85 cursor-pointer"
            >
              Done
            </button>
          </div>
          <p className="text-xs text-white/80 leading-relaxed">
            Play full-screen with offline saves, no browser bar, and instant icon launch — completely free!
          </p>
          <div className="rounded-xl border border-white/15 bg-black/40 p-3 space-y-2 text-xs text-white/90">
            <div className="font-black text-[#D6E800] text-[11px] uppercase tracking-wider">
              iPhone / iPad (Safari)
            </div>
            <ol className="list-decimal list-inside space-y-1 text-[11px] text-white/85">
              <li>
                Tap the <strong className="text-white">Share</strong> button (square with arrow) at the bottom of Safari.
              </li>
              <li>
                Scroll down and tap <strong className="text-white">Add to Home Screen</strong> → <strong className="text-white">Add</strong>.
              </li>
            </ol>
          </div>
          <div className="rounded-xl border border-white/15 bg-black/40 p-3 space-y-2 text-xs text-white/90">
            <div className="font-black text-sky-300 text-[11px] uppercase tracking-wider">
              Android (Chrome)
            </div>
            <ol className="list-decimal list-inside space-y-1 text-[11px] text-white/85">
              <li>
                Tap the <strong className="text-white">⋮ menu</strong> in the top-right corner of Chrome.
              </li>
              <li>
                Tap <strong className="text-white">Add to Home screen</strong> or <strong className="text-white">Install app</strong>.
              </li>
            </ol>
          </div>
          <button
            type="button"
            onClick={() => setShowInstallModal(false)}
            className="touch-btn w-full py-2.5 rounded-xl bg-[#D6E800] text-[#04381D] font-black text-xs uppercase tracking-wider cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    ) : null;

  // ===================== INTRO STORYBOARD =====================
  if (showIntro) {
    return <IntroSequence onComplete={handleIntroComplete} />;
  }

  // ===================== TITLE SCREEN =====================
  if (mode === 'title') {
    const savedMeet = career ? getCurrentMeet(career) : null;
    return (
      <div
        className="relative overflow-hidden h-[100dvh] w-full flex flex-col justify-between px-4 py-5 safe-top safe-bottom"
        style={{
          background: `radial-gradient(circle at top, #009A4438, ${DYNAMO_THEME.bgDark} 62%)`,
        }}
      >
        {/* V8: Low-opacity atmospheric Thomas backdrop + vignette + calm water-caustic shimmer */}
        <img
          src="./assets/intro/intro-mcauley.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[50%_28%] opacity-[0.11] scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 24%, rgba(5,22,16,0.35), rgba(5,22,16,0.88) 72%, rgba(3,12,9,0.97) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="animate-caustic-drift pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[560px] h-[420px] rounded-full blur-3xl opacity-30"
          style={{
            background:
              'radial-gradient(ellipse at 40% 40%, rgba(56,189,248,0.34), rgba(0,154,68,0.28) 48%, transparent 76%)',
          }}
        />
        <div
          className="relative z-10 flex min-h-0 flex-col justify-between flex-1 overflow-y-auto no-scrollbar [&>*]:shrink-0"
          inert={showLegacyShop || showNewCareerConfirm || showMusicModal || showCustomCareerModal || showInstallModal}
        >
        <div className="max-w-md mx-auto w-full flex flex-wrap items-center justify-between gap-y-1">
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
            {MusicButton}
            {MuteButton}
          </div>
        </div>

        <div className="max-w-md mx-auto w-full my-auto flex flex-col items-center text-center gap-4 py-4">
          <div className="relative cursor-pointer select-none" onClick={handleSecretAvatarTap}>
            <div className="absolute -inset-2 rounded-full bg-[#D6E800]/20 blur-xl" />
            <PortraitAvatar
              portraitKey="dynamo"
              alt="Thomas Halligan - Road to Gold"
              borderColor={secretBoost ? '#FACC15' : '#D6E800'}
              className="relative w-32 h-32 sm:w-36 sm:h-36 shadow-2xl"
            />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#D6E800] text-[#062C1B] border-2 border-[#063621] py-0.5 px-3 text-[10px] tracking-widest font-black">
              {secretBoost ? '⚡ LANE 04' : 'LANE 04'}
            </span>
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
              {career && career.screen !== 'career-complete' && savedMeet
                ? `Welcome back, ${getSwimmerDisplayName(career).split(/\s+/)[0]}! Next up: ${savedMeet.shortName} (Age ${career.age}). Let's chase Brisbane 2032!`
                : meta.totalRuns > 0
                  ? meta.goldWins > 0
                    ? `Best Finish: Olympic Gold Champion (${meta.goldWins} Gold${meta.goldWins === 1 ? '' : 's'}). Ready for another dynasty run?`
                    : `Best Family Rank: #${meta.highestFamilyRank} • ${meta.totalRuns} run${meta.totalRuns === 1 ? '' : 's'} logged. Can you capture Brisbane 2032 Gold?`
                  : "Play Thomas's authentic career or create your own Metro Atlanta swimmer. Brisbane 2032 awaits."}
            </p>
            {(!career || career.screen === 'career-complete') && meta.lastUnfinishedGoal && (
              <div className="inline-block mt-2.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/50 text-[10px] font-black uppercase tracking-wider text-amber-200">
                🎯 NEXT GOAL: {meta.lastUnfinishedGoal}
              </div>
            )}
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
                  {getSwimmerDisplayName(career)} • Act {career.act} • Age {career.age} • {savedMeet.shortName}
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

            {/* W19: Read-only Last Career keepsake button so Thomas can revisit his medal card anytime! */}
            {career && career.screen === 'career-complete' && (
              <button
                type="button"
                onClick={() => {
                  swimAudio.unlock();
                  swimAudio.playClick();
                  setMode('career');
                }}
                className="touch-btn w-full py-3 px-4 rounded-2xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/70 text-amber-200 font-black text-sm uppercase tracking-wider active:scale-[0.98] cursor-pointer transition-transform"
              >
                🏅 Last Career ({career.outcome === 'olympic-gold' ? 'Olympic Gold!' : career.outcome === 'olympic-podium' ? 'Medalist' : 'Recap'})
              </button>
            )}

            <button
              type="button"
              onClick={() => startPracticeRace('backstroke')}
              className="touch-btn w-full py-3 px-4 rounded-2xl bg-[#082017] hover:bg-[#0d3023] border border-[#D6E800]/35 text-[#D6E800] font-black text-sm uppercase tracking-wider active:scale-[0.98] cursor-pointer transition-transform"
            >
              Practice Pool · Quick Race
            </button>

            <button
              type="button"
              onClick={() => {
                swimAudio.unlock();
                swimAudio.playClick();
                setMode('build-swimmer');
              }}
              className="touch-btn w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#0A3161] to-[#124585] hover:from-[#0e3e7a] hover:to-[#1755a3] border border-amber-300/65 text-amber-200 font-black text-sm uppercase tracking-wider active:scale-[0.98] cursor-pointer transition-transform shadow-[0_0_18px_rgba(250,204,21,0.18)]"
            >
              🧬 Build a Swimmer · Legend Draft
            </button>

            {isBrowserMode && (
              <button
                type="button"
                onClick={() => {
                  swimAudio.unlock();
                  swimAudio.playClick();
                  setShowInstallModal(true);
                }}
                className="touch-btn w-full py-2.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/25 text-white/90 font-black text-xs uppercase tracking-wider active:scale-[0.98] cursor-pointer transition-transform"
              >
                📲 Install as App (Free)
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-emerald-300/65">
            <span>Runs: {meta.totalRuns}</span>
            <span>•</span>
            <span>Golds: {meta.goldWins}</span>
            <span>•</span>
            <span>Upgrades: {getTotalPerkLevels(meta)}/{TOTAL_LEGACY_PERK_LEVELS}</span>
          </div>
        </div>

        <footer className="text-center text-[10px] font-semibold text-emerald-100/75">
          Merry Christmas, Thomas • From Ryan, 2026
        </footer>
        </div>

        {/* Confirm overwriting unfinished saved career (B07) */}
        {showNewCareerConfirm && career && savedMeet && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm px-4 safe-top safe-bottom [&>div]:max-h-full [&>div]:overflow-y-auto">
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Replace saved career?"
              className="w-full max-w-sm rounded-2xl border-2 border-[#D6E800] bg-[#061812] p-5 shadow-2xl space-y-3 text-center"
            >
              <div className="text-[10px] font-black uppercase tracking-[0.22em] text-[#D6E800]">
                Unfinished Career Found
              </div>
              <h3 className="text-xl font-black text-white">
                Replace Saved Career?
              </h3>
              <div className="rounded-xl border border-white/15 bg-black/35 p-3 text-xs text-white/85 space-y-1">
                <div className="font-black text-[#D6E800]">
                  {getSwimmerDisplayName(career)} • Act {career.act} • Age {career.age}
                </div>
                <div>{college ? `#${college.rank} ${college.name}` : theme.name}</div>
                <div className="text-white/70">Next Meet: {savedMeet.shortName}</div>
              </div>
              <p className="text-[11px] text-white/70">
                Starting a new career will erase this unfinished run. Your Legacy Points and Perks are safe!
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  ref={keepPlayingBtnRef}
                  type="button"
                  onClick={() => setShowNewCareerConfirm(false)}
                  className="touch-btn w-full py-3 rounded-xl bg-[#D6E800] text-[#04381D] font-black text-sm uppercase tracking-wider cursor-pointer"
                >
                  Keep Playing
                </button>
                <button
                  type="button"
                  onClick={proceedStartNewCareer}
                  className="touch-btn w-full py-2.5 rounded-xl bg-rose-950/70 border border-rose-400/50 text-rose-200 font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  Start New Career
                </button>
              </div>
            </div>
          </div>
        )}

        {secretToast && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[80] safe-bottom px-4 py-2 rounded-2xl border-2 border-amber-300 bg-[#05070A] shadow-[0_0_24px_rgba(250,204,21,0.5)] text-xs font-black tracking-wide text-amber-200 text-center pointer-events-none">
            {secretToast}
          </div>
        )}
        {showLegacyShop && (
          <LegacyShopModal
            meta={meta}
            theme={DYNAMO_THEME}
            onUnlockPerk={handleUnlockPerk}
            onClose={() => setShowLegacyShop(false)}
          />
        )}
        {CustomCareerModalEl}
        {InstallAppModalEl}
        {MusicPickerModal}
      </div>
    );
  }

  // ===================== BUILD A SWIMMER MODE =====================
  if (mode === 'build-swimmer') {
    return (
      <>
        <BuildSwimmerMode
          theme={DYNAMO_THEME}
          bestBuildOvr={meta.bestBuildOvr ?? 0}
          secretBoost={secretBoost}
          musicButton={MusicButton}
          muteButton={MuteButton}
          onDraftComplete={handleBuildDraftComplete}
          onAwardLp={handleAwardBuildLp}
          onStartCareerWithBuild={(drafted) => {
            swimAudio.unlock();
            swimAudio.playClick();
            setPendingDraftedStats(drafted);
            setShowCustomCareerModal(true);
          }}
          onExit={() => setMode('title')}
        />
        {achievementToast && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[80] safe-bottom px-4 py-2 rounded-2xl border-2 border-amber-300 bg-[#05070A] shadow-[0_0_24px_rgba(250,204,21,0.45)] text-xs font-black tracking-wide text-amber-200 text-center pointer-events-none">
            {achievementToast}
          </div>
        )}
        {CustomCareerModalEl}
        {MusicPickerModal}
      </>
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
              <div className="cursor-pointer select-none shrink-0" onClick={handleSecretAvatarTap}>
                <PortraitAvatar
                  portraitKey="dynamo"
                  alt="Thomas Halligan"
                  borderColor={secretBoost ? '#FACC15' : theme.accent}
                  className="w-9 h-9"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-black text-white truncate">
                  PRACTICE <span style={{ color: theme.accent }}>POOL</span>
                </h1>
                <div
                  className="text-[10px] font-bold uppercase tracking-wider truncate opacity-90"
                  style={{ color: theme.accent }}
                >
                  {practiceMode === 'pb-ghost'
                    ? 'Ghost Mode • Race Your Saved PB'
                    : practiceMode === 'ryan'
                      ? 'Family Challenge • vs. Ryan Halligan'
                      : practiceMode === 'uncle-tim'
                        ? 'Trials Classic • vs. Uncle Tim (GT)'
                        : 'Pure Sprinter Controls • vs Parker Wheeler'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {MusicButton}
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

          {/* V7: Opponent / Mode Pill Row (Parker | PB Ghost | Beat Ryan | Uncle Tim) */}
          <div className="max-w-4xl mx-auto mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {PRACTICE_MODES.map((m) => {
              const active = m.id === practiceMode;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => startPracticeRace(practiceEvent, m.id)}
                  className="touch-btn shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide cursor-pointer border"
                  style={
                    active
                      ? {
                          backgroundColor: '#FACC15',
                          color: '#051610',
                          borderColor: '#FFFFFF',
                        }
                      : {
                          backgroundColor: 'rgba(0,0,0,0.42)',
                          color: 'rgba(255,255,255,0.85)',
                          borderColor: 'rgba(255,255,255,0.18)',
                        }
                  }
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="max-w-4xl mx-auto mt-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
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

        {secretToast && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[80] safe-bottom px-4 py-2 rounded-2xl border-2 border-amber-300 bg-[#05070A] shadow-[0_0_24px_rgba(250,204,21,0.5)] text-xs font-black tracking-wide text-amber-200 text-center pointer-events-none">
            {secretToast}
          </div>
        )}
        {practiceResult && (
          <RaceResultsModal
            key={`practice-${raceVersion}`}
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
        {MusicPickerModal}
      </div>
    );
  }

  // ===================== CAREER MODE =====================
  if (!career) return null;

  const powerPts = computePowerPoints(career);
  const bestFamilyPowerPts = Math.max(powerPts, career.bestFamilyPowerPts ?? 0);
  const familyRank = getCurrentFamilyRank(
    bestFamilyPowerPts,
    career.outcome === 'olympic-gold'
  );

  const careerOverlayOpen =
    anyOptionalModalOpen ||
    showChristmasEnding ||
    showWalkout ||
    showRelayWalkout ||
    (career.screen === 'hub' && career.activeEvent !== null && delayedEventVisible) ||
    career.screen === 'meet-result' ||
    career.screen === 'stage-transition' ||
    career.screen === 'trials-schedule' ||
    career.screen === 'olympic-schedule' ||
    career.screen === 'relay-dynamo' ||
    career.screen === 'relay-olympic';

  const atmosphericPhoto =
    career.act === 1
      ? './assets/intro/intro-dynamo.jpg'
      : career.act === 2
        ? './assets/intro/intro-mcauley.jpg'
        : career.act === 4
          ? './assets/intro/intro-litherlands.jpg'
          : `./assets/portraits/thomas-${theme.portraitKey}.jpg`;

  return (
    <div
      className="relative min-h-[100dvh] h-[100dvh] w-full flex flex-col overflow-hidden text-white stadium-stripes"
      style={{
        background: `radial-gradient(ellipse at 50% -8%, ${theme.primary}66, ${theme.surface} 42%, ${theme.bgDark} 88%)`,
      }}
    >
      {/* V8: Low-opacity atmospheric Thomas backdrop behind Hub, Recruiting, and Career Complete (hidden in live race!) */}
      {!isInActiveRace && (
        <>
          <img
            src={atmosphericPhoto}
            alt=""
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 w-full h-full object-cover object-[50%_22%] opacity-[0.10] scale-105"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0"
            style={{
              background: `radial-gradient(ellipse at 50% 18%, ${theme.primary}22, ${theme.bgDark}D6 68%, ${theme.bgDark}F5 100%)`,
            }}
          />
        </>
      )}
      <div
        className="relative z-10 flex flex-col flex-1 min-h-0 overflow-hidden"
        inert={careerOverlayOpen}
      >
      {/* Dynamic Stage Header */}
      <header
        className="safe-top shrink-0 px-2.5 sm:px-5 pb-2 border-b shadow-md"
        style={{
          background: `linear-gradient(90deg, ${theme.primaryDark}E8, ${theme.primary}E8)`,
          borderColor: theme.border,
        }}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
            {/* Always-visible unmistakable AGE badge top-left! */}
            <div className="relative shrink-0 cursor-pointer select-none" onClick={handleSecretAvatarTap}>
              <PortraitAvatar
                portraitKey={theme.portraitKey}
                alt={`Thomas Halligan - ${theme.name}`}
                borderColor={secretBoost ? '#FACC15' : theme.accent}
                className="w-9 h-9 sm:w-10 sm:h-10"
              />
              <span
                className="omega-digits absolute -top-1 -left-1 px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase leading-none shadow-md border border-black/60 whitespace-nowrap"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                AGE {career.age}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-[11px] sm:text-sm font-black text-white leading-tight whitespace-nowrap truncate">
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
            {!isInActiveRace && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    swimAudio.unlock();
                    swimAudio.playClick();
                    setShowGearModal(true);
                  }}
                  className="touch-btn min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] px-1.5 sm:px-2 rounded-lg bg-black/40 border border-white/20 text-[11px] font-black text-white cursor-pointer flex items-center justify-center"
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
                  className="touch-btn min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] px-1.5 sm:px-2 rounded-lg bg-black/40 border border-white/20 text-[11px] font-black text-white cursor-pointer flex items-center justify-center"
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
                  className="touch-btn min-h-[36px] sm:min-h-[40px] px-1.5 sm:px-2 rounded-lg bg-black/40 border border-white/20 text-[10px] font-black uppercase text-white cursor-pointer flex items-center justify-center whitespace-nowrap"
                  title="Halligan Family Leaderboard"
                >
                  Fam<span className="hidden sm:inline ml-1">#{familyRank}</span>
                </button>
                {MusicButton}
              </>
            )}
            {MuteButton}
            <button
              type="button"
              onClick={() => {
                if (isInActiveRace) {
                  setShowAbandonRaceConfirm(true);
                } else {
                  setMode('title');
                }
              }}
              className="touch-btn min-h-[36px] sm:min-h-[40px] px-1.5 sm:px-2 rounded-lg bg-black/45 border text-[10px] font-black uppercase cursor-pointer flex items-center justify-center"
              style={{ borderColor: theme.border, color: theme.accent }}
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Bottom-stacked celebratory toasts — never cover Meet Card header or PoolCanvas (V9.1) */}
      {(secretToast ||
        (achievementToast && !isInActiveRace && !anyOptionalModalOpen) ||
        (canShowHubToasts && (career.pendingGearToast || career.pendingFamilyToast))) && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 safe-bottom w-full max-w-[calc(100vw-24px)] flex flex-col items-center gap-2 pointer-events-none">
          {secretToast && (
            <div className="px-4 py-2 rounded-2xl border-2 border-amber-300 bg-[#05070A] shadow-[0_0_24px_rgba(250,204,21,0.5)] text-xs font-black tracking-wide text-amber-200 text-center leading-snug">
              {secretToast}
            </div>
          )}
          {canShowHubToasts && career.pendingFamilyToast && (
            <div
              className="px-4 py-2 rounded-2xl border-2 shadow-2xl text-xs sm:text-sm font-black tracking-wide text-center leading-snug"
              style={{
                backgroundColor: theme.bgDark,
                borderColor: theme.accent,
                color: theme.accent,
              }}
            >
              {career.pendingFamilyToast}
            </div>
          )}
          {canShowHubToasts && career.pendingGearToast && (
            <div className="px-4 py-2 rounded-2xl border-2 border-amber-300 bg-[#05070A] shadow-2xl text-xs sm:text-sm font-black tracking-wide text-amber-200 text-center leading-snug">
              {career.pendingGearToast}
            </div>
          )}
          {achievementToast && !isInActiveRace && !anyOptionalModalOpen && (
            <div className="px-4 py-2 rounded-2xl border-2 border-amber-300 bg-[#05070A] shadow-[0_0_24px_rgba(250,204,21,0.45)] text-xs font-black tracking-wide text-amber-200 text-center leading-snug">
              {achievementToast}
            </div>
          )}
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
            paused={anyOptionalModalOpen}
          />
        </main>
      )}

      {/* TOP 25 RECRUITING PORTAL */}
      {career.screen === 'recruiting' && (
        <main className="flex-1 min-h-0 overflow-hidden">
          <RecruitingPortal
            powerPts={powerPts}
            gpa={career.gpa}
            visitedCollegeIds={career.visitedCollegeIds ?? []}
            onTakeVisit={handleOfficialVisit}
            onCommit={handleCommitCollege}
            onMissedRecruiting={handleMissedRecruiting}
          />
        </main>
      )}

      {/* TAIWAN CITIZENSHIP VS TEAM USA CHOICE */}
      {career.screen === 'taiwan-choice' && (
        <main className="flex-1 min-h-0 overflow-y-auto px-4 py-6 max-w-2xl mx-auto w-full flex flex-col justify-center-safe gap-4 [&>*]:shrink-0">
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
          externalPopBanner={eventPopBanner}
          secretBoostActive={secretBoost}
          onAvatarSecretTap={handleSecretAvatarTap}
          onTrain={handleTraining}
          onRace={handleLaunchCareerMeet}
          onSwitchEvent={handleSwitchEvent}
        />
      )}

      {/* CAREER COMPLETE */}
      {career.screen === 'career-complete' && (
        <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-5 safe-bottom max-w-2xl mx-auto w-full space-y-4">
          {(career.outcome === 'olympic-gold' || career.outcome === 'olympic-podium') && (
            <ConfettiBurst
              burstKey={`complete-${career.createdAt}`}
              colors={['#FFD700', '#FACC15', theme.accent, '#38BDF8', '#4ADE80', '#FFFFFF']}
              count={career.outcome === 'olympic-gold' ? 58 : 38}
            />
          )}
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
              {career.outcome === 'missed-recruiting'
                ? 'Dunwoody High School • Act 2'
                : career.outcome === 'ncaa-finalist'
                  ? `${college?.name ?? 'NCAA Division I'} • Act 3`
                  : `Brisbane 2032 • ${career.nationalBranch === 'taiwan' ? 'Team Taiwan' : 'Team USA'}`}
            </div>
            <h2 className="text-3xl font-black text-white mt-1">
              {career.outcome === 'olympic-gold'
                ? '🥇 BRISBANE 2032 GOLD!'
                : career.outcome === 'olympic-podium'
                  ? '🏅 BRISBANE 2032 MEDALIST!'
                  : career.outcome === 'olympic-finalist'
                    ? 'BRISBANE 2032 FINALIST'
                    : career.outcome === 'ncaa-finalist'
                      ? 'NCAA D1 FINALIST'
                      : career.outcome === 'missed-recruiting'
                        ? 'END OF ACT 2'
                        : 'TRIALS FINALIST'}
            </h2>
            {/* W15: Rare Underdog Gold Legend Badge for Team Taiwan Gold! */}
            {career.outcome === 'olympic-gold' && career.nationalBranch === 'taiwan' && (
              <div className="inline-block mt-2 px-3 py-1 rounded-full bg-gradient-to-r from-[#003594] to-[#FE0000] border-2 border-amber-300 text-xs font-black uppercase tracking-wider text-white shadow-xl">
                🇹🇼 UNDERDOG GOLD LEGEND
              </div>
            )}
            {runPointsAwarded !== null && (
              <div
                className="block w-fit mx-auto mt-2.5 px-3 py-1 rounded-full bg-black/40 border text-xs font-black omega-digits"
                style={{ borderColor: theme.accent, color: theme.accent }}
              >
                +{runPointsAwarded} Legacy Points Earned!
              </div>
            )}

            {career.olympicMedals.some(m => m.medal) && (
              <div className="flex justify-center gap-4 my-3">
                {(['gold', 'silver', 'bronze'] as const).map((metal, i) => (
                  <div key={metal} className="text-[10px] font-black uppercase tracking-widest" style={{ color: ['#fde047', '#e2e8f0', '#fdba74'][i] }}>
                    <div className="text-2xl omega-digits">{career.olympicMedals.filter(m => m.medal === metal).length}</div>
                    {metal}
                  </div>
                ))}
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
            {/* V8 Director's Cut Idea 3: 4-Act Career Journey Timeline */}
            <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-center gap-1.5 flex-wrap text-[9px] font-black uppercase tracking-wider">
              {[
                { label: 'DYNA', done: true },
                { label: 'DHS', done: career.act >= 2 },
                { label: college ? college.shortName.slice(0, 7).toUpperCase() : 'NCAA', done: career.act >= 3 },
                { label: '2032', done: career.meetHistory.some((h) => h.meetId === 'olympic-final') },
              ].map((step, i, arr) => (
                <span key={step.label} className="flex items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-full border ${
                      step.done
                        ? 'bg-amber-400/25 border-amber-300 text-amber-200'
                        : 'bg-black/35 border-white/15 text-white/40'
                    }`}
                  >
                    {step.done ? '✓ ' : ''}
                    {step.label}
                  </span>
                  {i < arr.length - 1 && <span className="text-white/30">→</span>}
                </span>
              ))}
            </div>

            {college && (() => {
              const ncaaEntry = career.meetHistory.find((h) => h.meetId === 'ncaa-d1');
              const ncaaLabel = ncaaEntry
                ? ncaaEntry.rank === 1
                  ? 'NCAA Champion (#1)'
                  : `NCAA #${ncaaEntry.rank}`
                : 'NCAA Career';
              return (
                <div className="text-xs font-bold mt-2" style={{ color: theme.accent }}>
                  {college.name} ({ncaaLabel}) • Power Pts: {powerPts} • Fam #{familyRank}
                </div>
              );
            })()}
          </div>

          {/* V9: Championship Newspaper Front Page — THE HALLIGAN CHRONICLE */}
          {(() => {
            const paper = buildCareerNewspaper(career, college?.name ?? null);
            return (
              <div className="rounded-2xl border border-[#D4C5A1]/60 bg-[#F7F1E3] text-[#1C1917] p-4 shadow-xl space-y-2.5">
                <div className="border-b-2 border-[#1C1917] pb-1.5 text-center">
                  <div
                    className="text-base sm:text-lg font-black tracking-[0.18em] uppercase"
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  >
                    {paper.masthead}
                  </div>
                  <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#57534E] mt-0.5">
                    {paper.dateline}
                  </div>
                </div>
                <h3
                  className="text-lg sm:text-xl font-black leading-tight text-center text-[#1C1917]"
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                >
                  {paper.headline}
                </h3>
                <div className="grid grid-cols-1 gap-1.5 pt-1 border-t border-[#1C1917]/20 text-[11px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-black uppercase tracking-wider text-[9px] text-[#78716C] shrink-0">
                      Best Swim
                    </span>
                    <span className="font-bold text-right text-[#1C1917] omega-digits">
                      {paper.bestSwim}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-black uppercase tracking-wider text-[9px] text-[#78716C] shrink-0">
                      Highlight
                    </span>
                    <span className="font-bold text-right text-[#1C1917]">
                      {paper.highlight}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-black uppercase tracking-wider text-[9px] text-[#78716C] shrink-0">
                      Distinction
                    </span>
                    <span className="font-black text-right text-[#92400E]">
                      ★ {paper.distinction}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* V6: Shareable Christmas Keepsake Trophy Card (1080×1350 PNG) */}
          <button
            type="button"
            disabled={trophyStatus !== null}
            onClick={async () => {
              swimAudio.unlock();
              swimAudio.playClick();
              setTrophyStatus('Creating poster…');
              const ncaaEntry = career.meetHistory.find((h) => h.meetId === 'ncaa-d1');
              const ncaaLabel = ncaaEntry
                ? ncaaEntry.rank === 1
                  ? 'NCAA Champion (#1)'
                  : `NCAA #${ncaaEntry.rank}`
                : 'NCAA Career';
              const headline =
                career.outcome === 'olympic-gold'
                  ? 'Brisbane 2032 Gold!'
                  : career.outcome === 'olympic-podium'
                    ? 'Brisbane 2032 Medalist!'
                    : career.outcome === 'olympic-finalist'
                      ? 'Brisbane 2032 Finalist'
                      : career.outcome === 'ncaa-finalist'
                        ? 'NCAA D1 Finalist'
                        : career.outcome === 'missed-recruiting'
                          ? 'High School Career Complete'
                          : 'Olympic Trials Finalist';
              const result = await shareOrDownloadTrophyCard({
                outcomeHeadline: headline,
                branchLabel:
                  career.outcome === 'missed-recruiting'
                    ? 'Dunwoody High School • Act 2'
                    : career.outcome === 'ncaa-finalist'
                      ? `${college?.name ?? 'NCAA Division I'} • Act 3`
                      : `Brisbane 2032 • ${
                          career.nationalBranch === 'taiwan' ? 'Team Taiwan' : 'Team USA'
                        }`,
                isTaiwanGold:
                  career.outcome === 'olympic-gold' && career.nationalBranch === 'taiwan',
                collegeLine: college ? `${college.name} (${ncaaLabel})` : null,
                powerPts,
                familyRank,
                portraitKey: theme.portraitKey,
                theme,
                medals: career.olympicMedals,
                meetHistory: career.meetHistory,
                distinction: buildCareerNewspaper(career, college?.name ?? null).distinction,
              }).catch(() => 'error' as const);
              if (result === 'cancelled') {
                setTrophyStatus(null);
                return;
              }
              setTrophyStatus(
                result === 'shared'
                  ? 'Shared! 🎄'
                  : result === 'downloaded'
                    ? 'Saved PNG Keepsake! 📸'
                    : 'Could not export card'
              );
              setTimeout(() => setTrophyStatus(null), 3200);
            }}
            className="touch-btn w-full min-h-[48px] py-3 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider cursor-pointer shadow-[0_0_24px_rgba(250,204,21,0.38)] active:scale-[0.98] transition-transform"
          >
            {trophyStatus ?? '📸 Share / Save Trophy Card'}
          </button>

          {/* V16: One-tap Share / Copy Career Recap Text */}
          <button
            type="button"
            onClick={async () => {
              swimAudio.unlock();
              swimAudio.playClick();
              const swimmerName = getSwimmerDisplayName(career);
              const hsLabel = career.swimmerProfile?.isCustom
                ? career.swimmerProfile.schoolName
                : 'Dunwoody High School';
              const clubLabel = career.swimmerProfile?.isCustom
                ? career.swimmerProfile.clubName
                : 'Dynamo Swim Club';
              const outcomeText =
                career.outcome === 'olympic-gold'
                  ? '🥇 Brisbane 2032 Olympic GOLD!'
                  : career.outcome === 'olympic-podium'
                    ? '🏅 Brisbane 2032 Olympic Medalist!'
                    : career.outcome === 'olympic-finalist'
                      ? '🏊 Brisbane 2032 Olympic Finalist'
                      : career.outcome === 'ncaa-finalist'
                        ? '🎓 NCAA D1 Finalist'
                        : career.outcome === 'missed-recruiting'
                          ? `🏫 ${hsLabel} Varsity Career`
                          : '⏱ Olympic Trials Finalist';
              const medalStr =
                career.olympicMedals.length > 0
                  ? `\nMedals: ${career.olympicMedals
                      .map((m) =>
                        `${m.medal === 'gold' ? '🥇' : m.medal === 'silver' ? '🥈' : m.medal === 'bronze' ? '🥉' : `#${m.rank}`} ${m.eventLabel} (${formatSwimTime(m.officialTimeSec)})`
                      )
                      .join(', ')}`
                  : '';
              const bestLine = buildCareerNewspaper(career, college?.name ?? null).bestSwim;
              const draftedTag = career.swimmerProfile?.draftedStats
                ? ` (${career.swimmerProfile.draftedStats.overall} OVR Drafted Build)`
                : '';
              const shareText = `🏊 ROAD TO GOLD — CAREER RECAP\n${swimmerName}${draftedTag}\n${clubLabel} → ${hsLabel}${college ? ` → ${college.name}` : ''}\n${outcomeText}${medalStr}\nBest Swim: ${bestLine} | Power Pts: ${powerPts}\nPlay free: https://ryan-halligan.github.io/thomas-road-to-gold/`;
              try {
                if (typeof navigator !== 'undefined' && navigator.share) {
                  await navigator.share({
                    title: `${swimmerName} — Road to Gold Career Recap`,
                    text: shareText,
                  });
                  setRecapCopyStatus('Shared Recap! 🏊');
                } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  await navigator.clipboard.writeText(shareText);
                  setRecapCopyStatus('Copied Recap to Clipboard! 📋');
                } else {
                  setRecapCopyStatus('Copy unsupported in this browser');
                }
              } catch (err) {
                if ((err as { name?: string })?.name === 'AbortError') return;
                try {
                  await navigator.clipboard?.writeText(shareText);
                  setRecapCopyStatus('Copied Recap to Clipboard! 📋');
                } catch {
                  setRecapCopyStatus('Could not share recap');
                }
              }
              setTimeout(() => setRecapCopyStatus(null), 3000);
            }}
            className="touch-btn w-full py-2.5 rounded-xl border border-sky-300/55 bg-sky-950/60 hover:bg-sky-900/60 text-sky-100 font-black text-xs uppercase tracking-wider cursor-pointer active:scale-[0.98] transition-transform"
          >
            {recapCopyStatus ?? '📋 Copy / Share Career Recap Text'}
          </button>

          {career.outcome === 'olympic-gold' && !career.swimmerProfile?.isCustom && (
            <button
              type="button"
              onClick={() => {
                swimAudio.unlock();
                swimAudio.playClick();
                setShowChristmasEnding(true);
              }}
              className="touch-btn w-full py-2.5 rounded-xl border border-emerald-400/50 bg-emerald-950/55 text-emerald-200 font-black text-xs uppercase tracking-wider cursor-pointer"
            >
              🎄 Replay Christmas Note
            </button>
          )}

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
                    {!h.meetName.includes(h.eventLabel) && (
                      <span className="text-[10px] text-white/60 ml-1.5">
                        {h.eventLabel} ({h.course})
                      </span>
                    )}
                    {h.meetName.includes(h.eventLabel) && (
                      <span className="text-[10px] text-white/60 ml-1.5">
                        ({h.course})
                      </span>
                    )}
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
              swimAudio.unlock();
              swimAudio.playClick();
              setPendingDraftedStats(null);
              setShowCustomCareerModal(true);
            }}
            className="touch-btn w-full py-3.5 rounded-2xl font-black text-base uppercase tracking-wider cursor-pointer active:scale-[0.98]"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            Start Next Career →
          </button>
        </main>
      )}
      </div>

      {/* Abandon Active Race Confirmation (B06) */}
      {showAbandonRaceConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/82 backdrop-blur-sm px-4 safe-top safe-bottom [&>div]:max-h-full [&>div]:overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Abandon current race?"
            className="w-full max-w-sm rounded-2xl border-2 p-5 shadow-2xl text-center space-y-3"
            style={{ backgroundColor: theme.bgDark, borderColor: theme.accent }}
          >
            <div
              className="text-[10px] font-black uppercase tracking-[0.22em]"
              style={{ color: theme.accent }}
            >
              Race Paused
            </div>
            <h3 className="text-xl font-black text-white">
              Abandon Current Race?
            </h3>
            <p className="text-xs text-white/75">
              Your current swim will not be recorded if you return to the main menu.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                ref={resumeRaceBtnRef}
                type="button"
                onClick={() => setShowAbandonRaceConfirm(false)}
                className="touch-btn w-full py-3 rounded-xl font-black text-sm uppercase tracking-wider cursor-pointer"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                Resume Race
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAbandonRaceConfirm(false);
                  if (career.screen === 'racing') {
                    setCareer((prev) => (prev ? { ...prev, screen: 'hub' } : prev));
                  }
                  setMode('title');
                }}
                className="touch-btn w-full py-2.5 rounded-xl bg-rose-950/70 border border-rose-400/50 text-rose-200 font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                Leave to Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE WELCOME TRANSITION SCREEN */}
      {career.screen === 'stage-transition' && career.pendingStageTransition && (
        <StageTransitionModal
          data={career.pendingStageTransition}
          onContinue={handleDismissStageTransition}
        />
      )}

      {/* V8 MULTI-EVENT OLYMPIC TRIALS ENTRY PICKER */}
      {career.screen === 'trials-schedule' && (
        <OlympicScheduleModal
          career={career}
          theme={theme}
          mode="trials"
          onConfirm={handleConfirmTrialsSchedule}
        />
      )}

      {/* MULTI-EVENT OLYMPIC SCHEDULE PICKER (legacy fallback) */}
      {career.screen === 'olympic-schedule' && (
        <OlympicScheduleModal
          career={career}
          theme={theme}
          mode="olympics"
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

      {/* PLAYABLE DYNAMO 400 MEDLEY RELAY (memoized spec — B04) */}
      {career.screen === 'relay-dynamo' && dynamoRelaySpec && (
        <RelayModal
          spec={dynamoRelaySpec}
          theme={theme}
          onComplete={(out) => handleRelayComplete('dynamo-400mr', out)}
        />
      )}

      {/* PLAYABLE OLYMPIC 4x100 MEDLEY RELAY FINALE (memoized spec + Walkout — B04/B20) */}
      {career.screen === 'relay-olympic' && olympicRelaySpec &&
        (showRelayWalkout ? (
          <OlympicWalkoutModal
            config={olympicRelaySpec.leadoffConfig}
            theme={theme}
            isRelay
            onWalkOut={() => {
              setShowRelayWalkout(false);
              setWalkoutRelayDone(true);
            }}
          />
        ) : (
          <RelayModal
            spec={olympicRelaySpec}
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
          key={`meet-${career.lastMeetResult.meet.id}-${career.lastMeetResult.eventId}-${career.meetHistory.length}`}
          title={career.lastMeetResult.meet.shortName}
          eventLabel={`${PLAYABLE_EVENTS[career.lastMeetResult.eventId].label} (${career.lastMeetResult.meet.course})`}
          result={career.lastMeetResult.result}
          theme={theme}
          bannerMessage={career.lastMeetResult.message}
          prDropSec={career.lastMeetResult.prDropSec}
          newCutLabel={career.lastMeetResult.newCutLabel}
          isTrialsMeet={career.lastMeetResult.meet.order === 12}
          isOlympicFinal={career.lastMeetResult.meet.order === 13}
          isTaiwanBranch={career.nationalBranch === 'taiwan'}
          qualified={career.lastMeetResult.qualified}
          taiwanStandardSec={career.lastMeetResult.taiwanStandardSec ?? null}
          trialsTeamLabel={career.nationalBranch === 'taiwan' ? 'TEAM TAIWAN' : 'TEAM USA'}
          swimmerName={getSwimmerDisplayName(career)}
          secondaryButtonLabel={
            career.lastMeetResult.meet.order === 12 && !career.lastMeetResult.qualified
              ? 'Practice This Race'
              : undefined
          }
          onSecondaryAction={
            career.lastMeetResult.meet.order === 12 && !career.lastMeetResult.qualified
              ? handlePracticeTrialsRace
              : undefined
          }
          primaryButtonLabel={
            career.lastMeetResult.meet.order === 2 && !career.dynamoRelayDone
              ? 'Bonus: 400 Medley Relay →'
              : career.lastMeetResult.meet.order === 7
                ? 'Open Top 25 Recruiting →'
                : career.lastMeetResult.meet.order === 11
                  ? career.lastMeetResult.qualified
                    ? 'Next: Olympic Path →'
                    : 'View Career Recap →'
                  : career.lastMeetResult.meet.order === 12
                    ? (career.trialsEventIndex ?? 0) + 1 < (career.trialsSchedule?.length ?? 0)
                      ? 'Next Trials Event →'
                      : (career.qualifiedOlympicEvents?.length ?? 0) > 0
                        ? `Go to Brisbane 2032 (${career.qualifiedOlympicEvents.length}) →`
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
          isCareerComplete={career.screen === 'career-complete'}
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
          powerPts={bestFamilyPowerPts}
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
      {CustomCareerModalEl}
      {MusicPickerModal}

      {/* V9: Christmas Morning Ending — First Olympic Gold Keepsake Modal */}
      {showChristmasEnding && career.outcome === 'olympic-gold' && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/90 backdrop-blur-md px-4 safe-top safe-bottom">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Merry Christmas, Thomas"
            className="keepsake-enter max-h-full overflow-y-auto w-full max-w-md rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-[#071F17] via-[#04140F] to-[#020B08] p-6 shadow-[0_0_50px_rgba(250,204,21,0.32)] text-center space-y-5"
          >
            <div className="text-[10px] font-black uppercase tracking-[0.14em] text-amber-300 text-balance">
              Christmas 2026 • Brisbane 2032
            </div>

            <div className="flex items-center justify-center gap-3 sm:gap-5">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-24 h-36 sm:w-28 sm:h-44 bg-white -rotate-3 p-1 rounded-md shadow-xl">
                  <img
                    src="./assets/intro/intro-sign.jpg"
                    alt="Thomas with his Swimmer of the Week sign"
                    className="w-full h-full object-contain bg-[#08251b]"
                  />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-white/65">
                  Age 5 • The Branches
                </span>
              </div>

              <div className="text-amber-300 text-xl font-black">→</div>

              <div className="flex flex-col items-center gap-1.5">
                <PortraitAvatar
                  portraitKey={theme.portraitKey}
                  alt="Thomas Halligan — Olympic Gold Medalist"
                  borderColor="#FACC15"
                  className="w-28 h-28 sm:w-32 sm:h-32 shadow-[0_0_24px_rgba(250,204,21,0.45)]"
                />
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                  Age 20 • Olympic Gold
                </span>
              </div>
            </div>

            <div className="omega-digits text-sm font-black text-amber-300">
              {career.olympicMedals.filter(m => m.medal === 'gold').map(m =>
                <div key={m.eventLabel}>{m.eventLabel} · {formatSwimTime(m.officialTimeSec)} · GOLD</div>
              )}
            </div>
            <p
              className="text-base sm:text-lg font-bold text-white leading-relaxed px-2"
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            >
              You were five when you held that sign. Look at you now.
              <span className="block mt-3 text-amber-100">Merry Christmas, Thomas.</span>
              <span className="block italic">Love, Ryan</span>
            </p>

            <button
              type="button"
              onClick={() => {
                swimAudio.unlock();
                swimAudio.playFanfare('gold');
                setShowChristmasEnding(false);
                setMeta((prev) => markChristmasEndingSeen(prev));
              }}
              className="touch-btn w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-black text-base uppercase tracking-wider shadow-[0_0_24px_rgba(250,204,21,0.45)] cursor-pointer active:scale-[0.98] transition-transform"
            >
              Claim Your Gold →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
