# ANTIGRAVITY V4 (FINAL POLISH) — 5 Surgical Playtest Fixes From Live Mobile & Desktop QA

Live QA on `https://ryan-halligan.github.io/thomas-road-to-gold/` (zero console errors, all 34 images loaded!) surfaced **5 exact, high-impact fixes**. Implement all 5 cleanly without changing the core architecture or physics.

---

## FIX 1: Synchronize Perfect Flip-Turn Visuals (`src/components/PoolCanvas.tsx` + `src/engine/raceEngine.ts`)

**Bug:** The `TURN` button currently flashes hot and says `PRESS SPACE / TURN!` *before* the actual gold timing window opens, tricking players into pressing early (`0/3` gold turns).

**Fix:**
- Expose a clean `turnInGoldWindow: boolean` (exact same threshold used by `triggerActionButton` for a Gold Turn) on the `HudSnapshot` / `RaceState`.
- During the wall approach (`turnWindowOpen && !turnInGoldWindow`):
  - Status strip shows **`GET READY TO TURN...`** (calm sky/white cue).
  - Center button shows **`READY`** (subtle border highlight, NOT full gold flash).
- The exact instant `turnInGoldWindow` becomes `true`:
  - Status strip flashes **`TURN NOW!`** in bright gold.
  - Center button flashes **`TURN NOW!`** in glowing gold (`theme.accent`) synced 1-to-1 with the contracting canvas ring turning gold and the engine's Gold Turn scoring window!

---

## FIX 2: Prevent Accidental Double-Tap Training (`src/components/CareerHub.tsx` + `src/App.tsx`)

**Bug:** Two quick taps in the same spot can complete *both* training weeks before the `380ms` delayed story event modal opens, causing an accidental second training pick under the player's thumb.

**Fix:**
- Add a brief input lock (`isTransitioning` / `trainingLocked` state) triggered immediately when a training card is tapped:
  - Disable all training cards (and `Skip to Meet`) for **`450ms`** (and keep them disabled whenever a pending story event timer or `activeEvent` modal is open).
  - Preserve the floating **`+SPEED ⚡`** / **`+PEAK`** stat pop animation cleanly during that lock before the story modal appears.

---

## FIX 3: Fix Opening Photo Crop & Personalize the Title Screen (`src/components/IntroSequence.tsx` + `src/App.tsx`)

1. **Fix Slide 1 (`./assets/intro/intro-sign.jpg`) Crop (`IntroSequence.tsx`):**
   - `intro-sign.jpg` is a vertical portrait photo (`623×960`) and centered `object-cover` currently crops out **Thomas's eyes**!
   - Update Slide 1's image framing (`object-contain bg-slate-950` or `object-cover object-[50%_15%]` inside an appropriately proportioned frame) so **both Thomas's entire face/eyes AND the full "Swimmer of the Week" alligator sign** are 100% visible on both desktop and `390×844` mobile!
   - Verify Slides 2–5 also use `object-[50%_25%]` (upper-center bias) so nobody's head is ever clipped.
2. **Personalize the Title Screen Subtitle (`App.tsx`):**
   - Replace the generic feature-list subtitle (`"3D broadcast-angle Sprinter swimming, 40 personalized story events..."`) with a direct, hype personal challenge addressed to Thomas:
     > **Thomas, you're 2.02 seconds from AAAA. Can you beat Parker and make it to Brisbane 2032?**

---

## FIX 4: Clear, Non-Contradicting Stamina Pacing Cues (`src/components/PoolCanvas.tsx`)

**Bug:** The pre-race card says to cruise at 3–4 taps/s, but the opening race banner says "Alternate fast!" and mentions finishing at 0% stamina (even though good pacing often finishes with 35–50% stamina left).

**Fix:**
- Update the pre-race tip on `STEP ONTO BLOCKS` to:
  `Cruise at 3–4 taps/s early, follow the white target line, then unleash 5+ taps/s on the final lap!`
- Replace the opening race banner and live status strip messages with clean, contextual cues that never contradict each other:
  - **First 2.5s of race:** `Alternate L/R • Cruise at 3–4 taps/s`
  - **Early/mid race (laps before final 50):** Show subtle hint `White line = stamina target` alongside the live Pace Zone (`🟢 CRUISE` / `🔥 KICK`)
  - **Final length (final 50):** Flash **`🔥 SPRINT NOW! 5+ taps/s`**
  - **Low stamina (`< 20%`):** Flash **`🔴 EASE OFF! RECOVER STAMINA`**

---

## FIX 5: Clean Up Mobile (`375px` & `390px`) Header & Scoreboard Overlap (`src/App.tsx` + `src/components/PoolCanvas.tsx`)

**Bug (confirmed at `390×844`):**
- `ACT 1` badge overlaps `Gear` by ~11px; the team name shrinks to `0px` width; secondary age truncates to `AGE...`; header buttons are only `29–32px` tall.
- Inside the 3D canvas scoreboard, the meet name collides with the clock once the clock passes `1:00.00`.
- During `200 IM` breaststroke, the combo counter wraps to a second line and shifts the pool canvas vertically.

**Fix:**
1. **Compact, Touch-Friendly Header (`App.tsx`):**
   - Make header action buttons crisp **`min-h-[40px] min-w-[40px]`** (or `44px` tap area) icon+short-label pills (`🩳`, `📊`, `Fam`, `🔊`, `Menu`) with `shrink-0` and tight spacing so there is **ZERO overlap at both `375px` and `390px` widths**.
   - Keep **Thomas's portrait + top-left `AGE {age}` badge + readable team name** (`Dynamo`, `Dunwoody`, `[College]`, `Team USA`, `Team Taiwan`) cleanly visible—move secondary details (`Meet X/10 • 786p • GPA 3.45`) into the `📊 Stats` modal (or Hero Card) so nothing truncates to `AGE...`.
2. **In-Canvas Scoreboard Collision Fix (`PoolCanvas.tsx`):**
   - Measure/cap the left meet title width to `boardW - 108` (with clean ellipsis truncation on narrow screens) so it **never collides with the right-aligned `1:54.24` race clock**.
3. **Zero Vertical Pool Shift (`PoolCanvas.tsx`):**
   - Keep the top Omega scoreboard metadata row (`distance • stroke • combo • badges`) strictly `flex-nowrap overflow-hidden whitespace-nowrap` with fixed row height so the `200 IM` combo badge never wraps onto a second line or shifts the pool canvas!

---

## Verification Checklist
1. Run `npx tsc --noEmit` and `npm run build` — zero errors.
2. Verify all 5 fixes cleanly:
   - `turnInGoldWindow` syncs `GET READY` vs `TURN NOW!` with the engine's Gold Turn window.
   - Rapid double-tapping a training card cannot consume 2 weeks at once.
   - `intro-sign.jpg` shows Thomas's full face/eyes + alligator sign.
   - Mobile header (`375px` & `390px`) has zero overlapping elements and `>= 40px` touch targets; canvas scoreboard title never collides with the clock; IM combo row never wraps.
3. Report back with your concise summary so we can push this final polish commit live to GitHub Pages!
