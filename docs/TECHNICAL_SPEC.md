# Technical Spec — Killer Darts Scorer

**Status:** Draft
**Last updated:** 2026-04-06

---

## Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Frontend framework | React + Vite | No SSR; SPA only |
| Language | TypeScript (TSX) | Strict mode; all files `.ts` / `.tsx` |
| Styling | Tailwind CSS | Mobile-first utility classes |
| State management | `useState` / `useReducer` | Zustand if complexity warrants — decide at start of core build |
| Persistence | `localStorage` | Deferred to backlog — not in scope for initial build |
| Backend | None | Entirely client-side |
| Build | Vite | Fast HMR for development |

---

## Architecture overview

```
[User / Phone Browser]
        |
   [React SPA (Vite)]
        |
   [In-memory state (React)]
        |
   [localStorage] (optional persistence)
```

No network calls during gameplay. All logic is local.

---

## Screen routing

The app has no URL router. Screen is controlled by a `screen` state value in `App.jsx`:

| Screen value | Component | Trigger |
|---|---|---|
| `registration` | `PlayerRegistration` | Initial load, or after New Game |
| `round-zero` | `RoundZero` | After Start Game |
| `main-game` | `MainGame` | After all numbers assigned |
| `game-over` | `GameOver` | Auto (one player left) or manual End Game |

---

## File structure

```
src/
  components/
    Dartboard.tsx        — SVG dartboard with highlight props
    ScorePanel.tsx       — persistent player status panel
    TurnInput.tsx        — three-dart entry UI
    GameOver.tsx         — winner display & new game button
  screens/
    PlayerRegistration.tsx
    RoundZero.tsx
    MainGame.tsx
  logic/
    gameRules.ts         — pure functions: processTurn(), checkGameOver()
    constants.ts         — DARTBOARD_ORDER, MAX_PLAYERS, etc.
    types.ts             — shared TypeScript types (Player, GameState, Dart, etc.)
  App.tsx                — screen routing & top-level state
  main.tsx               — Vite entry point
```

---

## Key constants

```ts
export const DARTBOARD_ORDER  = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5] as const;
export const STARTING_LIVES   = 9;
export const KILLER_THRESHOLD = 3;
export const MAX_PLAYERS      = 8;
export const MIN_PLAYERS      = 2;
```

---

## Data model

### Player object

```js
{
  id: string,           // unique identifier
  name: string,         // display name
  number: number|null,  // assigned dart number (1–20), null until Round 0 complete
  killerProgress: number, // 0, 1, 2, or 3 (3 = Killer)
  isKiller: boolean,
  lives: number,        // 0–9; 0 = eliminated
  isEliminated: boolean,
}
```

### Game state (top-level, held in App.jsx)

```js
{
  screen: 'registration' | 'round-zero' | 'main-game' | 'game-over',
  players: Player[],
  currentPlayerIndex: number,  // index into players[] for whose turn it is
  roundZeroIndex: number,      // index of next player to assign a number in Round 0
  turnSummary: string[],       // messages to display after a turn
  winner: Player | Player[] | null,  // set on game-over
}
```

---

## Key components

| Component | Responsibility | Notes |
|-----------|----------------|-------|
| `App.jsx` | Top-level state; screen routing | Owns all game state |
| `PlayerRegistration` | Name entry, add/remove players | Validates min 2, non-empty names |
| `RoundZero` | Off-hand number assignment | Blocks duplicates, cycles players |
| `MainGame` | Composes ScorePanel + Dartboard + TurnInput | Layout only; passes state down |
| `ScorePanel` | Live player status table | Reactive to all state changes |
| `Dartboard` | Inline SVG with reactive highlights | Pure component; takes `players` as prop |
| `TurnInput` | Three-dart entry rows + Confirm | Calls `onConfirmTurn(darts[])` |
| `GameOver` | Winner display + New Game | Handles single winner and draws |
| `gameRules.ts` | Pure game logic functions | No React; fully unit-testable |
| `constants.ts` | Shared constants | `DARTBOARD_ORDER`, `STARTING_LIVES`, etc. |
| `types.ts` | Shared TypeScript types | `Player`, `GameState`, `Dart`, `Screen` |

---

## Dartboard SVG

- Built inline — no external image files.
- Each of the 20 segments rendered as SVG path arcs.
- Rings: outer single, treble, inner single, double, single bull, double bull.
- Segment colour driven by props:
  - Active player's number → bright green
  - Other active players' numbers → amber
  - Eliminated players' numbers → dimmed
  - No owner → standard dartboard colours (black/cream alternating, red/green rings)
- Number labels positioned at the outer edge of each segment.
- Board scales to fill available width (responsive).

---

## Game logic (gameRules.js)

### `processTurn(players, currentPlayerIndex, darts) → { updatedPlayers, summary[] }`

Applies the turn logic table from the product requirements to each dart in order. Returns the new player array and a list of summary strings for display.

### `checkGameOver(players) → { isOver, winner: Player | Player[] | null }`

Returns `isOver: true` if ≤ 1 player has lives ≥ 1. `winner` is null if it's a draw.

### `getNextPlayerIndex(players, currentIndex) → number`

Finds the next non-eliminated player in rotation (wrapping).

---

## Non-functional requirements

| Concern | Target | Approach |
|---------|--------|----------|
| Mobile usability | Fully usable on a phone portrait | Mobile-first CSS; large touch targets; no horizontal scroll |
| Performance | Instant UI updates | All state in memory; no network |
| Correctness | Rules match spec exactly | Pure logic functions with unit tests |
| Accessibility | Readable on phone screens | Sufficient contrast; large text for scores |

---

## Key decisions

See docs/DECISION_LOG.md for full decision history with context and rationale.
