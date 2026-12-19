# Antigravity Day-2 Prompt — Code-Reviewed & Optimized (`ANTIGRAVITY-DAY2.md`)

Copy and paste this updated prompt directly into **Antigravity** (replaces the earlier draft with concrete Day 1 code-review improvements):

---

```text
Day 1 is super clean—I reviewed `raceEngine.ts`, `PoolCanvas.tsx`, and `App.tsx`, and the physics, IM stroke-switching, and `isMainRival` tracking are rock solid. Also note: I've already replaced `public/icons/` with our chosen Olympic Gold Swimmer App Icon and dropped 12 portraits into `public/assets/portraits/` (with the rest of the Top 25 college portraits arriving next—preserve all files in `public/icons/` and `public/assets/portraits/`).

Now execute an **upgraded Day 2** that builds the full 4-Act Career Sim + Top 25 College Rankings + Dynamic Stage Themes while folding in 4 specific Day 1 code-review upgrades:

### A. Day 1 Code-Review Upgrades (Do These First!)
1. **Un-hardcode `PoolCanvas.tsx` theming:** Right now `PoolCanvas.tsx` takes `primaryColor`/`accentColor` props, but still hardcodes `#009A44`, `#D6E800`, and `"Lane 4 • Dynamo Swim Club"` across the HUD, backstroke flags, ready banner, and buttons. Refactor `PoolCanvas` to accept a typed `StageTheme` object (`primary`, `accent`, `bgDark`, `surface`, `headerLabel`, `venueTag`, `flagPrimary`, `flagSecondary`) so every career stage (Dynamo Green/Yellow → Dunwoody Navy/Red → Chosen Top-25 College Colors → Team USA Navy/Red/Gold → Taiwan Blue/White/Red) automatically re-skins the entire pool deck, flags, scoreboard, and controls.
2. **Wire `taperBonus` and `fatigue > 75` into real race performance:** In `raceEngine.ts`, `config.taperBonus` is currently unused, and high fatigue only bumps stamina cost. Wire `taperBonus` (0–100) into projected time/speed in `sim.ts` + `balance.ts`, and when `config.fatigue > 75`, trigger a noticeable late-lap `"HEAVY LEGS"` drag penalty + HUD warning so tapering before Championship meets genuinely makes or breaks Olympic Gold.
3. **Support 2-length (100yd) & 4-length (200yd) split grids cleanly:** Ensure `PoolCanvas` and the post-race results modal render cleanly for both `100 Backstroke` (2 lengths, ~15s sprint) and 200-yard/meter events (4 lengths).
4. **Add a clean `useStageTheme` helper** so portraits map cleanly via `./assets/portraits/thomas-${portraitKey}.jpg` with graceful fallback to `./assets/portraits/thomas-dynamo.jpg` if a college portrait hasn't been dropped in yet.

### B. Core Career Engine & Top 25 Recruiting
1. **`src/engine/balance.ts`** — Single centralized tuning file:
   - Target ~10 runs to win Olympic Gold (~5–10% early win rate, rising as Thomas masters tapering, turn timing, and unlocks Legacy Perks).
   - Centralized stat weights, cut times, fatigue/taper curves, and AI opponent scaling so Ryan can tune difficulty in one place.

2. **`src/engine/sim.ts`** — Deterministic career simulation state:
   - Starts Thomas Halligan at Age 14 (born Aug 16, 2012) with his exact MySwimIO SCY baselines from `SPEC.md` (`200 BK 1:58.01`, `100 BK 54.90`, `400 IM 4:21.91`, `200 IM 2:03.21`, `200 FR 1:53.06`, `200 FL 2:10.38`).
   - Dual **Core Attributes** (`Speed`, `Endurance`, `Underwaters`, `Composure`, `GPA 0.0–4.0`) + **Stroke Ratings** (`Backstroke`, `Freestyle`, `Butterfly`, `Breaststroke`), plus live `Fatigue` (0–100) and `Taper Peak` (0–100).
   - Between seasons, allow Thomas to pick/switch his **Primary Event** (`200 BK`, `100 BK`, `200 FR`, `200 IM`, `200 FL`).
   - Training loop (2–3 quick turns per milestone meet): **Yardage/Endurance**, **Power/Sprints**, **Underwaters/Turns**, **Taper/Recovery**, **Academics/Life** (raises GPA + drops Fatigue).

3. **`src/data/meets.ts`** — Full 4-Act Meet Ladder (10 playable milestone meets; minor duals auto-sim with quick split popups):
   - **Act 1 (Dynamo — Kelly Green & Yellow):**
     1. *Woodie B Malone Invitational* (AAAA chase: `1:55.99` 200 BK)
     2. *GA Age Group State Championships* (Main rival: **Parker Wheeler** + SwimAtlanta squad)
     3. **TYR Futures Championships** (Target cut: `1:52.79` SCY / `2:11.89` LCM 200 BK)
   - **Act 2 (Dunwoody HS — Navy & Crimson):**
     4. **GHSA State Championships** @ McAuley Aquatic Center (Georgia Tech 1996 Olympic Pool; Main rival/benchmark: **Luke Amerson**)
     5. *Speedo Winter Junior Championships* (Recruiting showcase → unlocks Top 25 Recruiting Portal)
   - **Act 3 (NCAA College Dynasty — Chosen School's Exact Colors):**
     6. **College Swimming League (CSL) Showdown** vs **Luke Sandberg (UGA)** (includes *Jackpot Swim* bonus!)
     7. **Conference Championships** (SEC / Big Ten / ACC / Big 12 / MAC based on chosen school; features **Luke Amerson (BC)** if ACC/CSL)
     8. **NCAA Division I Championships** (National Title chase)
   - **Act 4 (Olympic Run — Team USA or Chinese Taipei Taiwan Branch):**
     9. **U.S. Olympic Trials** (Top 2 make Team USA; tying/beating Uncle Tim's Trials legend!) OR **Chinese Taipei Olympic Qualifier** (if Thomas accepts the Taiwan citizenship branch)
     10. **Olympic Games Final** (8-lane championship showdown featuring **Jay Litherland** & world finalists for Olympic Gold!)

4. **`src/data/colleges.ts` & `src/components/RecruitingPortal.tsx`** — **Top 25 College Swimming Rankings**:
   Render a sleek, scannable **NCAA Top 25 College Rankings** board showing rank `#1–#25`, conference, school colors, coach/family lore badge, training buff, GPA + Power Points requirement, and `OFFERED` / `LOCKED` status:
   1. **Texas** (`texas`, SEC, Coach Bob Bowman, `#BF5700` / `#FFFFFF`)
   2. **Cal** (`cal`, ACC, `#003262` / `#FDB515`)
   3. **Florida** (`florida`, SEC, `#0021A5` / `#FA4616`)
   4. **Indiana** (`indiana`, Big Ten, `#990000` / `#EEEDEB`)
   5. **Stanford** (`stanford`, ACC, High GPA 3.8+, `#8C1515` / `#FFFFFF`)
   6. **Arizona State** (`asu`, Big 12, `#8C1D40` / `#FFC627`)
   7. **NC State** (`nc-state`, ACC, CSL Power, `#CC0000` / `#FFFFFF`)
   8. **Virginia** (`uva`, ACC, CSL Power, `#232D4B` / `#F84C1E`)
   9. **Georgia (UGA)** (`uga`, SEC, Cousin Alex BeMiller / Luke Sandberg / Litherlands, `#BA0C2F` / `#111111`)
   10. **Michigan** (`michigan`, Big Ten, High GPA 3.6+, `#00274C` / `#FFCB05`)
   11. **Tennessee** (`tennessee`, SEC, `#FF8200` / `#FFFFFF`)
   12. **Auburn** (`auburn`, SEC, Aunt Kathleen, `#0C2340` / `#E87722`)
   13. **Alabama** (`alabama`, SEC, CSL Team, `#9E1B32` / `#FFFFFF`)
   14. **Virginia Tech** (`virginia-tech`, ACC, `#630031` / `#CF4420`)
   15. **Louisville** (`louisville`, ACC, `#AD0000` / `#111111`)
   16. **Ohio State** (`ohio-state`, Big Ten, `#BB0000` / `#666666`)
   17. **Georgia Tech** (`gt`, ACC, Uncle Tim & Ryan, High GPA 3.6+, `#003057` / `#B3A369`)
   18. **Notre Dame** (`notre-dame`, ACC, High GPA 3.7+, `#0C2340` / `#C99700`)
   19. **Duke** (`duke`, ACC, Aunt Amy, High GPA 3.8+, `#003087` / `#FFFFFF`)
   20. **USC** (`usc`, Big Ten, `#990000` / `#FFCC00`)
   21. **Wake Forest** (`wake-forest`, ACC, Aunt Moira, `#9E7E38` / `#111111`)
   22. **Boston College** (`boston-college`, ACC, Luke Amerson, `#98002E` / `#BC9B6A`)
   23. **Vanderbilt** (`vanderbilt`, SEC, Aunt Trisha, High GPA 3.7+, `#CFAE70` / `#111111`)
   24. **Miami (Ohio)** (`miami-ohio`, MAC, Parents' alma mater, `#C41230` / `#FFFFFF`)
   25. **Buffalo** (`buffalo`, MAC, Parents' alma mater, `#005BBB` / `#FFFFFF`)

5. **Clean Navigation & Practice Pool Mode:**
   - Build a crisp mobile-first **Title Screen** (`Start Career`, `Continue Career` if autosave exists, `Practice Pool` for quick races).
   - Persist active career state to `localStorage` automatically after every turn/meet.

Run `npm run build` to verify zero TypeScript/bundler errors, summarize what's built, and wait for my Day 2 review before Day 3 (40+ BitLife Events, Intro Storyboard, Halligan Family Leaderboard, Legacy Perks & Web Audio).
```
