# ANTIGRAVITY DAY 3 & 4 — 3D Pool Overhaul, Pure Sprinter Controls, Story Events, Family Dynasty & Audio Polish

You are continuing work on **THOMAS: ROAD TO GOLD** inside this standalone Vite + React 19 + TypeScript + Tailwind v4 PWA repository.

Before editing any code, inspect `src/engine/raceEngine.ts`, `src/components/PoolCanvas.tsx`, `src/engine/sim.ts`, `src/engine/balance.ts`, `src/data/colleges.ts`, `src/data/meets.ts`, and `src/App.tsx`.

Day 2's career engine (`sim.ts`, `balance.ts`, `colleges.ts`, `meets.ts`, `stageTheme.ts`, `PortraitAvatar.tsx`, `RecruitingPortal.tsx`, `RaceResultsModal.tsx`) is solid and passes production builds. Now we are baking in **live playtest feedback** and completing the **full content + polish pass** so the game is feature-complete for Christmas.

---

## PRIORITY 1: Pure *Sprinter*-Style Simplified Controls (`src/engine/raceEngine.ts`)

Playtesting showed the Day 1/2 moving-cursor + drifting-sweet-spot rhythm bar was too complex and hard to read mid-race. **Remove the drifting sweet-spot / moving-cursor rhythm meter completely.**

Replace it with crisp, immediately intuitive classic ***Sprinter*** mechanics:
1. **Alternating `L` → `R` Speed Tapping (Core Mechanic):**
   - On desktop: `←` / `→` (or `A` / `D`). On mobile/touch: two large, responsive thumb pads (`LEFT` / `RIGHT`) at the bottom of the race screen with clear active highlight showing which side is next.
   - **How speed works:** Alternating `L → R → L → R` cleanly builds momentum and propels Thomas forward—**the faster you alternate cleanly, the faster you swim**, scaled by Thomas's `Speed`, `Technique`, `Taper Bonus`, and current `Stamina`.
   - **Trip / Stumble Penalty (Classic *Sprinter* Feel):** Pressing the **same side twice in a row** (e.g., `L` then `L` before `R`) triggers a brief **Stroke Stumble** (`~0.35s` speed dip + splash wobble + clear `"STUMBLE!"` / `"ALTERNATE!"` flash) so spamming one key doesn't work.
   - **Stamina Management (Simple & Readable):** Sprinting at max tap rate drains the Stamina bar. If Stamina drops into the red (`< 20%`) or if Thomas enters the race with `fatigue > 75` ("Heavy Legs"), top speed caps slightly and stroke recovery slows until he eases off for a beat—rewarding smart pacing on 200m/400m races while letting 50m/100m sprints be pure all-out *Sprinter* tapping.
   - **Stroke Flavor (Simple, Not Confusing):**
     - **Freestyle & Backstroke:** Pure fast alternating `L → R` *Sprinter* tapping.
     - **Butterfly:** Heavier, high-power alternating `L → R` surge cadence (slightly higher speed per clean alternation, higher stamina cost).
     - **Breaststroke:** Pull-kick rhythm using alternating `L` (Pull) → `R` (Kick/Glide) with a longer glide carry after each clean pair.
     - **IM (200/400):** Automatically transitions stroke visuals & feel every leg (Fly → Back → Breast → Free) with a clear on-screen stroke banner.
2. **Crisp Start & Wall Flip-Turn Timing (`Space` / `TURN` button):**
   - Keep the reaction **Start** (`SET` → `BEEP` → tap `Space` or `L`/`R` for an explosive reaction dive / backstroke push-off).
   - As Thomas approaches each wall (`last 3.5m`), show a bold, unmistakable **contracting timing ring** right over the wall / turn button (`PRESS SPACE / TURN!`). Hitting it in the gold zone fires an underwater dolphin-kick breakout burst (`GOLD TURN! +SPEED`). Missing it still turns automatically without getting stuck, just with a slower wall push.
3. **Zero-Friction Controls Hint:** Show a 1-line live prompt during the first 2 seconds of a race: `Alternate ← → fast! Don't tap the same side twice.`

---

## PRIORITY 2: 2.5D / 3D Broadcast-Angle Pool & Realistic Animations (`src/components/PoolCanvas.tsx`)

Playtesting feedback: **do not use a flat 2D top-down pool**. Upgrade `PoolCanvas.tsx` to a **dramatic 2.5D / 3D broadcast-perspective aquatic stadium** rendered smoothly at 60fps on HTML5 Canvas (do **NOT** install Three.js or heavy WebGL packages—keep dependencies minimal and fast on iPhone Safari).

Build a clean perspective projection helper (`project(laneIndex, poolProgressMeters)`) inside `PoolCanvas.tsx`:
- **3D Perspective Pool Geometry:**
  - Elevated broadcast camera angle looking diagonally/down-lane across the pool so lanes **taper in true perspective** toward the far wall/horizon, with visible **3D pool deck walls**, **raised starting blocks** with lane numbers, **touchpads** glowing on the walls, and **overhead 3D backstroke flags** (5m from each end) suspended on perspective poles.
  - **Dynamic Water Surface:** Layered translucent pool blues with animated caustic light shimmers, lane-line buoys (red 5m zones, alternating stage-themed colors), underwater dark-blue T-lines distorted slightly beneath the water, and stadium spotlight reflections on the surface.
  - **Stage-Aware Arena Backdrop:** Subtle upper-deck stadium seating, digital scoreboard banner displaying the current meet name (`DYNAMO INVITATIONAL`, `GHSA STATE @ MCAULEY`, `NCAA CHAMPIONSHIPS`, `LA 2028 OLYMPICS`) and live race clock, colored by the active `StageTheme`.
- **Realistic Animated Swimmers (Depth-Scaled by Lane):**
  - Render articulated swimmers (head with team-colored swim cap + goggles, rotating torso/shoulders, animated reaching arms, kicking legs) scaled by perspective depth.
  - **Distinct Stroke Animations:**
    - *Freestyle:* Alternating over-water arm recovery arcs, rhythmic side head-turn breathing, flutter kick wake.
    - *Backstroke:* Face-up posture, alternating straight-arm windmill recoveries, shoulder roll, water streaming off hands.
    - *Butterfly:* Synchronized double-arm recovery sweep, undulating dolphin body wave, big forward spray.
    - *Breaststroke:* Forward streamline glide, sweeping outward pull, head lift breath, frog-kick burst.
  - **Wake, Foam & Spray Particles:** Dynamic trailing V-shaped foam wakes, bubble trails during underwater dolphin kicks off the walls, and splash droplets on every clean stroke (plus a bigger choppy splash on a stumble).
  - **Highlight Thomas's Lane (Lane 4):** Subtle golden/stage-accent lane glow + floating `"THOMAS"` indicator + live split/place badge (`1ST`, `2ND`, etc.) so the player never loses track of him on mobile screens.

---

## PRIORITY 3: Animated Origin Intro Sequence (`src/components/IntroSequence.tsx`)

Create a sleek, skippable (`Skip Intro` button always visible, plus tap/click to advance) 4-slide animated origin storyboard that plays when starting a brand-new career (and is replayable from the Title/Menu screen):
1. **August 16, 2012 — The Beginning:** Born into the Halligan swimming dynasty.
2. **Age 5 — The Branches:** Collecting his first summer-league ribbons (`25m Free`, `25m Back`), earning the **Swimmer of the Week** alligator yard sign, with Toby the dog cheering from the deck.
3. **Age 14 — Dynamo Swim Club:** `#85 in the USA` in the 200 Back (`1:58.01`), `AAA` cuts across the board, **Coded For Excellence** (`#DynaDNA`).
4. **The Goal — Road to Gold:** Chase the **Futures Cut (`1:52.79`)**, conquer **Dunwoody High School**, earn a **Top 25 NCAA** offer, and stand on top of the **Olympic podium**.

---

## PRIORITY 4: 40 Personalized *BitLife* Story & Decision Events (`src/data/events.ts` + `src/components/EventCardModal.tsx`)

Build a rich, replayable library of **35–40 personalized event cards** across all 4 Acts that trigger between training weeks and big meets (with no repeats within the same run). Every card presents 2–3 meaningful choices with clear stat/fatigue/morale/recruiting/reputation trade-offs and witty, authentic flavor text:

- **Act 1 (Dynamo Swim Club / Peachtree Middle):**
  - **SwimAtlanta 0.28s Relay Revenge:** Teaming up with **Johnny Kucek**, **Colin Wintermeyer**, and **Yong King Tan (King Tan)** after dropping the 400 Medley Relay to SwimAtlanta's **Parker Wheeler** by `0.28s`.
  - **Charlotte's Futures Cut:** Girlfriend **Charlotte** already punched her Futures ticket—use it as fuel for an extra underwater set or take a recovery hang-out day for morale.
  - **Dynamo Crew Shenanigans:** **Jerry Tong** challenges you to a brutal kick set; **Diego** (with younger sister **Flavia** cheering from the stands) bets you on a 50 Back off the blocks.
  - **Acworth Wave Fest & Lake Lanier 3-Mile Open Water:** Brave choppy open water for massive Stamina + Dynamo GRIT boost.
  - **Parka Zen / Candy Raid / Late-Night Minecraft & Clash:** Classic middle-school recovery vs. discipline dilemmas.
- **Act 2 (Dunwoody High School + Futures Chase):**
  - **McAuley Aquatic Center (1996 Olympic Pool) GHSA State:** Chasing **Luke Amerson's** Dunwoody school records under the Olympic rings.
  - **Brother Showdowns:** Racing **Nicholas Halligan** and **Andrew Halligan** (pass them mid-career for a morale surge) and facing **Ryan Halligan**—the hardest brother to beat—in a bragging-rights time trial.
  - **Halligan Family Check-Ins:** Advice and recruiting chirps from **Aunt Trisha** (Vanderbilt), **Aunt Kathleen** (Auburn), **Aunt Moira** (Wake Forest — *spelled M-o-i-r-a*), **Aunt Amy** (Duke), **Cousin Alex BeMiller** (UGA), and **Uncle Tim** (Georgia Tech → U.S. Olympic Trials 200 Fly).
  - **Parents' Alma Mater Pitch:** Fun recruiting mailers from **Miami (Ohio)** and **Buffalo**, plus **Notre Dame**.
- **Act 3 (Top 25 NCAA & College Swimming League):**
  - **CSL 50 Free Skins Showdown:** Going head-to-head against Dunwoody legend **Luke Sandberg** (UGA) and **Luke Amerson** (Boston College) in the College Swimming League.
  - **Coach Bob Bowman's Underwaters (if at Texas) / Ray Looze's Grind (if at Indiana) / Conference Rivalry:** School-flavored training and exam-week balance decisions.
- **Act 4 (Olympic Trials & Olympics):**
  - **Jay Litherland & Triplets Training Camp:** Sharing a lane with Georgia Olympic legends.
  - **Team USA vs. Team Taiwan National Team Spotlight:** Media pressure, final taper discipline, and Olympic Village focus before the Olympic Final.

---

## PRIORITY 5: Halligan Family Dynasty Leaderboard (`src/data/familyLegacy.ts`)

Add a dedicated **"Family Legacy"** tab/modal accessible from the Career Hub showing the ranked Halligan Swimming Dynasty ladder that Thomas climbs over his career:
1. **#10 Nicholas Halligan** (Early Act 1 benchmark — comfortably surpassed)
2. **#9 Andrew Halligan** (Act 1/2 benchmark — comfortably surpassed)
3. **#8 Ryan Halligan** (Hardest brother to beat — requires strong Act 2 / Futures-level Power Points!)
4. **#7 Aunt Trisha** (Vanderbilt)
5. **#6 Aunt Kathleen** (Auburn)
6. **#5 Aunt Moira** (Wake Forest)
7. **#4 Aunt Amy** (Duke)
8. **#3 Cousin Alex BeMiller** (UGA)
9. **#2 Uncle Tim** (Georgia Tech — U.S. Olympic Trials, 200 Fly)
10. **#1 THOMAS HALLIGAN** (Olympic Gold Medalist — unlocked upon winning the Olympic Final!)

Whenever Thomas crosses a family member's career milestone/power threshold, display a celebratory toast/badge (`PASSED RYAN HALLIGAN ON THE FAMILY LEADERBOARD!`).

---

## PRIORITY 6: Roguelite Meta-Progression & Persistent Save Manager (`src/storage/saveManager.ts`)

Upgrade persistence so every run feels rewarding (~10-run arc to Olympic Gold, tunable in `balance.ts`):
- Save **Career Run History**, **All-Time Personal Bests (PRs)** per event, **Legacy Points** earned at the end of every career (based on furthest Act reached, Futures/NCAA/Olympic cuts, and medals), and **6 Unlockable Halligan Legacy Perks** that carry into future runs:
  1. **Branches Ribbons** (+4 starting Speed)
  2. **Parka Zen** (-15% training fatigue gain)
  3. **Dynamo Grit (#DynaDNA)** (+12% taper peak bonus)
  4. **Bob Bowman Underwaters** (+15% gold flip-turn boost)
  5. **Uncle Tim's Trials Mindset** (+12% race stamina recovery)
  6. **Halligan Bloodline** (+12% NCAA recruiting prestige & scholarship offers)
- Include a clean **Legacy Shop / Trophy Case** modal on the Title & Post-Career summary screen so Thomas immediately sees what he unlocked and wants to hit **"Start Next Career"**.

---

## PRIORITY 7: Web Audio API Sound Engine (`src/engine/audio.ts`)

Add a zero-asset **Web Audio API** sound synthesizer (gracefully unlocked on first user tap/click, with a persistent **Mute / Sound** toggle button in the top HUD):
- Crisp starter beep (`Take your mark... BEEP!`)
- Subtle filtered noise water splash on alternating strokes (lower dull thud on a stumble)
- Bright harmonic chime on a **Gold Flip Turn**
- Celebratory arpeggio fanfare on **New PR**, **Cut Achieved (Futures / NCAA / Olympic)**, **Family Milestone Passed**, and **Olympic Gold**

---

## PRIORITY 8: Portrait Wiring Check

Confirm that all 25 colleges in `src/data/colleges.ts` point to `/assets/portraits/thomas-<slug>.jpg` (`texas`, `indiana`, `uga`, `gt`, `notre-dame`, `miami-ohio`, `buffalo`, `wake-forest`, `duke`, `auburn`, `vanderbilt`, `boston-college`, `cal`, `florida`, `stanford`, `asu`, `nc-state`, `uva`, `michigan`, `tennessee`, `alabama`, `virginia-tech`, `louisville`, `ohio-state`, `usc`), and that `PortraitAvatar.tsx` cleanly falls back to a styled crest badge if any image hasn't been dropped in yet.

---

## Verification Checklist Before Finishing
1. Run `npm run build` and `npx tsc --noEmit` — zero TypeScript or Vite build errors.
2. Verify all 19 currently saved portraits in `public/assets/portraits/` load cleanly with zero 404s.
3. Verify the simplified *Sprinter* controls (`←`/`→` alternating + `Space` turn + mobile touch pads) feel snappy and responsive, and that `PoolCanvas.tsx` renders the 2.5D/3D perspective pool cleanly on both desktop and mobile viewports (390×844 iPhone viewport).
4. Summarize every file created/modified and any balance numbers you tuned.
