# AGENTS.md — Tělo

The build/test/release contract for this repo. An agent should be able to read only this file
and ship correctly. Keep every command copy-pasteable and current.

> One-liner: Pavol's body scoreboard for fixing an S-curved back + forward shoulders — wall
> test, wall angels, hollow hold, daily energy, monthly posture photos. Goal deadline 2026-09-30.
> Stack: Vite + React 19 + TypeScript, plain CSS, no router, no PWA (v1) · Track: personal

## Build
```bash
npm install
npm run build   # tsc -b && vite build
```

## Test (TDD required)
```bash
npm run typecheck   # tsc -b --noEmit
npm test            # vitest run — domain logic + App shell journeys
```
Gate: typecheck · test · build must all pass before committing.

## Run / verify a change in the real app
```bash
npm run dev       # http://localhost:5173
npm run preview   # serve the production build
```
Journeys to eyeball:
1. "Dnes" — log today's wall-test gap, wall angels, hollow hold, energy; steppers default to
   the last logged value; save button sits in the thumb zone.
2. "Trendy" — per metric: current value, baseline, goal, sparkline with a goal line.
3. "Fotky" — capture a posture photo, stored per month (IndexedDB); pick two months to compare
   side by side.

## Personas
`docs/PERSONAS.md` lists Pavol's errands in the app as journeys (P1–P6). Selection rule: a
feature is buildable only when it names the persona journey it serves and the step it
improves; no match → it waits.
`FOUNDER-CASES.md` lists his real situations with known right answers; sweeps and release candidates check them.

## Data
Everything is local: entries in `localStorage` (`telo:v1`, versioned + tolerant parse), photos
in IndexedDB. A stored value that does not parse cleanly is copied to `telo:v1:corrupt:<ISO time>`
before any write, and the app says so; failed saves show a notice. No backend, no accounts, no network calls. So the hub template's analytics files
(`src/platform/*`, `scripts/check-analytics.mjs`) are not vendored here: the gate's analytics
guard would fail main on a bundle with no Supabase URL, and nothing here sends events. If a
`copier update` proposes them, drop them again unless Pavol decides telo gets analytics.

## Legacy
`legacy/gLocHistory.py` — 2014 Python 2 script, superseded, kept for reference only.
