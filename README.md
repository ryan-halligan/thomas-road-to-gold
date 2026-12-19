# THOMAS: ROAD TO GOLD 🏊‍♂️🥇

A personalized, mobile-first + desktop **sports career simulation & playable 2.5D/3D *Sprinter*-style swimming game** built as a Christmas 2026 gift for my brother Thomas Halligan.

## Features
- **Playable 2.5D / 3D Broadcast-Perspective Pool (`HTML5 Canvas`):** Zero-dependency 3D trapezoid perspective renderer running at 60fps on desktop and iPhone Safari—complete with raised starting blocks, in-water backstroke starts vs. parabolic block dives, overhead 3D backstroke flags, articulated stroke animations (Freestyle, Backstroke, Butterfly, Breaststroke, 200 IM), underwater 15m dolphin-kick vignette, and slow-motion `<0.18s` **Photo-Finish** replays.
- **Classic *Sprinter*-Style Controls + Stamina Pacing:** Responsive alternating `←` / `→` (or mobile thumb pads) speed tapping with stumble penalties on same-side repeats, live Cruise vs. Kick pacing zones, and contracting wall flip-turn timing rings.
- **4-Act Career Progression (Age 14 → Brisbane 2032 Olympics):**
  - **Act 1:** Dynamo Swim Club (Woodie B Malone, playable **Dynamo 400 Medley Relay** vs. SwimAtlanta, Futures Cut chase)
  - **Act 2:** Dunwoody High School (Chamblee Dual → DeKalb County → GHSA State @ McAuley Aquatic Center → Speedo Winter Juniors)
  - **Act 3:** **Top 25 NCAA Recruiting** (3 Official Visits, custom mascot-jacket portraits for all 25 schools, National Signing Day confetti, School Rival Dual, CSL Showdown, Conference & NCAA Championships)
  - **Act 4:** **Team USA vs. Team Taiwan** fork, Olympic Trials, Multi-Event **Brisbane 2032 Olympic Schedule Picker** (1–3 events with stamina carry-over), NBC-style Arena Walkout, and Olympic 4×100 Medley Relay.
- **Roguelite Meta-Progression & Zero-Asset Audio:** Persistent `localStorage` career saves, **Halligan Family Dynasty Leaderboard**, 6 unlockable Legacy Perks, Tech Suit & Gear Locker, and a Web Audio API sound synthesizer.
- **Installable iPhone PWA:** Configured with `manifest.webmanifest`, `apple-touch-icon.png`, and relative `./` asset routing for seamless "Add to Home Screen" play.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Simulation & Graphics:** Deterministic fixed-timestep race engine (`raceEngine.ts`), pure HTML5 Canvas 2.5D/3D projection (`PoolCanvas.tsx`), Web Audio API synth (`audio.ts`)
- **Deployment:** Automated static build & deployment to GitHub Pages via GitHub Actions

## Local Development
```bash
npm install
npm run dev
```
