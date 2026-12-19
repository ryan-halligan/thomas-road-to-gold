# Antigravity Day-1 Kickoff Prompt (`ANTIGRAVITY-KICKOFF.md`)

Copy and paste the prompt below directly into **Antigravity** opened to:
`~/Downloads/Personal Projects/Christmas Projects 2026/Thomas - Road to Gold`

---

```text
You are building "THOMAS: ROAD TO GOLD", a standalone, mobile-friendly + desktop browser sports career simulation and playable Sprinter-style swimming game.

Before writing any code, read `SPEC.md` and `PLAN.md` in this folder in full.

Strict constraints:
1. Keep everything strictly inside this folder. Do not access or modify RH OS or any other repository.
2. Stack: Vite + React + TypeScript + Tailwind CSS + HTML5 Canvas. Zero backend, zero paid APIs, minimal dependencies (Mac has ~31 GiB free).
3. Configure `vite.config.ts` with `base: './'` for free GitHub Pages deployment, and include PWA `public/manifest.webmanifest` + mobile viewport meta tags so it installs cleanly to iPhone Home Screen.
4. Preserve `public/assets/portraits/` (portraits are already being placed there).

Start with **Day 1** from `PLAN.md`:
1. Initialize the Vite + React + TypeScript + Tailwind project in this folder.
2. Build `src/engine/raceEngine.ts`: a deterministic, fixed-timestep Sprinter-style swimming race engine supporting:
   - Start reaction buzzer (`Space` / `DIVE`)
   - Alternating `ArrowLeft`/`ArrowRight` (or `A`/`D`) on desktop AND large left/right thumb buttons on mobile
   - Moving green rhythm sweet spot (mashing too fast or repeating the same side causes water slip + stamina drain)
   - Wall flip-turn timing ring (`Space` / `TURN`) triggering a 15m underwater dolphin-kick surge
   - All 4 stroke profiles (`backstroke`, `freestyle`, `butterfly`, `im`)
   - 6-lane AI competitors with realistic pacing curves
3. Build `src/components/PoolCanvas.tsx` with a crisp top-down animated pool, lane ropes, backstroke flags, Omega-style digital split clock, stamina bar, and Dynamo Swim Club Kelly Green (`#009A44`) & Electric Yellow (`#D6E800`) styling.
4. Wire up a clean "Quick Race Prototype" screen so I can immediately test a 200 Backstroke race against Parker Wheeler on both my Mac keyboard and phone.

After completing Day 1, run `npm run build` to verify zero TypeScript/build errors, summarize what you built, and wait for my playtest feedback before starting Day 2.
```
