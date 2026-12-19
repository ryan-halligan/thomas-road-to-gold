# ANTIGRAVITY V3 — Brisbane 2032 Olympic Walkout, Always-Visible Age Badge, Optimal Pacing Gauge & Real Family Intro Photos

You are executing **V3 Polish** of **THOMAS: ROAD TO GOLD** based on Ryan's live playthrough and deployment feedback.

---

## PRIORITY 1: Always Show Thomas's Age in the Top-Left Corner (`src/App.tsx`)

- In the persistent top career header, place a bold, unmistakable **`AGE {career.age}`** pill in the **top-left corner** (right next to or overlaying the top-left of the portrait/stage badge) so Thomas's age is ALWAYS clearly visible on every single career screen (Hub, Race, Recruiting, Results, Walkout).
- Update age progression to match Thomas's real birthday (**August 16, 2012**) leading right into **Brisbane 2032**:
  - **Act 1 (Dynamo Swim Club):** Age `14` → `15`
  - **Act 2 (Dunwoody High School):** Age `15` → `16` → `17`
  - **Act 3 (NCAA Top 25 College):** Age `18` → `19`
  - **Act 4 (Brisbane 2032 Olympic Trials & Olympics):** Age `19` (Trials) → **`20` (Brisbane 2032 Olympic Games!)**

---

## PRIORITY 2: Make BRISBANE 2032 the Big Olympics + Cinematic Olympic Walkout (`src/components/OlympicWalkoutModal.tsx`, `meets.ts`, `sim.ts`)

1. **Brisbane 2032 Branding:** Update all Act 4 Olympic references, stadium scoreboards, and Career Complete banners to **`Brisbane 2032 Olympic Games`** (`BRISBANE 2032`).
2. **NBC-Style Olympic Finals Walkout Production (`src/components/OlympicWalkoutModal.tsx`):**
   - Right before every **Brisbane 2032 Olympic Final** (and Olympic 4×100 Medley Relay), display a dramatic, animated **Olympic Arena Walkout Screen** (with a `Skip` button in the corner):
     - Darkened stadium spotlight beams + glowing gold Olympic banner (`BRISBANE 2032 • OLYMPIC FINAL`).
     - Animated **Lane-by-Lane Intro Strip** revealing the other finalists in Lanes 1–8 (country flag/tag, rival name, seed time), building tension.
     - Center spotlight reveal on **LANE 4 — THOMAS HALLIGAN** with his Team USA or Team Taiwan portrait, event name, stamina/peak status, and a huge glowing **`🏊‍♂️ WALK OUT TO THE BLOCKS →`** button + crowd swell/horn audio!

---

## PRIORITY 3: Crystal-Clear Optimal Pacing Gauge & Goldilocks Difficulty (`PoolCanvas.tsx`, `raceEngine.ts`, `balance.ts`)

Playtest feedback: *V2 felt slightly too hard, and it wasn't obvious what the optimal taps/sec is or how to use the stamina bar.*

1. **Make Optimal Pacing Instantly Obvious (`PoolCanvas.tsx`):**
   - Add a **color-coded Live Pace Zone badge** right on the race status strip next to `TAPS/S`:
     - **`🟢 CRUISE (3.0–4.5/s)`** — Efficient race pace; preserves Stamina on Laps 1–3!
     - **`🔥 KICK! (4.6+/s)`** — Max overdrive speed; burns Stamina fast (perfect for the final 50m kick or 100m sprints!).
     - **`🔴 LACTIC (<20% STM)`** — Ease off for 1 second to recover!
   - Add a **white moving "Ideal Stamina Pace" tick mark** directly on the Stamina bar (which moves smoothly from `100%` at the start toward `10%` at the finish wall) so Thomas can see at a glance whether he's pacing right on target to empty the tank right at the touch!
   - Add a crisp 1-line strategy tip on the `STEP ONTO BLOCKS` overlay:
     `Pacing Tip: Cruise at 3–4 taps/s early, then UNLEASH 5+ taps/s on the final lap to finish at 0% stamina!`
2. **Goldilocks Difficulty Re-Tune (`balance.ts` + `raceEngine.ts`):**
   - Ease overall difficulty back by **~12–15%** from V2 Part 1 (slightly softer Act 1–2 rival speed factors and slightly gentler stamina burn in the `3.0–4.5 taps/s` cruise zone).
   - Goal: Smart pacing + Gold Turns lets Thomas win Act 1 & Act 2 meets fairly on Run 1, fight tooth-and-nail in Act 3 NCAA, and need **~3–5 runs of Legacy Perks** to capture **Brisbane 2032 Olympic Gold**!

---

## PRIORITY 4: Real Family & Swimming Photos in the Origin Intro (`src/components/IntroSequence.tsx`)

Five real, web-optimized Halligan family & swimming photos are now saved in `public/assets/intro/` (reference them with relative `./assets/intro/...` paths for GitHub Pages!):
1. `./assets/intro/intro-sign.jpg` — **The Branches Roots:** Age-5 ribbons & Thomas holding his **Swimmer of the Week** alligator yard sign!
2. `./assets/intro/intro-family-pool.jpg` — **The Halligan Swimming Dynasty:** Poolside with **Aunt Amy** and all the Halligan brothers!
3. `./assets/intro/intro-litherlands.jpg` — **Dreaming of the Olympics:** The Halligan brothers in UGA gear with the **Litherland triplets**!
4. `./assets/intro/intro-mcauley.jpg` — **McAuley Aquatic Center ('96 Olympic Pool):** Thomas with the Branches Gators crew, Max, and Ryan!
5. `./assets/intro/intro-dynamo.jpg` — **Age 14 — Dynamo Swim Club:** Woodie B Malone Meet Day (`#85 USA` in 200 Back), chasing **Futures** and **Brisbane 2032 Gold**!

Upgrade `IntroSequence.tsx` to a **5-slide animated photo storyboard** displaying each real photo in a sleek Polaroid / sports-documentary frame (with subtle Ken Burns zoom animation, caption, progress dots, tap/Next button, and `Skip Intro`).

---

## Verification Checklist
1. Run `npx tsc --noEmit` and `npm run build` — zero errors.
2. Verify all **5 intro photos** (`public/assets/intro/intro-*.jpg`) and **29 portraits** (`public/assets/portraits/thomas-*.jpg`) exist in `dist/assets/`.
3. Verify `AGE` pill renders top-left, `Brisbane 2032` branding + `OlympicWalkoutModal` trigger before Olympic Finals, and pacing zones + Goldilocks balance pass headless checks.
