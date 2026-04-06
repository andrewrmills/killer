# Tasks — Killer Darts Scorer

This is the living task list. Keep it current as work progresses.

**Status legend:**
- `[ ]` Not started
- `[~]` In progress
- `[x]` Done
- `[-]` Skipped or will not do

---

## Phase 1 — Setup and planning

- [x] Confirm open questions: TypeScript ✓, Tailwind CSS ✓, localStorage deferred ✓
- [x] Initialise Vite + React + TypeScript project (manually scaffolded — Vite CLI can't handle non-empty dirs)
- [x] Install and configure Tailwind CSS v4 (via @tailwindcss/vite plugin)
- [x] Verify dev server runs cleanly (`tsc -b` clean, `vite build` clean)
- [x] Set up folder structure (`components/`, `screens/`, `logic/`)
- [x] Create `logic/constants.ts` with `DARTBOARD_ORDER`, `STARTING_LIVES`, `KILLER_THRESHOLD`, `MAX_PLAYERS`, `MIN_PLAYERS`
- [x] Create `logic/types.ts` with `Player`, `GameState`, `Dart`, `Screen` types

## Phase 2 — Core build

### 2a — Game logic (pure, no UI)
- [x] Write `gameRules.ts`: `processTurn()` covering all 6 logic cases
- [x] Write `gameRules.ts`: `checkGameOver()`
- [x] Write `gameRules.ts`: `getNextPlayerIndex()`
- [x] Write unit tests for `processTurn()` covering all rules and edge cases
- [x] Write unit tests for `checkGameOver()` and `getNextPlayerIndex()`

### 2b — Player Registration screen
- [x] Build `PlayerRegistration` screen: name inputs, Add/Remove, Start Game
- [x] Enforce min 2 / max 8 players
- [x] Validate non-empty trimmed names

### 2c — Round 0 screen
- [x] Build `RoundZero` screen: cycle players, number input, duplicate check
- [x] Display correct prompt and inline error message
- [x] Auto-advance to main game when all players assigned

### 2d — Score Panel
- [x] Build `ScorePanel` component: name, number, killer status, lives
- [x] Killer status rendered as `—` / `I` / `II` / `K`
- [x] Eliminated players visually differentiated
- [x] Active Killers visually differentiated

### 2e — Dartboard SVG
- [x] Build `Dartboard` component as inline SVG
- [x] Correct clockwise segment order (20 numbers)
- [x] All rings: outer single, treble, inner single, double, single bull, double bull
- [x] Segment highlights driven by player state props
- [x] Number labels at outer edge of each segment
- [x] Responsive: fills width on mobile

### 2f — Turn Input
- [x] Build `TurnInput`: three dart rows, number selector, multiplier selector
- [x] Disable/hide multiplier when Miss selected
- [x] Confirm Turn only active when all three darts entered
- [ ] Connect to `processTurn()` and update state  ← 2g

### 2g — Main Game screen
- [x] Build `MainGame` screen composing ScorePanel + Dartboard + TurnInput
- [x] Wire turn confirmation: update state, advance player
- [x] Display turn summary notification after each turn
- [x] Display elimination and killer notifications

### 2h — Game Over screen
- [x] Build `GameOver`: winner display, final lives summary, New Game button
- [x] Handle draw case
- [x] New Game resets all state to Player Registration

### 2i — Manual End Game
- [x] Add End Game button to main game
- [x] Confirmation dialog with correct copy
- [x] Tiebreak logic: most lives → winner; tied → joint winners

## Phase 3 — Polish and ship

- [x] End-to-end test: full 2-player game to completion
- [x] End-to-end test: manual End Game with tied lives
- [x] End-to-end test: edge case — all players eliminated in one turn (draw)
- [x] Review mobile layout: portrait phone, no scroll required
- [x] Check all touch targets are finger-friendly
- [x] Verify dartboard segment order is correct
- [x] Review turn summary notifications for all events
- [x] Verify all acceptance criteria from docs/PRODUCT_REQUIREMENTS.md
- [x] Confirm turn UX: unset darts treated as miss, confirmation panel added (2026-04-07)
- [x] Update docs (SESSION_LOG, DECISION_LOG) and mark phase complete

---

## Backlog

- localStorage persistence with Resume prompt (marked optional in spec)
- Dark mode support
