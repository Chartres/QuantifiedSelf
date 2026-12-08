# Signature of Tělo

The part of Tělo that could only have come from Pavol. Standard: flywheel
`docs/standards/signature.md`. Drafted 8 Dec 2026 from the code on `main`, the commit history,
`docs/PERSONAS.md` and the product record. Pavol has not reviewed this file yet. The goals and
their origin live in his private health plan; this public file names the method only.

Tělo was built in one day (7 Jul 2026, commit 886e439), before the signature standard. Three
things in it go beyond a generic habit tracker; they are listed as `live` and pending his review.
Three new moves are proposed below; none of them is built.

## Lineage

| Source | Year | changes: |
|---|---|---|
| Santorio Santorio, *De statica medicina* ([link](https://en.wikipedia.org/wiki/Santorio_Santorio)) | 1614 | For about thirty years he weighed himself, his food and his excreta on a weighing chair. Tělo keeps the same habit at the size of a phone: a few numbers a day, in one place, read as a series. |
| Seneca, *Moral Letters to Lucilius* 15 ([link](https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_15)) | c. 65 | "There are short and simple exercises which tire the body rapidly, and so save our time." The morning block is a handful of short exercises, each with its dose ("10× pomalu"). |
| Benjamin Franklin, *Autobiography*, the chart of thirteen virtues ([link](https://www.gutenberg.org/ebooks/20203)) | 1791 | One small book, one line a day, a mark for each lapse. Dnes is one screen and one save, and the steppers start from the last logged value so most days take a tap or two. |
| Comenius, *Orbis sensualium pictus* ([link](https://en.wikipedia.org/wiki/Orbis_Pictus)) | 1658 | The picture and the words together. Each exercise in Cviky has a drawing, numbered steps ("Jak na to"), common mistakes ("Na co si dát pozor") and the dose ("Kolikrát"). |
| Florence and Henry Kendall, *Muscles: Testing and Function*; *Posture and Pain* ([link](https://en.wikipedia.org/wiki/Florence_Peterson_Kendall)) | 1949, 1952 | Standing alignment judged against a vertical plumb line through ear, shoulder, hip, knee and ankle. Source of proposal 2. |

## Refused

- Streaks, badges, confetti and reminders. The app has none (`src/`); a missed day is backfilled in two taps (PERSONAS, P2).
- A server or an account. Entries stay in `localStorage` and photos in IndexedDB on the phone (`src/domain/storage.ts`, `photos.ts`).
- Measurements and photos in this public repository.
- A score that mixes the metrics into one number. Each one has its own line and its own goal on Trendy.
- More than a minute a day. The constraint in PERSONAS P1 is one thumb, under a minute.

## Signature moves

| Move | What Pavol sees | From | Metric | Status |
|---|---|---|---|---|
| Dnes za minutu | One screen of steppers that start from yesterday's values, energy 1–5, one Uložit in the thumb zone (`src/views/Today.tsx`) | Franklin; Santorio | `entry_saved` (activation event; `kpi_source: none`) | live, pending review |
| Obrázkový návod | Cviky: drawings with steps and doses for the morning block, added exercises and micro-habits, and a link to a video search (`src/domain/exercises.ts`) | Comenius; Seneca, Letter 15 | none | live, pending review |
| Fotka jednou za měsíc | One posture photo per month; any two months side by side (`src/views/Photos.tsx`) | Santorio | none | live, pending review |
| Po termínu | See proposal 1 | Seneca, Letter 15; constitution II | `entry_saved` | proposed |
| Olovnice | See proposal 2 | Kendall and Kendall | none | proposed |
| Pohyb a energie | See proposal 3 | Santorio; constitution II | `entry_saved` | proposed |

Metric: pet track, no analytics. The product record says the KPI is "his spine"; the honest
measure is his own entries over time, which stay on his phone.

### Proposal 1: Po termínu (after the deadline)

The goals in `src/domain/goals.ts` carry a deadline of 30 Sep 2026, which has passed; the product
record parked Tělo on 25 Oct and says the goals now live in the health plan. A save fix was still
merged on 8 Dec (commit d718c70), so the app is in use.

- **Option A:** leave it: each metric keeps its fixed goal line on Trendy. Cost: none.
- **Option B:** maintenance mode. The deadline goes; each metric shows whether the last four weeks
  held the goal or slipped ("drží" / "sklouzlo"), in line with constitution II. Cost: one function in `goals.ts`, one line per
  metric on Trendy, tests for both states.
- **Option C:** retire the app. The numbers go into the weekly review with the health plan, and the
  repo is archived. Cost: none to build; the daily log and the photos move to paper or the vault.
- **Recommendation:** B. It keeps the one-minute habit he still uses and gives it a question that
  fits after the date: is it holding?

### Proposal 2: Olovnice (a plumb line on the photo)

The monthly comparison puts two photos side by side, and the eye has to judge the change in
alignment unaided.

- **Option A:** leave it. Cost: none.
- **Option B:** a thin vertical line over both photos in the comparison, which he drags to the
  ankle once per photo; the position is saved with the photo. Cost: an SVG overlay in
  `Photos.tsx`, one stored number per month, a test that the line survives a reload.
- **Option C:** B, plus taps for ear, shoulder and hip, with each point's distance from the line
  shown as a share of body height. Cost: B plus landmark storage and the arithmetic.
- **Recommendation:** B. It is the reference physiotherapists use, and it makes two photos
  comparable at the cost of one line. C waits until B shows whether he reads the line.

### Proposal 3: Pohyb a energie (movement and energy)

Tělo logs energy 1–5 every day but not whether he trained, so the one link the log could test
stays unread. Constitution II treats exercise as load-bearing; Santorio read his daily numbers
against what he had done that day.

- **Option A:** leave it. Cost: none.
- **Option B:** one toggle on Dnes, "Pohyb dnes" (run, swim or the morning block), and on Trendy
  the average energy on days with movement next to days without, once each side has 14 days.
  No streak and no reminder. Cost: one optional field in `Entry`, one toggle, one line on Trendy,
  tests for the 14-day threshold.
- **Recommendation:** B, if he still logs. It adds one tap and tests, with his own data, a link
  constitution II already assumes. The data stays on the phone.

## Visual signature

Not decided. The look is a dark theme (`#0f1620`), a teal accent (`#4fd1c5`), system fonts and
14 px radii (`src/styles.css`), close to the generic app look. The nearest tradition for a body
log is the physiotherapist's posture chart: a plain grid, a plumb line, the figure drawn in
outline, as the exercise drawings already are. A review against `taste.md` is open.

## Founder lens

Constitution articles that bind it: II, VIII.

- II: Tělo serves the body at a minute a day, so it costs no time with the family.
- VIII: the app shows his own numbers and his own photos, with no streak or reward to game.

## Decision log

| Date | Options shown | Pavol chose | Note |
|---|---|---|---|
| 2026-07-05 | (health interview) | the goals Tělo tracks | origin in his private health plan; product record `proof` |
| 2026-07-07 | (his own ask) | build it, and track it in the flywheel from the QuantifiedSelf repo | commit 886e439; product record notes |
| 2026-10-25 | gate: building | KILL → maintain (pet, no kill clock) | product record |
| open | proposals 1 to 3, the visual signature, and review of the three live moves | not yet reviewed | this draft |
