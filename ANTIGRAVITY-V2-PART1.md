# ANTIGRAVITY V2 (PART 1) — Harder Roguelite Balance, Deeper 4-Act Season Ladder, Stage Welcome Screens, Multi-Event Olympics, Taiwan Naming & Clear IM vs. Backstroke

You are executing **V2 Part 1** of **THOMAS: ROAD TO GOLD** based on a full live playthrough.

The simplified Career Hub and alternating *Sprinter* controls feel great, and all 29/29 portraits are verified. Now we are upgrading the **challenge, realism, and career depth** across every stage.

---

## PRIORITY 1: Make the Game Significantly Harder (True Roguelite Curve)

Playtest feedback: **winning 1st place every race and winning Olympic Gold on Run 1 (even as Taiwan) was way too easy.**

Rebalance `src/engine/balance.ts`, `src/engine/raceEngine.ts`, `src/data/meets.ts`, and `src/engine/sim.ts`:
1. **Run 1 Ceiling = Realistic Challenge:**
   - With `0` Legacy Perks on Run 1, Thomas should have to fight hard to win Act 2 State/Juniors, face tough Top 25 NCAA rivals in Act 3, and realistically finish **Olympic Trials contender or 5th–8th in the Olympic Final** unless the player executes near-perfect tapering, pacing, and gold turns.
   - Winning **Olympic Gold** should genuinely reward unlocking **Halligan Legacy Perks** across multiple runs (~4–8 runs to Gold).
2. **Tougher Rival AI & Stamina Pacing (`raceEngine.ts`):**
   - Increase Act 2–4 rival speeds and give top rivals sharper wall turns and a **final-50m finishing kick** so they punish sloppy tapping or entering a race tired.
   - Tighten Stamina drain on `200`-distance events: mindlessly mashing at max speed from Lap 1 should drop Stamina below `20%` by the final lap (`LACTIC ACID!` speed cap), rewarding smart controlled pacing + an all-out final-50 kick.
   - **Taiwan Funding Penalty Must Bite:** Set `taiwanTrainingBuffMult` to `0.72` (`-28%` training growth) and keep Olympic Final rivals world-class regardless of whether Thomas represents Team USA or Team Taiwan—making a **Team Taiwan Olympic Gold** an ultra-rare, legendary underdog achievement rather than an easy shortcut!

---

## PRIORITY 2: Call It "Taiwan" Everywhere (Never "Chinese Taipei")

Do a full project-wide replacement across `src/App.tsx`, `src/data/meets.ts`, `src/data/events.ts`, `src/engine/sim.ts`, `src/theme/stageTheme.ts`, `src/components/RaceResultsModal.tsx`, `src/components/CareerHub.tsx`, etc.:
- Replace every user-facing occurrence of `"Chinese Taipei"` with **`Taiwan`** or **`Team Taiwan`** (use tag `TWN` or `TAIWAN`).

---

## PRIORITY 3: Exact Corrected Rival & Cast Roster (`src/data/meets.ts` + `src/data/events.ts`)

Make sure these exact real-life names and schools are used (do NOT use typos like "Luke Samberg" or "Ian Gomes"):
- **Luke Sandberg** — **UGA** (Dunwoody HS → University of Georgia; featured in SEC/CSL/College rivalries)
- **Lucas Waasdorp** — **Colorado School of Mines** (featured in College/CSL/National rival lanes & story events)
- **Ian Combs** — **NCAA** (featured in NCAA/College rival lanes & story events)
- Keep all existing verified cast: **Luke Amerson** (Dunwoody HS → Boston College), **Parker Wheeler** (SwimAtlanta), **Johnny Kucek**, **Colin Wintermeyer**, **Yong King Tan (King Tan)**, **Jerry Tong**, **Diego & Flavia**, **Charlotte**, **Jay Litherland**, and the **Halligan Family Dynasty**.

---

## PRIORITY 4: Expanded, Realistic Season Ladder in EVERY Stage (`src/data/meets.ts` + `src/engine/sim.ts`)

Playtest feedback: *Don't jump straight to State in High School, straight to Nationals in College, or straight to a single Olympic Final!*

Expand the milestone ladder from 10 meets to **12 structured milestone meets + Multi-Event Olympic Finals** (migrate older `localStorage` saves safely):

- **Act 1 — Dynamo Swim Club (Age 14–15):**
  1. **Woodie B Malone Invitational** (Dynamo Swim Center — season opener)
  2. **Dynamo vs. SwimAtlanta Dual Showdown** (Chamblee, GA — rival Parker Wheeler)
  3. **Georgia Age Group State / Futures Qualifier** (Chase the `1:52.79` Futures cut!)
- **Act 2 — Dunwoody High School (Age 15–17):**
  4. **Dunwoody vs. Chamblee Dual Meet** (DeKalb County rivalry — first real meet swimming for Dunwoody HS!)
  5. **DeKalb County Championships** (County title!)
  6. **GHSA State Championships** (McAuley Aquatic Center, 1996 Olympic Pool — chase Luke Amerson's Dunwoody record!)
  7. **Speedo Winter Juniors** (National recruiting showcase → triggers Top 25 Recruiting Portal!)
- **Act 3 — Top 25 NCAA College Career (Age 18–21):**
  8. **College Rival Dual Meet** (Dynamically named based on Thomas's committed school! e.g. `Georgia Tech vs. Georgia`, `Texas vs. Cal`, `Indiana vs. Michigan`, `Duke vs. NC State`, `Florida vs. Auburn`, `UVA vs. Virginia Tech`, `Ohio State vs. Michigan`, `USC vs. Stanford`, `Miami (OH) vs. Buffalo`, with a smart default rival for every school!)
  9. **College Swimming League (CSL) Showdown** (High-energy league showdown featuring **Luke Sandberg** @ UGA, **Luke Amerson** @ BC, **Lucas Waasdorp** @ Colorado School of Mines, and **Ian Combs**!)
  10. **Conference Championships** (Dynamically titled using Thomas's committed school's conference: `ACC Championships`, `SEC Championships`, `Big Ten Championships`, `MAC Championships`, etc.)
  11. **NCAA Division I Championships** (National title showdown featuring **Ian Combs**, **Luke Sandberg**, and **Lucas Waasdorp** → triggers Team USA vs. Team Taiwan Olympic Path!)
- **Act 4 — Olympic Trials & Multi-Event Olympic Games (Age 22):**
  12. **Olympic Trials** (`U.S. Olympic Trials` or `Taiwan Olympic Trials` — Top 2 qualifies for the Olympic Games!)
  13. **Multi-Event Olympic Games (`src/components/OlympicScheduleModal.tsx`):**
      - After qualifying at Trials, open a sleek **Olympic Event Picker** where Thomas chooses **1, 2, or 3 Olympic Events** to swim (`200 Back`, `100 Back`, `200 IM`, `200 Free`, `200 Fly`).
      - **Real Stamina Carry-Over Trade-Off:**
        - **1 Event Selected:** `100%` Peak & `100%` Energy — best odds for Olympic Gold.
        - **2 Events Selected:** Event 1 at `95%` Energy, Event 2 carries over fatigue (`~78%` Energy) — chance for 2 medals!
        - **3 Events Selected:** Event 1 at `90%`, Event 2 at `70%`, Event 3 at `52%` Energy — brutal Phelps-style gauntlet!
      - Thomas races each selected Olympic Final in sequence, collecting an **Olympic Medal Tally** (`🥇 Gold`, `🥈 Silver`, `🥉 Bronze`) displayed on the Career Complete screen!

---

## PRIORITY 5: Animated Full-Screen Stage Welcome Screens (`src/components/StageTransitionModal.tsx`)

Whenever Thomas enters a new stage of his career, display a celebratory, animated full-screen **Stage Welcome Screen** with his updated portrait, stage colors, and a bold `"LET'S GO →"` button:
- **Entering Act 2:** `"WELCOME TO DUNWOODY HIGH SCHOOL!"` (Dunwoody Navy & Gold, `thomas-dunwoody.jpg`, subtitle: `"Wildcats Varsity • First up: Dunwoody vs. Chamblee!"`)
- **Committing to College (Act 3):** `"CONGRATULATIONS ON YOUR COMMITMENT! WELCOME TO [COLLEGE NAME]!"` (School's exact primary/accent colors, Thomas's exact mascot-jacket portrait `thomas-<slug>.jpg`, conference pill, `"First up: College Rival Dual Meet!"`)
- **Entering Act 4:** `"WELCOME TO TEAM USA!"` or `"WELCOME TO TEAM TAIWAN!"` (`thomas-usa.jpg` or `thomas-taiwan.jpg`, Olympic rings glow, `"Road to the Olympic Games!"`)

---

## PRIORITY 6: Make IM Unmistakably Different From Backstroke (`PoolCanvas.tsx` + `raceEngine.ts`)

Playtest feedback: *Backstroke and IM didn't look or feel distinct enough.*

Upgrade both visuals and feel for `200 IM`:
1. **Bold Live Stroke Indicator:** Show a prominent, color-coded **Current Stroke Pill** right above the pool canvas on every lap of an IM (`🦋 LAP 1: BUTTERFLY` → `🔄 LAP 2: BACKSTROKE` → `🐸 LAP 3: BREASTSTROKE` → `⚡ LAP 4: FREESTYLE`), plus a dramatic 1.2s mid-pool banner on each stroke change.
2. **Exaggerated Distinct Stroke Animations (`PoolCanvas.tsx`):**
   - **Butterfly:** Wide synchronized double-arm over-water sweep + pronounced dolphin body wave + large forward spray burst.
   - **Backstroke:** Clearly face-up silhouette with alternating straight-arm windmill arcs and upward-facing goggles.
   - **Breaststroke:** Distinct wide outward arm sweep + visible forward streamline glide + wide frog-kick splash.
   - **Freestyle:** High-elbow alternating recovery + visible rhythmic side-breathing head turn.
3. **Distinct Control Feel (`raceEngine.ts`):**
   - **Butterfly:** Heavier surge per clean alternation, `1.35×` stamina cost.
   - **Breaststroke:** `PULL (L)` → brief glide carry → `KICK (R)` (tapping faster than the glide cadence wastes a little momentum; crisp `PULL ... KICK` glides fast!).
   - **Backstroke & Freestyle:** Snappy alternating *Sprinter* tapping (with Freestyle having slightly higher top sprint cadence).

---

## PRIORITY 7: Fix the Day 4 Stat Pop vs. Story Event Overlap (`src/engine/sim.ts` + `src/App.tsx`)

- Right now, every training tap immediately pops `EventCardModal`, covering the floating `+SPEED ⚡` pop animation.
- Change story event trigger chance in `applyTrainingTurn` to **~55%** (guaranteed at least 1 event per meet cycle so Thomas still sees tons of hilarious personalized cards, without blocking every single click), and let the floating stat pop display cleanly for `~350ms` before opening the event modal when one triggers.

---

## Verification Checklist
1. Run `npx tsc --noEmit` and `npm run build` — zero errors.
2. Verify zero occurrences of `"Chinese Taipei"`, `"Luke Samberg"`, or `"Ian Gomes"` remain in `src/`.
3. Run a headless simulation check confirming:
   - All 12 milestone meets + 1/2/3-event Olympic schedule advance cleanly with stage transitions.
   - Run 1 (0 perks) as Taiwan or USA is genuinely challenging (not an automatic 1st-place sweep!).
   - `200 IM` switches strokes cleanly across all 4 laps with distinct stroke physics.
4. Report back with your summary so we can immediately kick off **V2 Part 2** (Playable Relays, Broadcast Camera + Photo-Finish, Omega Splits & Cut Tracker, Official Visits Recruiting, and Tech Suit Locker)!
