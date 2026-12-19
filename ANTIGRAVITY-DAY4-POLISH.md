# ANTIGRAVITY DAY 4 POLISH — Streamlined One-Question-at-a-Time Career Hub, Visual Glow-Up & Final 25/25 Portraits

You are polishing **THOMAS: ROAD TO GOLD** based on live playtest feedback.

The new 3D broadcast pool and simplified alternating `←`/`→` *Sprinter* controls tested great! However, the **Career Hub screen** currently looks too much like a dense dark spreadsheet (8 stat boxes + 5 event buttons + 5 wordy training boxes + season log all stacked at once, with Thomas's portrait shrunk to a tiny icon).

**Target player:** A 14-year-old boy who wants a **vibrant, arcade-style sports career game** (*Retro Bowl* / *BitLife* / *FIFA Career*) where he sees **ONE clear, punchy question at a time**, makes quick tap decisions without reading walls of text, and gets instant visual feedback.

---

## PRIORITY 1: Redesign the Career Hub (`src/components/CareerHub.tsx` + `src/App.tsx`)

Extract the `career.screen === 'hub'` view from `src/App.tsx` into a dedicated, visually rich **`src/components/CareerHub.tsx`** component with a **mobile-first, single-screen card layout** (fits cleanly on both desktop and `390×844` iPhone screens with zero clutter):

### 1. Vibrant Sports-Broadcast Backdrop & Hero Athlete Card
- Replace the flat pitch-black background with a dynamic **stage-themed aquatic stadium radial gradient** (subtle glowing pool-light halo behind Thomas + diagonal athletic accent stripes using `theme.primary` and `theme.accent`).
- Put **Thomas's custom portrait front-and-center** (`w-20 h-20 sm:w-24 sm:h-24` with a glowing stage-accent ring and team badge) inside a sleek **Hero Athlete Card** at the top of the hub:
  - **Left:** Big Thomas portrait (`PortraitAvatar`).
  - **Right:** Bold meet title (e.g. `Woodie B Malone • Meet 1/10`), **tappable Event Pill** (`200 BACK ▾` — clicking opens a compact 1-tap event picker sheet instead of taking up a whole permanent box!), and a crisp 1-line **Matchup Strip**: `You: 1:57.16` vs `1st Seed: 1:57.62` (green/gold if you're projected ahead, coral if behind).
- **Only 2 Super-Readable Bars inside the Hero Card:**
  - **`⚡ PEAK`** (`taperBonus` 0–100%, glows gold with `PEAKED!` when ready)
  - **`🔋 ENERGY`** (display `100 - Math.round(career.fatigue)`% so high = green/fresh, `< 25%` = pulsing red `HEAVY LEGS!` — way more intuitive for a 14-year-old than a rising "Fatigue" number!)
- **Hide the 8-Stat Spreadsheet & Season Log by Default:**
  - Remove the 8-box `SPD/END/UW/COMP/BK/FR/FL/BR` grid and the bottom `SEASON LOG` box from the main hub screen!
  - Add a clean **`📊 Stats`** button in the top header (next to `Fam #9`) that opens a lightweight **Athlete Profile & Log Modal** whenever Thomas actually wants to inspect his full stats, stroke ratings, active perks, GPA, or recent log.

### 2. One Crisp Question at a Time (3 Big Visual Choice Cards, NOT 5 Wordy Boxes)
When `career.trainingTurnsLeft > 0`:
- Show a bold, centered prompt heading:
  - e.g. **`WEEK 1 OF 2 — WHAT'S YOUR MOVE?`** (or **`FINAL WEEK BEFORE MEET!`** when `trainingTurnsLeft === 1`).
- Show **ONLY 3 big, colorful, icon-driven quick-tap cards** (not all 5 at once!), designed so a 14-year-old can decide in 1 second:
  - Each card has:
    - A **large vibrant icon badge** (`⚡`, `🏊‍♂️`, `🚀`, `😴`, `📚`) with its own distinct accent tint (not 5 identical dark gray boxes!).
    - A **2-word bold title** (e.g. `POWER SPRINTS`, `YARDAGE GRIND`, `UNDERWATERS`, `REST & TAPER`, `STUDY HALL`).
    - **Zero paragraphs** — replace multi-sentence descriptions with **1–2 crisp color-coded stat chips** (e.g., `+SPD`, `+PEAK`, `+ENERGY`, `+GPA`).
  - **Smart 3-Card Curation Logic:**
    - Always offer 3 distinct, smartly chosen options from `TRAINING_OPTIONS`:
      - **Card 1 (Push):** Alternates or picks between `Power Sprints` and `Yardage Block` based on turn parity / primary event.
      - **Card 2 (Skill / Edge):** `Underwaters & Turns` (or `Study & Recharge` in Act 2 when GPA matters for Stanford/Duke/GT!).
      - **Card 3 (Recovery / Smart Choice):** `Taper & Recovery` (if `fatigue > 65` or `trainingTurnsLeft === 1`, highlight this card with a glowing **`★ SMART PICK`** pill so Thomas immediately understands tapering without reading instructions!).
    - Include a subtle small link underneath (`Show all 5 options`) only if he wants to expand all 5, collapsed by default!
- **Juicy Instant Feedback on Tap:**
  - When Thomas taps a choice card, briefly animate a crisp **floating stat pop banner** (`+4 SPEED ⚡`, `+22% PEAK 🔥`, `+30 ENERGY 🔋`) right above the Hero Card so every single tap feels rewarding and game-like!
- **Race Day Ready State (`trainingTurnsLeft === 0`):**
  - Replace the 3 training cards with a dramatic **Meet Day Hype Card** featuring a huge, glowing, pulsing **`🏊‍♂️ DIVE IN — SWIM [MEET NAME]`** button (plus a small `Swap Event` pill right below it).

---

## PRIORITY 2: Keep Story Event Cards Snappy (`src/components/EventCardModal.tsx`)

Tighten `EventCardModal.tsx` so story moments match the same crisp, punchy energy:
- Make the modal feel like a vibrant sports news / locker-room card (bold colored header bar with an emoji/icon + short punchy title).
- Keep the choices as **big, colorful full-width tap buttons** with clear visual effect badges (`+SPD`, `+ENERGY`, `+GPA`, `+MORALE`) so Thomas never has to squint at dense text.

---

## PRIORITY 3: Verify All 25/25 College Portraits & GitHub Pages Readiness

All **final 6 college portraits** have now been added to `public/assets/portraits/`:
- `thomas-tennessee.jpg`
- `thomas-alabama.jpg`
- `thomas-virginia-tech.jpg`
- `thomas-louisville.jpg`
- `thomas-ohio-state.jpg`
- `thomas-usc.jpg`

1. Verify that **all 29 portraits** (`4` stage portraits + `25/25` Top 25 college portraits) exist in `public/assets/portraits/` and match every `portraitKey` in `src/data/colleges.ts` and `src/theme/stageTheme.ts` with **zero missing files**.
2. Verify `vite.config.ts` has `base: './'` and `public/manifest.webmanifest` uses relative paths (`./icons/...`) so the production `dist/` folder deploys cleanly to GitHub Pages (`https://<username>.github.io/<repo>/`) and works as an iPhone Home Screen PWA.
3. Run `npx tsc --noEmit` and `npm run build` — verify zero errors and summarize your changes cleanly.
