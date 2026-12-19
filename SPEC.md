# THOMAS: ROAD TO GOLD — Master Game Specification (`SPEC.md`)

**Gift Target:** Thomas Halligan (born August 16, 2012)
**Hard Deadline:** December 25, 2026 (Feature-complete target: Dec 23; QA & gift print: Dec 24)
**Repository Isolation:** Completely independent from RH OS and all other personal repositories.
**Hosting & Cost:** Free static hosting on **GitHub Pages**. Zero backend, zero paid APIs, zero recurring costs.
**Platform:** Single responsive **PWA** (Desktop + Mobile iPhone Safari "Add to Home Screen" with custom app icon) + `localStorage` local saves.

---

## 1. Core Concept & Tone
**Genre:** Hybrid Sports Career Simulation (*BitLife*-style decisions + training/taper strategy) + Playable *Sprinter*-style Swim Races + Roguelite Meta-Progression.
**Run Length:** 10–15 minutes per full career run.
**Tone:** Grounded, motivating, and genuinely proud of Thomas's real swimming journey—blended with sharp *BitLife*-style humor, sibling banter, and pool-deck inside jokes.
**Difficulty Target:** Tuned so Thomas takes roughly **10 runs** (~5–10% Olympic Gold win rate early on, rising as he masters taper timing, stroke rhythm, and unlocks Halligan Legacy Perks). All tuning levers live in a single file (`src/engine/balance.ts`) so Ryan can easily adjust difficulty during playtesting.

---

## 2. Dynamic Stage Visual Identity (Evolving Themes)
The UI palette and scoreboard styling evolve with Thomas's career—**not** Olympic-themed the entire time:
1. **Intro Flashback (Ages 5–13):** Nostalgic summer-league warm green/gold (*The Branches* Gators, Age-5 ribbons, *Swimmer of the Week* alligator sign, dog Toby, bananas, Lake Lanier 3-mile Swim Across America).
2. **Act 1 — Dynamo Swim Club (Age 14):** **Dynamo Kelly Green (`#009A44`) & Electric Yellow (`#D6E800`)**, slogan **"Coded For Excellence"** (`#DynaDNA`, `Dynamo GRIT`).
3. **Act 2 — Dunwoody High School (Ages 15–17):** **Dunwoody Wildcats Navy (`#0B1F3A`) & Crimson Red (`#C8102E`)**, culminating at **McAuley Aquatic Center (Georgia Tech — Site of the 1996 Olympics)**.
4. **Act 3 — NCAA College Dynasty (Ages 18–21):** **Dynamic School Colors** matching whichever college Thomas commits to (e.g., Texas Burnt Orange `#BF5700`, Indiana Crimson `#990000`, UGA Red/Black `#BA0C2F`, GT Old Gold/Navy `#B3A369`, Stanford Cardinal `#8C1515`, Duke Royal `#003087`, Wake Forest Old Gold/Black `#9E7E38`, Auburn Navy/Orange, Vanderbilt Gold/Black, Boston College Maroon/Gold).
5. **Act 4 — Trials & The Olympics (Ages 21–22):** **Team USA Navy/Red/White/Gold** — OR **Chinese Taipei (Taiwan) Royal Blue/White/Red** if he accepts the unlockable Taiwan citizenship long-shot branch.

---

## 3. Authentic Starting Profile & Cast

### Starting Swimmer: Thomas Halligan (Age 14, Peachtree Middle / Dynamo Swim Club)
Real verified baseline times (SCY) from MySwimIO (Dec 2026):
- **200 Backstroke (Signature Event):** `1:58.01` (AAA, #85 USA, #4 GA, #2 DYNA, 778 Power Pts)
- **100 Backstroke:** `54.90` (AAA, #161 USA, #1 DYNA, 771 Power Pts)
- **400 IM:** `4:21.91` (AAA, #184 USA, #1 DYNA, #3 GA, 724 Power Pts)
- **200 IM:** `2:03.21` (AAA, #265 USA, 712 Power Pts)
- **200 Freestyle:** `1:53.06` (AA, 629 Power Pts)
- **100 Freestyle:** `51.91` (AA, 640 Power Pts)
- **500 Freestyle:** `5:06.10` (AA, 609 Power Pts)
- **200 Butterfly:** `2:10.38` (A — chasing Uncle Tim's signature event!)

**Personality & Flavor:** Laid-back outside the pool, sits quietly in his parka before races, locks in when he hits the water, loves candy (Sour Patch Kids / hospitality tent raids), plays Minecraft & Clash of Clans/Royale, watches MrBeast.

### Real Cast, Teammates, Rivals & Family Dynasty
- **Dynamo Squad:**
  - **Relay Brothers (Real 2026 LC State 200 & 400 Medley Relay):** **Johnny Kucek**, **Colin Wintermeyer**, **Yong King Tan (King Tan)** — lost to SwimAtlanta *twice* at 2026 LC Age Group State (`1:54.50 vs 1:53.80` in 200 MR, and `4:10.48 vs 4:10.20` — by **0.28 seconds** — in 400 MR!).
  - **Teammates & Friends:** **Jerry Tong**, **Diego** (and younger sister **Flavia**), **Noah Cruceanu**, **John Koh**, **Charlotte** (his Dynamo girlfriend who *already* has a Futures cut — prime comedic/motivational event arc!).
- **Club Rivals (SwimAtlanta):** **Parker Wheeler** (main rival!), plus SwimAtlanta's state relay squad (**Tyler Lyu**, **John Horback**, **Preston Wheeler**).
- **Dunwoody HS & College Rivals/Mentors:**
  - **Luke Sandberg** (Dunwoody HS legend → **UGA** Sophomore, competed in the 2026 **College Swimming League (CSL)** 50 Free Skins) — featured in the **CSL Showdown**!
  - **Luke Amerson** (Dunwoody HS standout → **Boston College**) — appears BOTH as a Dunwoody HS senior mentor/record benchmark in Act 2 and an ACC/CSL opponent in Act 3.
- **Olympic / National Standouts:** **Jay Litherland** (Olympic Silver Medalist, UGA) and the **Litherland Triplets** (Jay, Mick, Kevin) as high-tier Trials/Olympic standouts.
- **The Halligan Family Swimming Dynasty (Leaderboard Benchmarks):**
  1. **Nicholas Halligan** & **Andrew Halligan** (brothers — start slightly ahead of Age-14 Thomas; he comfortably eclipses them mid-career).
  2. **Ryan Halligan** (brother — **hardest brother to beat**, late high-school/early-college benchmark with hilarious brotherly trash-talk events!).
  3. **Aunt Trisha** (Vanderbilt)
  4. **Aunt Kathleen** (Auburn)
  5. **Aunt Moira** *(spelled M-o-i-r-a)* (Wake Forest)
  6. **Aunt Amy** (Duke)
  7. **Cousin Alex BeMiller** (UGA)
  8. **Uncle Tim** (Georgia Tech → **U.S. Olympic Trials** in 200 Butterfly — the family gold standard to tie/beat!)
  9. **#1 in the Halligan Family:** **Thomas Halligan — Olympic Gold Medalist**.

---

## 4. Progression, Attributes, Events & Recruiting

### Playable Events (Player Can Switch Between Seasons)
Thomas can choose his primary event focus before each season:
- **200 Backstroke** (default / signature)
- **100 Backstroke**
- **200 Freestyle**
- **200 IM** (4-stroke medley!)
- **200 Butterfly** (Uncle Tim's legacy event)

### Attributes & Stroke Ratings (0–100)
- **Core Physical/Mental Attributes:**
  - `Speed` (top stroke velocity & sprint finish)
  - `Endurance` (stamina capacity & 3rd/4th-lap hold)
  - `Underwaters` (15m dolphin-kick surge speed off start & every wall)
  - `Composure` (widens rhythm sweet spot & turn window under big-meet pressure)
  - `GPA` (0.0–4.0 scale; gates academic/elite recruiting offers like Stanford, Duke, GT, Michigan)
- **Stroke Ratings:** `Backstroke`, `Freestyle`, `Butterfly`, `Breaststroke` (Thomas starts strongest in Backstroke, solid IM/Free). Each event's projected speed is computed deterministically from the relevant stroke rating + core attributes.
- **Dynamic Meter:** `Fatigue` (0–100) and `Taper Bonus` (0–100). Training hard builds stats + fatigue; resting/tapering right before a Championship meet converts stored fitness into a massive time drop. Swimming at >75 Fatigue triggers mid-race stamina crash.

### 4-Act Meet Calendar (9–11 Playable Boss Races per Run)
Minor dual meets auto-sim with quick split recaps; **Milestone Meets** launch the playable *Sprinter*-style race:
- **Act 1 (Age 14 — Dynamo):**
  1. *Woodie B Malone Invitational* (Warmup / AAAA chase: `1:55.99` 200 BK)
  2. *GA Age Group State Championships* (Revenge vs. Parker Wheeler & SwimAtlanta!)
  3. **TYR Futures Championships** (Target cut: `1:52.79` SCY / `2:11.89` LCM 200 BK)
- **Act 2 (Ages 15–17 — Dunwoody HS):**
  4. **GHSA State Championships** @ McAuley Aquatic Center (Georgia Tech 1996 Olympic Pool; chasing Luke Amerson / Luke Sandberg records)
  5. *Speedo Winter Junior Championships* (Recruiting showcase)
  - **NCAA Recruiting Portal:** Offers unlock based on Power Points, best times, and GPA:
    - **University of Texas** (Coach Bob Bowman — huge Speed/Underwaters buff, strict qualification)
    - **Indiana University** (Backstroke/Endurance powerhouse)
    - **University of Georgia (UGA)** (Cousin Alex BeMiller & Litherland legacy; SEC)
    - **Georgia Tech** (Uncle Tim & Ryan's turf; ACC, high GPA)
    - **Stanford / Cal / Michigan / Duke** ("Smart + Fast" elite schools, high GPA req)
    - **Wake Forest** (Aunt Moira), **Auburn** (Aunt Kathleen), **Vanderbilt** (Aunt Trisha), **Boston College** (Luke Amerson)
- **Act 3 (Ages 18–21 — College Dynasty, 3 Compressed Championship Beats):**
  6. **College Swimming League (CSL) Showdown** vs. **Luke Sandberg (UGA)** (includes *Jackpot Swim* bonus!)
  7. **Conference Championships** (SEC / Big Ten / ACC depending on chosen school)
  8. **NCAA Division I Championships** (National Title chase)
- **Act 4 (Ages 21–22 — The Olympic Run):**
  - **Taiwan Citizenship Branch (Random/Triggered Event):** Chinese Taipei Swimming Association offers Thomas citizenship & a direct Olympic berth (easier qualification than Top-2 US Trials, but lower training funding—a hilarious, winnable long-shot path to Gold!).
  9. **U.S. Olympic Trials** (Top 2 make Team USA; making Finals ties Uncle Tim, Top 2 surpasses him!)
  10. **Olympic Games — Final** (8-lane showdown including Jay Litherland / world finalists for **Olympic Gold**).

---

## 5. Playable *Sprinter*-Style Race Engine (`src/engine/raceEngine.ts`)
- **Canvas:** Top-down 2D 6-lane or 8-lane pool with animated water ripples, lane lines, backstroke flags, digital Omega split clock, stamina bar, and live rhythm meter.
- **Controls (Simultaneous Desktop + Mobile):**
  - **Desktop:** `ArrowLeft` / `ArrowRight` (or `A` / `D`) to alternate strokes; `Space` for Start Dive & Wall Flip Turns.
  - **Mobile:** Oversized bottom-left (`L`) & bottom-right (`R`) thumb zones + center `DIVE / TURN` button (with `touch-action: manipulation` to prevent iOS double-tap zoom).
- **Mechanics:**
  1. **Start Buzzer:** Timing `Space`/`DIVE` right on "GO" yields an instant reaction boost. False start = automatic penalty/DQ warning.
  2. **Rhythm Pulling:** Alternating `L`/`R` inside the moving green cadence zone builds momentum. Mashing too fast or hitting the same side twice causes **Water Slip** (drag + stamina drain).
  3. **Stroke-Specific Feel (Same Engine):**
     - *Backstroke:* Smooth balanced cadence + Flags flip-turn timing.
     - *Freestyle:* Faster cadence, higher top speed, tighter stamina curve.
     - *Butterfly:* Slower, heavy power-beat cadence (high stamina burn, huge surge).
     - *IM:* Dynamically shifts cadence profile every lap (Fly → Back → Breast → Free).
  4. **Wall Flip Turns:** Approaching each wall triggers a timing ring. Hitting Gold = full **15m Underwater Dolphin Kick Surge** scaled by `Underwaters`. Missing a turn costs ~0.6–1.2s (making it very hard to win a championship race if you whiff a wall!).
- **Deterministic Time Formula:**
  `FinalTime = BaseEventTime - StatSpeedBonus - TaperBonus + FatiguePenalty - RaceExecutionBonus`

---

## 6. Roguelite Meta-Progression & Local Persistence
- Stored in `localStorage` (`thomas_rtg_save_v1`):
  - Active run autosave (resume anytime on iPhone or desktop).
  - Run history, Personal Bests per event, and **Halligan Family Leaderboard** rank.
  - **Legacy Perks** (unlocked via Career Legacy Points earned after every run):
    1. *Branches Alligator Grit* (+5 Starting Endurance)
    2. *Parka Zen* (+12% Composure & wider turn timing window)
    3. *Sour Patch Surge* (Free stamina refill once per race)
    4. *Coded For Excellence* (+10% Training efficiency in Act 1–2)
    5. *Uncle Tim's 200 Fly Mentality* (+8 Butterfly & +5 Underwaters)
    6. *Bowman's Stopwatch* (Reveals exact Taper Peak % before Championship meets)

---

## 7. Portraits & Assets
Stored in `public/assets/portraits/`:
- `thomas-dynamo.jpg` (Generated & ready!)
- `thomas-dunwoody.jpg` (Generated & ready!)
- `thomas-usa.jpg` (Generated & ready!)
- `thomas-taiwan.jpg` (Generated & ready!)
- College portraits (`thomas-texas.jpg`, `thomas-indiana.jpg`, `thomas-uga.jpg`, `thomas-gt.jpg`, etc.) — generated in batches and mapped by `school.id` with a clean fallback frame using school colors.

---

## 8. Privacy & Deployment Guardrails
- No children's addresses, phone numbers, practice schedules, or private contact details anywhere in code or data.
- Deployed to **GitHub Pages** (`vite.config.ts` with `base: './'` or `/thomas-road-to-gold/`), verified on iPhone Safari with `manifest.webmanifest` + `apple-touch-icon` so "Add to Home Screen" gives Thomas a real app icon.
