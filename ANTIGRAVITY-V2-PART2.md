# ANTIGRAVITY V2 (PART 2) — Broadcast Camera & Photo-Finish, Omega Splits & Cut Tracker, Playable Relays, Official Visits Recruiting & Tech Suit Locker

V2 Part 1 passed all checks cleanly (`0` errors, `0` forbidden names, awesome Run 1 vs. Perk roguelite curve!). Now we are implementing all **5 Deep Realism Packs** to make **THOMAS: ROAD TO GOLD** an unforgettable, broadcast-quality swimming career game.

Keep `CareerHub.tsx` clean and uncluttered (do **NOT** add back dense stat spreadsheets—put new buttons cleanly in the header or inside existing cards!).

---

## PACK 1: Broadcast Camera, Realistic Starts, Underwater Tint, Photo-Finish & Crowd Roar (`PoolCanvas.tsx`, `raceEngine.ts`, `audio.ts`)

1. **True Backstroke In-Water Start vs. Block Dive (`PoolCanvas.tsx`):**
   - When the race stroke is `backstroke`, render Thomas (and all lane swimmers) **in the water gripping the starting wall/block** during `ready` & `set`, exploding backward off the wall into a submerged streamline on `GO!`.
   - On `freestyle`, `butterfly`, `breaststroke`, and `im`, render swimmers **standing on top of the raised 3D starting blocks** during `ready`/`set`, launching with a brief **parabolic dive arc + splash entry** into the water on `GO!`.
2. **Dynamic Broadcast Camera & Underwater Tint (`PoolCanvas.tsx`):**
   - Subtle smooth zoom-in (`~1.08×`) toward Lane 4 during `TAKE YOUR MARK...`, smoothly pulling back to full broadcast view after the dive.
   - Subtle horizontal camera tracking pan following Thomas's progress down the pool.
   - Cool translucent **underwater cyan-blue vignette + rising bubble streaks** on screen while Thomas is in his 15m underwater dolphin-kick breakout.
3. **Slow-Motion Photo-Finish (`raceEngine.ts` + `PoolCanvas.tsx`):**
   - In the final `6%` of the last length, if Thomas and the nearest rival are within `~0.18s` (very tight finish), smoothly slow time to **`0.38×` slow-motion** for ~0.55s with a dramatic **`📸 PHOTO FINISH!`** golden broadcast banner until the wall touch!
4. **Final-Lap Stadium Crowd Roar (`audio.ts`):**
   - Add a subtle Web Audio API filtered-noise **crowd roar swell** that fades in during the final length of tight championship races (respecting the persistent Mute toggle).

---

## PACK 2: Live USA Swimming Cut Tracker & Omega Touchpad Scoreboard (`CareerHub.tsx`, `RaceResultsModal.tsx`, `balance.ts`)

1. **Compact Next-Cut Progress Pill (`CareerHub.tsx`):**
   - Add **one single crisp pill** inside the Hero Athlete Card showing Thomas's next real USA Swimming cut for his active event (e.g., `🎯 Next Cut: Futures 1:52.79 (-4.37s)`):
     - Standards ladder per event (SCY, scaled cleanly for LCM): `AAAA` → `Futures (1:52.79 on 200 BK)` → `Winter Juniors` → `NCAA A` → `Olympic Trials` → `Olympic Gold Standard`.
   - Whenever Thomas breaks a new cut in a race, celebrate it with a **`🎯 NEW CUT ACHIEVED!`** badge + fanfare!
2. **Authentic Omega Electronic Scoreboard (`RaceResultsModal.tsx`):**
   - Style the post-race results modal like a real black-and-gold **Omega Aquatic Touchpad Board** showing:
     - **Reaction Time** (`RT 0.62s`), **Official Time**, **PR Drop Badge** (`NEW PB! -1.18s`), and **Cut Achieved Badge** if unlocked.
     - **Lap-by-Lap 50 Splits** row (`50: 27.42 | 100: 29.85 | 150: 30.11 | 200: 29.40`) + **`NEGATIVE SPLIT 🔥`** badge whenever the back half is faster than or equal to the front half!

---

## PACK 3: Playable Relay Showdowns (`src/components/RelayModal.tsx` or integrated into `PoolCanvas.tsx` + `meets.ts` + `sim.ts`)

Bring Thomas's real-life relays to life as **2 unforgettable playable Relay Showdowns**:
1. **Act 1 (Meet #2) — Dynamo 400 Medley Relay vs. SwimAtlanta:**
   - Real Dynamo squad: **Thomas Halligan (Backstroke Leadoff)**, **Johnny Kucek (Breast)**, **Colin Wintermeyer (Fly)**, **Yong King Tan (Free)** vs. SwimAtlanta (**Parker Wheeler, Tyler Lyu, John Horback, Preston Wheeler**).
   - **How it plays:**
     - **Leg 1 (Playable!):** Thomas swims the **Backstroke Leadoff** using pure *Sprinter* controls against Parker Wheeler to build a lead for Dynamo.
     - **Legs 2–4 (Live 2.2× Broadcast Relay Watch + Cheer Boost!):** Immediately after Thomas touches the wall, the 3D pool stays live as Johnny Kucek, Colin Wintermeyer, and King Tan dive in and race SwimAtlanta at fast broadcast speed—with a live **`📣 TAP TO CHEER TEAM!`** button that gives Thomas's teammates small adrenaline surges to avenge the real-life **0.28s** state loss!
2. **Act 4 (Olympic Bonus Finale) — Olympic 4×100 Medley Relay:**
   - After finishing his selected individual Olympic events, Thomas gets one final electrifying swim: leading off Backstroke for **Team USA** (or **Team Taiwan**) in the **Olympic 4×100 Medley Relay** for an extra shot at an **Olympic Medal** added to his Medal Tally!

---

## PACK 4: Deeper Top 25 Recruiting — 3 Official Visits & National Signing Day (`RecruitingPortal.tsx`)

Upgrade `RecruitingPortal.tsx` into a punchy, memorable 2-step experience (preserving all 25/25 college portraits):
1. **Official Visits (Up to 3 Schools):**
   - On the Top 25 board, clicking any qualifying school opens a rich **Official Visit Preview Card** showing:
     - Large **Thomas portrait in that exact college's mascot jacket** (`thomas-<slug>.jpg`).
     - A personalized 1-line **Coach or Family Pitch** (e.g., *Bob Bowman @ Texas: "We'll make your 15m underwaters unstoppable."*, *Ray Looze @ Indiana*, *Uncle Tim @ Georgia Tech: "Swim in the '96 Olympic Pool!"*, *Mom & Dad cheering Miami (OH) & Buffalo*, *Aunt Amy @ Duke*, *Aunt Moira @ Wake Forest*, *Aunt Trisha @ Vanderbilt*, *Aunt Kathleen @ Auburn*, *Cousin Alex BeMiller @ UGA*, plus tailored pitches for every Top 25 school).
     - Exact training buff badges (`+Speed`, `+Underwaters`, `+Taper`).
   - Thomas can take up to **3 Official Visits** (giving a small `+1` Composure hype bonus per visit) or commit right away.
2. **National Signing Day Confetti Reveal:**
   - Clicking **`COMMIT & SIGN NLI`** fires a **confetti burst animation** + fanfare (`🎉 COMMITTED TO #1 TEXAS!`) right before launching the Act 3 Stage Welcome screen!

---

## PACK 5: Tech Suit & Gear Locker (`src/data/gear.ts`, `src/components/GearLockerModal.tsx`, `PoolCanvas.tsx`)

Add a sleek **`🩳 Gear`** button in the Career Hub header (next to `📊 Stats` and `Fam #X`) that opens the **Tech Suit & Gear Locker**:
- **6 Real Swimming Gear Items** (auto-unlocked by career milestones, zero grind walls):
  1. **Dynamo Practice Brief** (Starter — classic green/yellow)
  2. **Mirrored Racing Goggles** (Unlocks after Meet #1 — `+5%` start reaction boost; renders reflective gold/cyan goggles in 3D pool)
  3. **Dynamo Team Parka** (Unlocks in Act 2 — `-8%` post-meet fatigue)
  4. **Fastskin Tech Suit** (Unlocks on Futures Cut or Act 2 — `-0.35s` hydrodynamic drag reduction)
  5. **Arena Carbon Pro Suit** (Unlocks in Act 3 NCAA — `-0.55s` drag reduction + sleek metallic trim in 3D pool)
  6. **Olympic Gold Tech Suit** (Unlocks on Olympic Trials qualification — `-0.70s` drag reduction + glowing gold trim in 3D pool!)
- Auto-equip newly unlocked upgrades (with a quick toast `"🩳 UNLOCKED: FASTSKIN TECH SUIT!"`) while letting Thomas swap gear anytime in the Locker!

---

## Verification Checklist
1. Run `npx tsc --noEmit` and `npm run build` — zero errors.
2. Verify all 29/29 portraits still bundle cleanly in `dist/assets/portraits/`.
3. Verify headless simulation + race checks cover:
   - Backstroke in-water start vs. Free/Fly/IM block dive state.
   - Photo-Finish slow-mo trigger on tight `<0.18s` finishes.
   - Playable Relay (Leg 1 Backstroke leadoff + Legs 2–4 teammate simulation) completes cleanly and records team result.
   - Gear unlocks apply drag reduction cleanly without breaking the Run 1 vs. Perk roguelite balance!
4. Report back with your concise summary—next step after this is **deploying live to GitHub Pages** and printing Thomas's **Christmas Olympic Credential + QR Card**!
