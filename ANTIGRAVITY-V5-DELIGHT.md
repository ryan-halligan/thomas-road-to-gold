# ANTIGRAVITY V5 — SPRINT 3: High-Impact Fun, Broadcast Polish Wins & Offline PWA Support

You are executing **Sprint 3 of 3** from the full V4 QA Audit (`W01–W20` + `B31`). Now that all blockers and accuracy bugs are resolved, add these high-impact fun & polish upgrades that will make Thomas's jaw drop on Christmas morning!

---

## 1. Unforgettable Racing & Relay Juice (`W01–W06`, `W20`)

- **Unforgettable 0.28s Revenge Relay (`W01`)** (`src/components/RelayModal.tsx`):
  - Show a live running gap (`+0.14s AHEAD` / `-0.08s BEHIND`) between the two relay bars, bold incoming swimmer exchange banners (`EXCHANGE → JOHNNY KUCEK (BREAST)`, `→ COLIN WINTERMEYER (FLY)`, `→ KING TAN (FREE)`), and a visible **Cheer Boost Meter** that locks at full with **`MAX BOOST! BRING IT HOME, KING!`** once maxed.
- **Live Final-50 Cadence Coach (`W02`)** (`src/components/PoolCanvas.tsx`):
  - Keep a compact live `X.X/s` tap rate visible during the final 50 sprint with instant coaching: **`BUILD TO 5/S!`** when `< 4.6/s` and **`🔥 HOLD IT!`** when `>= 4.6/s` (using the exact same `4.6/s` threshold as the engine!).
- **On-Swimmer Gold Turn Celebration (`W03`)** (`src/components/PoolCanvas.tsx`):
  - Flash a crisp floating **`GOLD 2/3!`** counter right beside Thomas during his underwater breakout, and render a fixed gold target circle just inside the wall so the contracting ring never blends into lane labels.
- **Authentic Backstroke Starts (`W04`)** (`src/components/PoolCanvas.tsx`):
  - For Backstroke races (and Backstroke relay leadoffs), replace `"STEP ONTO BLOCKS"` and `"DIVE!"` with **`GRAB THE GRIPS`** and **`PUSH!`**, while keeping block dives for Free/Fly/IM.
- **Anticipatory 200 IM Stroke Strip (`W05`)** (`src/components/PoolCanvas.tsx`):
  - Display a compact 4-pill **`FLY → BACK → BREAST → FREE`** progression indicator with the active stroke highlighted, and flash **`NEXT: BREAST`** right before the turn wall (calling breast/fly walls `"TOUCH & TURN"`).
- **Personal Trials Qualifying Margin + 1-Tap Practice Retry (`W06`, `W20`)** (`src/components/RaceResultsModal.tsx`, `src/App.tsx`):
  - On Olympic Trials results, lead with the exact margin to 2nd place (`"0.50s OFF TEAM USA"` or `"QUALIFIED BY 0.34s!"`) and highlight the 2nd-place qualifying cutoff row.
  - Add a clean **`Practice This Race`** button on a Trials miss (read-only practice pool seeded to that exact qualifying time—never alters LP or career save!).

---

## 2. Personal Story, Recruiting, Olympics & Keepsake Polish (`W07–W19`)

- **Personal Handoff & Clear Cut Label (`W07`, `W08`, `W09`)** (`src/components/IntroSequence.tsx`, `src/components/CareerHub.tsx`, `src/components/EventCardModal.tsx`):
  - End Slide 5 of the Origin Story with Ryan's personal handoff: **`"You kept the ribbons. Now go get that cut."`** and show `AAAA 1:55.99` on Meet 1.
  - Format the Hub cut badge clearly as **`PB 1:58.01 → AAAA 1:55.99`** (distinct from `Projected 1:55.19`), switching to Olympic Medal Pace once qualified for Brisbane 2032.
  - After picking a Story Event choice, briefly flash its crisp 1-line punchline + actual stat deltas in the floating stat-pop space so jokes like Jerry Tong's kickboard set land!
- **44px Mobile Hit Targets (`W10`)** (`src/components/CareerHub.tsx`, `src/components/IntroSequence.tsx`, `src/components/LegacyShopModal.tsx`):
  - Expand `Show all`, `Skip to Meet`, `Skip Intro`, and Legacy perk purchase buttons to comfortable `min-h-[44px]` touch targets with clear spacing so zero accidental taps happen at `375px`.
- **Recruiting Tabs, Held Signing Day Reveal & Animated Stage Welcomes (`W11`, `W12`)** (`src/components/RecruitingPortal.tsx`, `src/components/StageTransitionModal.tsx`):
  - Generate conference filter tabs dynamically from `colleges.ts` (so **MAC** and **Big 12** / ASU are always reachable!) with a subtle scroll fade hint, full-width `Take Official Visit` / `Commit & Sign` buttons on mobile, and a quick `"Sign with [School]?"` confirmation.
  - Hold the **National Signing Day** confetti celebration card (with confetti behind Thomas's college portrait & text!) until Thomas taps **`Continue to Campus →`** so he can screenshot it!
- **Event-Varied Olympic Finalists, Clear 3-Event Picker & Taiwan Underdog Gold Badge (`W13`, `W14`, `W15`)** (`src/components/OlympicWalkoutModal.tsx`, `src/components/OlympicScheduleModal.tsx`, `src/data/meets.ts`, `src/App.tsx`):
  - Rotate a few event-specialist finalist names across `200 Back`, `100 Back`, `200 IM`, `200 Free`, and `200 Fly`, introduce the field cleanly together then spotlight Thomas + his top rival, and use a stadium crowd swell (not a starter beep) during walkout.
  - On `OlympicScheduleModal`, clearly disable adding a 4th event (`"3/3 Selected — Tap one to remove"`) and let Thomas tap an event to make it his #1 opening race.
  - Award a special **`🇹🇼 UNDERDOG GOLD LEGEND`** badge on Career Complete if Thomas wins Olympic Gold representing **Team Taiwan**!
- **Auto-Focused Family Leaderboard, Clear Gear & Legacy Shop + Permanent Keepsake (`W16`, `W17`, `W18`, `W19`)** (`src/components/FamilyLegacyModal.tsx`, `src/components/GearLockerModal.tsx`, `src/components/LegacyShopModal.tsx`, `src/App.tsx`):
  - Auto-scroll `FamilyLegacyModal` on open to the **next relative Thomas is chasing** with a live badge (e.g. **`16 pts to pass Ryan Halligan!`**).
  - In `GearLockerModal`, pin the currently equipped suit at the top, label passive items (`Always On`), and use `Done` when opened after career completion.
  - In `LegacyShopModal`, label newly purchased perks **`Owned • Next Career`** with a crisp preview (`Speed 60 → 64`) and distinguish seeded times from raced PRs.
  - Add a read-only **`🏅 Last Career`** keepsake button on the Title Screen so Thomas can reopen and screenshot his best Brisbane 2032 Olympic Medal Card anytime without triggering LP rewards!

---

## 3. Lightweight Offline PWA Cache (`B31`) (`public/sw.js`, `src/main.tsx`)

- Add a clean, minimal cache-first / stale-while-revalidate service worker (`public/sw.js` registered via `./sw.js` in `src/main.tsx`) scoped to the GitHub Pages subpath (`./`) so once Thomas installs the app to his iPhone Home Screen and opens it once, it **relaunches cleanly even on Airplane Mode / at a swim meet with bad Wi-Fi**!

---

## Verification Checklist
1. Run `npx tsc --noEmit` and `npm run build` — zero errors.
2. Verify all 34 images (`5/5` intro + `29/29` portraits) + `dist/sw.js` bundle cleanly.
3. Confirm `RelayModal` live exchange gap + max cheer state, `OlympicWalkoutModal` specialist rotation, `FamilyLegacyModal` auto-scroll to next target, `Last Career` read-only keepsake, and `sw.js` registration.
