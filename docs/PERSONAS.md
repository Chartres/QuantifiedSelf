# PERSONAS.md — Tělo

Tělo has one user: Pavol, on his phone. The personas below are his distinct errands in the
app, each defined by a trigger, a constraint and a finish line (recipe:
flywheel `docs/standards/persona-journeys.md`). Sources: `AGENTS.md` (the three journeys to
eyeball), the product record (`flywheel/data/products/telo.json`), `docs/DEPLOY.md` and the
tests in `src/`. Goals and their origin (the 2026-07-05 health interview) live in
`logseq-graph/think/health-plan.md`, not here.

How to use:
- **Testing:** journeys marked `partial` have their logic and tab switching covered by
  vitest (`src/App.test.tsx`, `src/domain/*.test.ts`); the rest is eyeballed with
  `npm run dev` on the phone width. `manual` journeys are walked by hand on their date.
- **Feature selection:** a change names the persona and the step it improves. No match →
  it waits until a real errand of Pavol's needs it.

State: the product is in `maintain` since 2026-10-25 (parked, not archived). The goal
deadline in `src/domain/goals.ts` (2026-09-30) has passed and no persona below plans new
work; they are the checks that the app still does what it was built for.

---

## P1 · Daily log after the routine (anchor)

Pavol has just done the morning block and wants today's numbers in before the day starts.

- **Trigger:** daily habit (the product's natural frequency is daily).
- **Constraint:** one thumb, under a minute; the steppers must start from the last logged
  value so most days are one or two taps.
- **Journey (partial: `App.test.tsx` "saves a Dnes entry and reflects it as the current
  value on Trendy"):**
  1. Open the app → **Dnes** is the default tab.
  2. Test u zdi (mezera): step ±0.5 cm from yesterday's value.
  3. Wall angels, Hollow hold (±5 s), Stoj u zdi (±5 s): adjust only what changed.
  4. Energie: tap 1–5.
  5. **Uložit** (thumb zone) → "Uloženo ✓".
- **Done:** today's row is in `localStorage` (`telo:v1`) and Trendy shows it as Aktuálně.
- **Watch for:** stepper defaults are computed when the number of entries changes, so a
  second save on the same day does not refresh them; a corrupt or foreign `telo:v1` must
  load as empty rather than crash (`storage.test.ts`).

## P2 · Backfilling a missed day

He skipped logging yesterday but did the exercises, and wants the series to stay whole.

- **Trigger:** a gap noticed the next day.
- **Constraint:** must not overwrite fields of an existing day he did not touch.
- **Journey (partial: `entries.test.ts` upsert merge cases):**
  1. Dnes → **Datum**: pick yesterday.
  2. Set the values → **Uložit**.
- **Done:** yesterday has its row; other dates are untouched.
- **Watch for:** Uložit writes every field on the form, so on an already-logged day it
  overwrites all five values with what the form shows; the merge only protects fields
  absent from the entry.

## P3 · Am I on track?

A few weeks in, he wants to see whether the back is moving toward the goals.

- **Trigger:** doubt or motivation, roughly weekly.
- **Constraint:** the answer must be readable at a glance: now, start, goal.
- **Journey (partial: `App.test.tsx` Trendy assertions, `goals.test.ts`):**
  1. Tap **Trendy**.
  2. Per metric: Aktuálně, Výchozí, Cíl and a sparkline with the goal line.
  3. Energie has no goal, only the series.
- **Done:** he knows which of the four metrics is behind.
- **Watch for:** goals are fixed in `src/domain/goals.ts` (gap 0 cm, 10 angels, 60 s hollow
  hold, 60 s wall hold); if `health-plan.md` changes them, Trendy shows stale targets.
  The deadline is not shown anywhere in the UI.

## P4 · How is this exercise done again?

Mid-routine he does not remember the form for one exercise, or what to avoid.

- **Trigger:** during the morning block, the added exercises or a micro-habit break.
- **Constraint:** the answer must be on one screen, in Czech, with the dose.
- **Journey (partial: `App.test.tsx` Cvičení test, `exercises.test.ts`):**
  1. Tap **Cvičení** → sections Ranní blok (1–5), Přidané ke bloku (6–8), Mikro-návyky (9–10).
  2. Find the exercise (Czech name, English original in brackets where common).
  3. Read Jak na to, Na co si dát pozor and the dose; tap **▶ Video** for a YouTube search
     in a new tab.
- **Done:** he does the set with the right form and dose.
- **Watch for:** the Stoj u zdi dose (3×20 s → 60 s) must match the tracked goal
  (`exercises.test.ts` checks it). Shot: `e2e/shots/cviceni.png`.

## P5 · Monthly posture photo

Once a month he takes a posture photo and compares it with an earlier month.

- **Trigger:** the start of a month.
- **Constraint:** photos stay on the device (IndexedDB), never on a server; the comparison
  is two months side by side.
- **Journey (partial: `photos.test.ts` month keys and ordering; capture and compare are
  manual because jsdom has no IndexedDB):**
  1. Tap **Fotky** → **+ Nová fotka (YYYY-MM)** → the rear camera opens.
  2. The month appears in the grid.
  3. Tap two months → they show side by side.
- **Done:** he sees whether the shoulders and back changed between the two months.
- **Watch for:** one photo per month by design; a second shot in the same month replaces
  the first. Photos live only in that browser on that phone: a new phone or cleared site
  data loses them and there is no export.
- **Manual pass due:** the first days of each month, while the app is in use.

## P6 · Quarterly health check

The product is parked; at its next gate Pavol (as operator) checks it still works.

- **Trigger:** the next gate on 2027-01-31 ("still up, data fresh, no open asks").
- **Constraint:** private site behind Cloudflare Access; data is per device.
- **Journey (manual, due 2027-01-31; steps from `docs/DEPLOY.md` Verify):**
  1. Incognito hit on the URL → Google login wall, not the app.
  2. Log in → the app loads; add an entry; close the tab; reopen → the entry is there.
- **Done:** the gate gets an answer: up or not, data fresh or not.
- **Watch for:** records disagree on hosting: the product record says GH Pages, while
  `docs/DEPLOY.md` and `.github/workflows/deploy.yml` say Cloudflare Pages at
  `telo.dravec.org` (and `DEPLOY.md` still names branch `master`). Whether the deploy
  secrets exist was not checked here.

---

## Journey ↔ automation map

| Persona | Journey | Where it runs |
|---------|---------|---------------|
| P1 Daily log | Dnes → Uložit → Trendy | `src/App.test.tsx` (partial) + eyeball |
| P2 Backfill | Datum → Uložit, merge | `src/domain/entries.test.ts` (partial) |
| P3 On track | Trendy cards vs goals | `src/App.test.tsx`, `src/domain/goals.test.ts` (partial) |
| P4 Exercise form | Cvičení list + video | `src/App.test.tsx`, `src/domain/exercises.test.ts` (partial); shot `e2e/shots/cviceni.png` |
| P5 Monthly photo | Fotky capture + compare | `src/domain/photos.test.ts` (partial) + manual monthly |
| P6 Health check | Access login + persistence | manual, 2027-01-31 |

## Gaps

- No browser e2e: no journey is walked end to end in Playwright, and only Cvičení has a
  committed shot. A `e2e/personas.spec.ts` with fixture entries (and shots per journey) is
  the next step if the product leaves `maintain`.
- No evidence in the repo of how often each journey runs in practice (no analytics by
  design, pet track); the frequencies above are the design intent from `AGENTS.md`.
