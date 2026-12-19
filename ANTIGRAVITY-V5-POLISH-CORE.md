# ANTIGRAVITY V5 — SPRINT 2: Accuracy, Mobile 375px HUD, Wall Cues, Pacing Target & Data Consistency

You are executing **Sprint 2 of 3** from the full V4 QA Audit (`B10–B12`, `B14`, `B16–B18`, `B22`, `B24–B29`, `B32`, `B34–B37`). Fix every remaining P1/P2 accuracy, visual overlap, and consistency bug cleanly.

---

## 1. Race HUD, Wall Ring, Pacing & Timing Accuracy (`B10`, `B11`, `B22`, `B27`, `B28`, `B34`)

- **Unify Wall Ring & Gold Color Across All Themes (`B10`)** (`src/components/PoolCanvas.tsx`):
  - Draw **`READY`** (sky/white) on the canvas wall ring during approach (`turnWindowOpen && !turnInGoldWindow`), and switch to **`TURN NOW!`** in a consistent championship gold (`#FACC15`) ONLY when `turnInGoldWindow` is true—never white on Dunwoody or mismatched school accents.
- **Zero Clipping or Height Shift at `375px` (`B11`)** (`src/components/PoolCanvas.tsx`, `src/App.tsx`):
  - Use compact event labels (`200 IM • SCY`, `200 BK • LCM`), fixed-width side cues (`L` / `R` or `PULL` / `KICK` with `whitespace-nowrap`), and a locked single-line strip height so `TAP LEFT` never wraps or resizes the pool canvas at `375px`.
  - Keep `Team Taiwan` / `Team USA` cleanly readable in the `375px` header without truncating to `"Team Tai..."`.
- **Scale Stamina Target Tick to Actual `startingStamina` (`B22`)** (`src/components/PoolCanvas.tsx`):
  - Interpolate the white ideal stamina tick mark from `state.config.startingStamina` (e.g., `100`, `90`, `70`, or `52` in Olympic Final 3!) down to `12%` at the finish wall—never starting at `98%` when Thomas begins a race at `52%` stamina!
- **Reconcile False-Start Penalty (`B27`)** (`src/engine/raceEngine.ts`):
  - Either display `"SLOW START!"` (matching the real launch physics penalty without a phantom `+0.80s` claim) or apply an explicit, consistent time penalty across splits and official clock.
- **Single Clock & Integer-Hundredths Comparisons (`B28`)** (`src/components/PoolCanvas.tsx`, `src/engine/raceEngine.ts`, `src/components/RaceResultsModal.tsx`):
  - Sync the top HUD clock and in-canvas scoreboard from the exact same `formatSwimTime` tick (or use the canvas board strictly for meet/lap context so two clocks never disagree by 0.2s).
  - Compare all finishes, ties, and rival gaps in **integer hundredths** (`Math.round(sec * 100)`), and award **`NEGATIVE SPLIT 🔥`** only when the second half is strictly faster than the first half (`backHalf < frontHalf`).
- **Accurate 15m Breakout Markers (`B34`)** (`src/components/PoolCanvas.tsx`):
  - In `LCM` (50m pool), draw the `15m` markers at `0.30` and `0.70` (`15/50` from each wall) and align the underwater surge visual cleanly with them.

---

## 2. Modals, Recruiting, Walkout & Scoreboard Layout (`B12`, `B14`, `B16`, `B17`, `B18`, `B29`)

- **Honest Story Choice Effect Chips (`B12`)** (`src/components/EventCardModal.tsx`, `src/data/events.ts`):
  - Auto-generate every choice's displayed stat chips directly from `choice.effect` (with `fatigue` inverted to `+ENERGY` / `-ENERGY`), ALWAYS showing every negative trade-off (energy loss, GPA dip, peak dip), and use **`COMPOSURE`** consistently everywhere (never `"Morale"`).
- **2-Decimal GPA Gates (`B14`)** (`src/components/RecruitingPortal.tsx`, `src/data/colleges.ts`):
  - Display GPA requirements to **2 decimal places** (`3.55`, `2.75`, etc.) everywhere in `RecruitingPortal` and compare rounded hundredths consistently in `isCollegeOffered`.
- **Opaque Olympic Walkout Backdrop (`B16`)** (`src/components/OlympicWalkoutModal.tsx`):
  - Place a solid opaque deep-navy base (`bg-[#040B1A]`) beneath the translucent spotlight beams so zero hub text or ghosted portraits bleed through behind the walkout.
- **Consistent Olympic Schedule Projections (`B17`)** (`src/components/OlympicScheduleModal.tsx`, `src/engine/sim.ts`):
  - Preview each slot's projected LCM time using the exact post-confirmation starting stamina/peak formula for that slot (and label `95% / 78% / 52%` clearly as **`Starting Stamina`**) so the picker prediction matches the walkout seed time.
- **Course-Specific PBs & Cut Badges (`B18`)** (`src/engine/sim.ts`, `src/components/RaceResultsModal.tsx`):
  - Track `bestTimesLcm` separately from `bestTimesScy` (so an LCM Trials swim compares cleanly against LCM bests, not a hidden SCY conversion!), and reserve Olympic Gold celebration badges strictly for winning an Olympic Final (label standard cuts clearly as `"Olympic Gold Std"`).
- **Fixed Footer on `RaceResultsModal` (`B29`)** (`src/components/RaceResultsModal.tsx`):
  - Make the standings/splits area independently scrollable inside a max-height flex container with a **sticky/fixed footer** for the primary Continue button so it is 100% visible without scrolling on `375×667` and `390×844` iPhones!

---

## 3. Career Data, Venues, Rivals, Gear, Family & Recap Consistency (`B24`, `B25`, `B26`, `B32`, `B35`, `B36`, `B37`)

- **Consistent Meet Venues & Age Timeline (`B24`)** (`src/components/PoolCanvas.tsx`, `src/data/meets.ts`, `src/engine/sim.ts`):
  - Display `currentMeet.venue` on the race start overlay (never a hardcoded stage-wide venue like McAuley on DeKalb County!), and derive every age label from one unified `age` timeline (`14 → 20` into Brisbane 2032).
- **Accurate Rival Dual Main Opponent (`B25`)** (`src/data/meets.ts`, `src/engine/sim.ts`):
  - In Meet #8 (`College Rival Dual`), assign `isMainRival: true` to the actual opposing school's top swimmer (e.g. Georgia Tech vs. UGA), keeping guest stars like Lucas Waasdorp (`MINES`) for the CSL/NCAA meets, and use one shared `shortCode` per school.
- **Exact Gear Unlock Timing & Labels (`B26`)** (`src/data/gear.ts`, `src/engine/sim.ts`):
  - Unlock stage-based gear (`Dynamo Team Parka`, `Arena Carbon Pro`, `Olympic Gold Tech Suit`) immediately upon **entering** that stage/qualifying, check best times against the Futures threshold even if Thomas skips straight past it, and label effects accurately (`-8 Fatigue` instead of `-8%`, `+5% Dive Launch` for goggles).
- **Persistent Family High-Water Mark & Clean Copy (`B32`, `B35`)** (`src/engine/sim.ts`, `src/data/familyLegacy.ts`, `src/components/FamilyLegacyModal.tsx`):
  - Track `bestFamilyPowerPts` as a monotonic high-water mark so passing Ryan or Uncle Tim never disappears after taper expires!
  - Clean up `familyLegacy.ts` copy: shorten Uncle Tim's line to `"Georgia Tech • Trials • 200 Fly"` (wraps cleanly at `375px`), make his challenge team-neutral (works for both USA and Taiwan), remove internal notes like `"spelled M-o-i-r-a!"` or `"development benchmark"`, and replace with warm family banter.
- **Dynamic Title Screen & Accurate NCAA Recap (`B36`, `B37`)** (`src/App.tsx`):
  - On the Title screen, show `"Thomas, you're 2.02 seconds from AAAA..."` on first play; when resuming an active save, show his actual next meet/cut target; when returning after a completed career, show his best finish.
  - On Career Complete, display his actual **NCAA finish** (e.g. `NCAA Champion (#1)` at `Georgia`) instead of confusing recruiting rank (`#9`) with NCAA finish, and remove duplicate event labels in the meet log.

---

## Verification Checklist
1. Run `npx tsc --noEmit` and `npm run build` — zero errors.
2. Audit `EventCardModal` choices (`0` hidden downsides), `RecruitingPortal` 2-decimal GPAs, `OlympicWalkoutModal` opaque backdrop, `RaceResultsModal` fixed footer, `PoolCanvas` `375px` layout + scaled stamina tick + `15m` LCM markers, and `familyLegacy.ts` clean copy.
