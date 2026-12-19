# THOMAS: ROAD TO GOLD — 6-Day Antigravity Execution Plan (`PLAN.md`)

**Start:** Dec 18–19, 2026
**Feature-Complete Target:** Dec 23, 2026
**QA, Mobile Test & Christmas Gift Prep:** Dec 24, 2026
**Hard Deadline:** Dec 25, 2026

**Environment Guardrails:**
- Keep this repo 100% isolated inside `~/Downloads/Personal Projects/Christmas Projects 2026/Thomas - Road to Gold/`.
- Do **not** touch RH OS or any other repository.
- Mac has ~31 GiB free: keep dependencies minimal (`vite`, `react`, `typescript`, `tailwindcss`), zero heavy media bundles, and run only one dev server at a time.
- Zero backend, zero paid APIs, free **GitHub Pages** static deployment.

---

## Day 1 (Dec 18 Night / Dec 19) — Project Scaffold & Playable Race Prototype
**Goal:** Play a complete, responsive 200 Backstroke race on both keyboard (`←`/`→` + `Space`) and iPhone touch controls.
- [ ] Scaffold Vite + React + TypeScript + Tailwind CSS project (`base: './'` for GitHub Pages).
- [ ] Add PWA `public/manifest.webmanifest`, `apple-touch-icon`, and viewport lock (`user-scalable=no` / `touch-action: manipulation`).
- [ ] Build `src/engine/raceEngine.ts` (fixed-timestep loop, start reaction buzzer, alternating L/R rhythm meter, water-slip penalty, wall flip-turn timing ring, underwater surge, AI opponent lane pacing).
- [ ] Build `src/components/PoolCanvas.tsx` (top-down 6-lane pool, animated wake trails, backstroke flags, Omega-style digital split clock, stamina bar, desktop + mobile thumb controls).
- [ ] Support all 4 stroke cadence profiles (`backstroke`, `freestyle`, `butterfly`, `im`).
- **Acceptance Criteria:** `npm run build` succeeds cleanly; a race is fun, responsive, and playable with zero zoom/scroll glitches on iPhone Safari and Mac keyboard.

## Day 2 (Dec 20) — Core Sim Engine, 4-Act Career Loop & Recruiting
**Goal:** Playable end-to-end 10–15 minute career run from Age 14 Dynamo to Olympic Final.
- [ ] Build `src/engine/balance.ts` (single centralized tuning config for cut times, stat weights, fatigue/taper curves, and ~10-run Gold difficulty).
- [ ] Build `src/engine/sim.ts` (Age 14 baseline stats from `SPEC.md`, dual Attributes + Stroke ratings, event switching between seasons, Fatigue & Taper Peak math, deterministic meet qualification).
- [ ] Build `src/data/meets.ts` (9–10 milestone meets across Act 1 Dynamo, Act 2 Dunwoody HS / McAuley Aquatic Center, Act 3 College w/ CSL Showdown + Conference + NCAA D1, Act 4 Trials + Olympics).
- [ ] Build `src/data/colleges.ts` & `src/components/RecruitingPortal.tsx` (Texas/Bob Bowman, Indiana, UGA, Georgia Tech, Stanford, Cal, Michigan, Duke, Wake Forest, Auburn, Vanderbilt, Boston College — gated by Power Points, times, and GPA).
- [ ] Implement dynamic CSS theme switching per stage/school (Dynamo Green/Yellow → Dunwoody Navy/Red → Chosen College Colors → Team USA / Taiwan).
- **Acceptance Criteria:** Can play from Age 14 to career end, choose events, commit to a college, race CSL/Conference/NCAA, and reach Olympic Trials/Olympics.

## Day 3 (Dec 21) — Personalization, BitLife Events & Intro Storyboard
**Goal:** Make the game unmistakably *Thomas's* story.
- [ ] Build `src/components/IntroSequence.tsx` (skippable 15-second animated storyboard: Aug 16, 2012 → Age 5 Branches ribbons → Swimmer of the Week alligator sign → Age 14 Dynamo #85 USA).
- [ ] Build `src/data/events.ts` with 40+ personalized BitLife decision cards:
  - Dynamo squad: Johnny Kucek, Colin Wintermeyer, Yong King Tan, Jerry Tong, Diego & Flavia, Noah Cruceanu, John Koh.
  - SwimAtlanta 0.28s relay revenge vs. Parker Wheeler, Tyler Lyu, John Horback, Preston Wheeler.
  - Charlotte (girlfriend already having Futures cut!), parka-on-the-deck zen, candy/hospitality tent, Minecraft/Clash Royale late nights, Acworth Wave Fest / Lake Lanier 3-mile charity swim.
  - Dunwoody HS / Luke Amerson (mentor & BC rival), CSL Showdown vs. Luke Sandberg (UGA) with Jackpot Swim, Jay Litherland & triplets at Trials/Olympics.
  - Brothers Ryan (hardest to beat!), Andrew, Nicholas + Halligan family debates (Aunt Moira @ Wake Forest, Aunt Amy @ Duke, Aunt Kathleen @ Auburn, Aunt Trisha @ Vanderbilt, Cousin Alex BeMiller @ UGA, Uncle Tim @ GT/Trials).
  - **Taiwan Citizenship Offer** branch before Act 4!
- [ ] Build `src/data/familyLegacy.ts` & **Halligan Family Leaderboard** + Career Recap Card.
- **Acceptance Criteria:** Every act feels distinct, funny, and motivating; portraits render cleanly across stages.

## Day 4 (Dec 22) — Roguelite Balance, Legacy Perks & Audio Polish
**Goal:** Nail the "one more try" addiction and ~10-run Gold curve.
- [ ] Build `src/storage/saveManager.ts` (`localStorage` autosave, PR tracker, Run History, 6 unlockable Halligan Legacy Perks).
- [ ] Write a lightweight balance verification script (`scripts/verifyBalance.ts`) to confirm fresh Run 1 is hard (~5% Gold odds) and Run 8–12 with perks + smart tapering is reliably winnable.
- [ ] Add optional Web Audio API synth (`src/engine/audio.ts`): starting beep, water splash cadence, gold turn chime, crowd roar on finals (with Mute toggle).
- [ ] Integrate all generated portraits (`public/assets/portraits/`) including college-specific portraits.
- **Acceptance Criteria:** Autosave survives browser refresh; Legacy Perks unlock and noticeably help on subsequent runs; difficulty feels challenging but fair.

## Day 5 (Dec 23) — Feature Freeze, Playtesting & Mobile QA
**Goal:** Zero bugs, buttery-smooth mobile & desktop feel.
- [ ] Ryan plays 3–5 full runs on Mac (arrows) and iPhone Safari (thumbs) and tweaks `src/engine/balance.ts` if too easy/hard.
- [ ] Fix any layout overflow on iPhone SE/15/16 screens, touch-delay issues, or contrast bugs across college color themes.
- [ ] Add Christmas dedication splash (*"Merry Christmas 2026, Thomas — From The Branches to Gold."*).
- **Acceptance Criteria:** Feature-complete, zero console errors, production `npm run build` passes.

## Day 6 (Dec 24) — GitHub Pages Deploy & Physical Gift Prep
**Goal:** Live URL + printed Christmas morning reveal.
- [ ] Push independent repo to GitHub and enable **GitHub Pages** (GitHub Actions workflow or `gh-pages`).
- [ ] Verify live HTTPS URL on iPhone Safari → test **Add to Home Screen** icon & offline/local save behavior.
- [ ] Generate QR code pointing to live GitHub Pages URL and print the **Official Olympic Athlete Credential** card (`deliverables/`).
