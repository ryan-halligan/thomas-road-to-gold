# ANTIGRAVITY V5 — SPRINT 1: Critical P0 Blockers, Relay Engine, Save Idempotency & Race/Modal Integrity

You are executing **Sprint 1 of 3** from the full V4 QA Audit (`B01–B09`, `B13`, `B15`, `B19–B21`, `B23`, `B30`, `B33`). Focus strictly on fixing every P0 blocker and critical save/race integrity bug cleanly.

---

## 1. Relay Engine & Identity Rewrite (`B01`, `B02`, `B04`, `B20`, `B21`, `B33`)

- **Fix Player Identity (`B01`)** (`src/engine/raceEngine.ts`, `src/components/PoolCanvas.tsx`, `src/engine/sim.ts`):
  - Never assume `swimmers[3]` is Lane 4 / the player! Always locate the player strictly via `swimmers.find((s) => s.isPlayer)` (storing physical `laneIndex` separately from array position), draw every swimmer using `swimmer.laneIndex`, and guarantee **exactly one update per swimmer per frame** (player gets player physics ONLY; AI swimmers get AI physics ONLY).
  - Verify Thomas moves under player input in Lane 4 in both the **Dynamo 400 MR** and **Olympic 4×100 MR**, and his 100 Back leadoff split matches his realistic `100 BK` projection (~50–55s, never ~27s!).
- **Eliminate Relay Freeze at `100/100` (`B02`)** (`src/engine/raceEngine.ts`, `src/components/RelayModal.tsx`):
  - Give the player swimmer one single, deterministic finish path and an idempotent transition from leadoff → teammate watch phase (`watchRef` guard so it triggers exactly once).
  - Add a visible **`Retry Leg`** fallback if an active relay ever stalls, and regression-test both relays at `60 Hz` with idle input, alternating taps, missed turns, and gold turns.
- **Freeze Relay Spec Against Parent Re-Renders (`B04`)** (`src/App.tsx`, `src/components/RelayModal.tsx`):
  - Memoize/freeze the relay spec keyed by `${career.createdAt}-${relayId}` so clearing a gear/family toast or re-rendering `App.tsx` **never** resets `raceStateRef`, rewinds the leadoff to `0/100`, or wipes teammate cheers.
- **Unify Cheer Animation & Official Splits (`B21`)** (`src/components/RelayModal.tsx`):
  - Drive both the live teammate progress bars and the final printed relay splits from **one shared cumulative clock**. Freeze each leg's split at the exact exchange wall touch, apply remaining cheer boost only to the currently swimming leg (stopping boost once the cheer meter caps), and label the compressed view `Fast-Forward`.
- **Real 8-Team Olympic Relay Scoring (`B20`)** (`src/components/RelayModal.tsx`, `src/engine/sim.ts`):
  - Score the Brisbane 2032 `4×100` Medley Relay against a full fixed 8-nation field (no duplicate `FIN` placeholders in walkout, no guaranteed bronze for losing!). Preserve any better individual Olympic medal on the career outcome.
- **Apply Race Perks in Relay Leadoffs (`B33`)** (`src/engine/sim.ts`):
  - Pass `goldTurnBoostMult` (`bowman-underwaters`) and `staminaRecoveryMult` (`uncle-tim-mindset`) into both relay leadoff `RaceConfig` builders identically to `buildRaceConfigForMeet`.

---

## 2. Idempotent Rewards & Campaign Save Safety (`B03`, `B07`, `B13`, `B15`, `B19`, `B30`)

- **Fix Unlimited Legacy Points Reload Exploit (`B03`)** (`src/storage/saveManager.ts`, `src/App.tsx`):
  - Inside `recordCompletedRun`, check if `run.id` already exists in `meta.runHistory` (or a persisted `awardedRunIds: string[]`). If already processed, return `meta` unchanged (read-only) and do not replay the completion fanfare!
- **Persist Accurate Multi-Event Olympic Medal Counts (`B19`)** (`src/storage/saveManager.ts`, `src/App.tsx`, `src/components/LegacyShopModal.tsx`):
  - Tally total `goldWins` and `totalMedals` directly from `career.olympicMedals` (so winning 2 Golds in one career adds `+2 Golds` and `+2 Medals`, not `+1`).
- **Protect Unfinished Saves on `Start New Career` (`B07`)** (`src/App.tsx`):
  - When an unfinished saved career exists, clicking `Start New Career` opens a clean confirmation dialog showing the current stage/school/meet, defaulting to **`Keep Playing`**, and only overwriting storage if confirmed.
- **Persist Official Visits (`B13`)** (`src/engine/sim.ts`, `src/components/RecruitingPortal.tsx`):
  - Store `visitedCollegeIds: string[]` inside `CareerState` (safe default `[]` for older saves) so `Menu → Continue` or page reload preserves remaining visits (`X/3 left`) and awards the `+1 Composure` per unique visit cleanly upon signing.
- **Lock Olympic Schedule Event (`B15`)** (`src/components/CareerHub.tsx`, `src/engine/sim.ts`):
  - Once `olympicSchedule` is locked, derive the displayed/active event strictly from `olympicSchedule[olympicEventIndex]` and disable the event-swap pill/button so the hub, projection, walkout, race, and medal row always agree.
- **No AudioContext Before User Gesture (`B30`)** (`src/App.tsx`, `src/engine/audio.ts`):
  - Never initialize or trigger Web Audio fanfares from mount/restore effects before an explicit click/tap/keydown, and clear stale one-shot toast flags on restore.

---

## 3. Race, Modal & Notification Integrity (`B05`, `B06`, `B08`, `B09`, `B23`)

- **Block Story Bypass on Last Training Week (`B05`)** (`src/components/CareerHub.tsx`, `src/App.tsx`):
  - Extend the training lock to `Dive In`, both event pickers, and parent handlers (`handleLaunchCareerMeet`, `handleSwitchEvent`)—reject any race launch or event switch while `career.activeEvent` is non-null (even during the `380ms` reveal delay).
- **Pause/Guard Modals During Active Races (`B06`)** (`src/App.tsx`, `src/components/PoolCanvas.tsx`):
  - Hide `Stats`, `Gear`, and `Family` buttons during an active race (or explicitly pause the RAF loop, timer, and keyboard listeners while any modal is open). When clicking `Menu` mid-race, show a quick `"Abandon current race?"` confirm before returning to the hub/title.
- **Prevent Accidental Result Dismissal (`B08`)** (`src/components/RaceResultsModal.tsx`):
  - Ignore pointer/keyboard clicks on the primary Continue button for **`450ms`** after `RaceResultsModal` mounts (requiring a fresh deliberate tap so a final sprint thumb tap never skips the scoreboard).
- **Never Cover Race HUD With Toasts (`B09`)** (`src/App.tsx`):
  - Queue `pendingFamilyToast` and `pendingGearToast` so they only display when `career.screen === 'hub'` with no open modal, wrap cleanly inside mobile safe widths (`max-w-[calc(100vw-24px)]`), and never float over `PoolCanvas`.
- **Modal Keyboard Focus & Escape Trap (`B23`)** (`src/App.tsx` + modal components):
  - Mark background content `inert` while any modal is open, focus the modal container on open, allow `Escape` to dismiss optional modals (`Stats`, `Gear`, `Family`, `LegacyShop`), and block race/hub keyboard shortcuts behind open dialogs.

---

## Verification Checklist
1. Run `npx tsc --noEmit` and `npm run build` — zero errors.
2. Run a headless regression script verifying:
   - Both Dynamo 400 MR and Olympic 4×100 MR control Thomas in Lane 4 (`100 BK` ~50–55s), finish cleanly at 60 Hz across idle/alternating/gold-turn runs, and never freeze at `100/100`.
   - Reloading a completed career twice leaves LP, `totalRuns`, `goldWins`, and `totalMedals` 100% unchanged.
   - Multi-gold career records exact medal counts (`2 Golds -> +2`).
   - `visitedCollegeIds` survives save/reload, and locked Olympic schedule cannot be overridden.
