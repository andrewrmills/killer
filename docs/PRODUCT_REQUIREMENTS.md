# Product Requirements — Killer Darts Scorer

**Status:** Draft
**Last updated:** 2026-04-06

---

## Overview

A mobile-first, browser-only web app for scoring the dart game Killer for 2–8 players.

**Goal:** Players can complete a full game of Killer on a phone, with the app handling all rules, state, and scoring automatically.

---

## Goals

- Correctly implement all Killer game rules with no manual calculation by players
- Work reliably on a phone in portrait orientation at a dartboard
- Give clear turn-by-turn feedback so players always know what happened and whose turn it is

## Non-goals

- Online multiplayer or real-time sync
- User accounts or authentication
- Game history or statistics database
- Sound effects or animations beyond simple CSS transitions
- Rules variants (different starting lives, shared numbers, etc.)

---

## Functional requirements

### Player Registration

| ID | Requirement | Priority |
|----|-------------|----------|
| F1 | Allow 2–8 players to be registered with names | Must have |
| F2 | Each name must be non-empty (trimmed) | Must have |
| F3 | Add Player / Remove Player controls; minimum of 2 always enforced | Must have |
| F4 | Start Game button proceeds to Round 0 | Must have |

### Round 0 — Number Assignment

| ID | Requirement | Priority |
|----|-------------|----------|
| F5 | Cycle through each player in registration order | Must have |
| F6 | Prompt: "[Player Name] — throw with your off hand and enter your number." | Must have |
| F7 | Accept numbers 1–20 only (bullseye not valid) | Must have |
| F8 | Block duplicate numbers with inline error: "That number is already taken — re-throw and try again." | Must have |
| F9 | Auto-proceed to Main Game once all players have a unique number | Must have |

### Main Game — Score Panel

| ID | Requirement | Priority |
|----|-------------|----------|
| F10 | Always-visible panel showing: name, assigned number, killer status, lives | Must have |
| F11 | Killer status displayed as `—` (0 hits), `I` (1 hit), `II` (2 hits), `K` (Killer) | Must have |
| F12 | Eliminated players visually differentiated (greyed out / struck through) | Must have |
| F13 | Active Killers visually differentiated (e.g. highlighted in red) | Must have |

### Main Game — Dartboard

| ID | Requirement | Priority |
|----|-------------|----------|
| F14 | SVG dartboard rendered inline (no external image file) | Must have |
| F15 | Correct clockwise segment order from top: `20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5` | Must have |
| F16 | All rings present: outer single, treble, inner single, double, single bull, double bull | Must have |
| F17 | Active player's number highlighted in a distinct colour (e.g. bright green) | Must have |
| F18 | Other active players' numbers highlighted in a second colour (e.g. amber) | Must have |
| F19 | Eliminated players' numbers dimmed | Must have |
| F20 | Highlights update reactively on player state change | Must have |
| F21 | Board fills available width on mobile without scrolling | Must have |

### Main Game — Turn Input

| ID | Requirement | Priority |
|----|-------------|----------|
| F22 | Heading: "[Player Name]'s turn" | Must have |
| F23 | Three dart-entry rows: Dart 1, Dart 2, Dart 3 | Must have |
| F24 | Each row: number selector (1–20 + Miss) and multiplier selector (Single/Double/Triple) | Must have |
| F25 | Multiplier disabled/hidden when Miss is selected | Must have |
| F26 | Confirm Turn button active only when all three darts are entered | Must have |
| F27 | After confirming: process turn, update state, show summary, advance to next active player | Must have |
| F28 | Players with 0 lives are automatically skipped in rotation | Must have |

### Game Over

| ID | Requirement | Priority |
|----|-------------|----------|
| F29 | Auto-trigger when only one player (or zero) has lives ≥ 1 | Must have |
| F30 | Display winner's name prominently | Must have |
| F31 | Show final summary of all players' life counts | Must have |
| F32 | New Game button resets everything to Player Registration | Must have |
| F33 | Handle draw (all remaining eliminated in same turn) | Must have |

### Manual End Game

| ID | Requirement | Priority |
|----|-------------|----------|
| F34 | End Game button accessible at any point during main game | Must have |
| F35 | Confirmation dialog: "End the game now? The player with the most lives will be declared the winner." | Must have |
| F36 | Single leader → winner; tied leaders → all declared joint winners | Must have |

### Persistence (optional)

| ID | Requirement | Priority |
|----|-------------|----------|
| F37 | Persist game state to localStorage | Could have |
| F38 | On load with saved state: show "Resume Game" prompt | Could have |

---

## Game logic requirements

### Killer-progress rules
- Player must hit their own number a cumulative total of 3 times to become a Killer
- Single = 1 hit, Double = 2 hits, Triple = 3 hits (instantly becomes Killer)
- Once Killer status (`K`) is reached, further self-hits affect lives only

### Lives rules
- Every player starts with 9 lives
- Lives lost only when a **Killer** hits the target player's number
- Lives lost = multiplier (Single=1, Double=2, Triple=3)
- Lives capped at 0; player eliminated at 0
- Non-Killers cannot take lives from anyone
- Killers CAN take lives from themselves (hitting own number)

### Turn processing (per dart, in order)

| Step | Condition | Action |
|------|-----------|--------|
| 1 | Miss | No effect |
| 2 | Own number, not yet Killer | Add multiplier to tally (max 3); if tally ≥ 3, mark as Killer |
| 3 | Own number, is Killer | Deduct lives equal to multiplier; cap at 0 |
| 4 | Another active player's number, is Killer | Deduct lives equal to multiplier from target; cap at 0; eliminate if 0 |
| 5 | Another active player's number, not Killer | No effect |
| 6 | Number not belonging to any active player | No effect |

### Post-turn checks
- If only one player has lives ≥ 1 → Game Over (winner)
- If zero players have lives ≥ 1 → Game Over (draw)
- Otherwise advance to next active player (rotation wraps)

---

## Edge cases

| Scenario | Expected behaviour |
|----------|--------------------|
| Player eliminated mid-turn | Eliminate immediately; continue processing remaining darts |
| Killer hits own number to 0 lives | Killer is eliminated; game-over check runs after all three darts |
| Last two players — one eliminated in a turn | Game ends immediately; do not start next turn |
| All remaining players eliminated in one turn | Declare a draw |
| All three darts are Miss | Valid turn; no state changes; advance to next player |
| Multiplier would take lives below 0 | Cap at 0; still eliminate the player |

---

## Non-functional requirements

| ID | Requirement | Target |
|----|-------------|--------|
| N1 | Mobile-first | Fully usable on a phone in portrait orientation without scrolling |
| N2 | Touch targets | Large enough for comfortable finger use |
| N3 | Responsiveness | Also renders acceptably on tablet and desktop |
| N4 | No backend | Runs entirely in the browser; no network requests for gameplay |
| N5 | No build-time external assets | Dartboard SVG inline; no external image files |

---

## Primary user flow

1. User opens app → Player Registration screen
2. Enters 2–8 player names → taps Start Game
3. Round 0: each player enters their off-hand number; duplicates blocked
4. Main Game screen: score panel + dartboard + turn input always visible
5. Active player enters 3 darts, taps Confirm Turn
6. Turn summary shown; state updated; next player's turn begins
7. Play continues until one player remains (or End Game tapped)
8. Game Over screen shows winner and final lives; New Game resets

---

## Acceptance criteria

- [ ] 2–8 players can be registered with unique names
- [ ] Round 0 blocks duplicate numbers and prompts re-throws
- [ ] Dartboard SVG renders with correct segment order and number labels
- [ ] Active player's number and opponents' numbers highlighted in distinct colours
- [ ] Killer-progress tally (`I` / `II` / `K`) updates correctly for all players
- [ ] Life deductions apply with correct multiplier logic (1 / 2 / 3)
- [ ] Non-Killers cannot deduct lives from other players
- [ ] Killers can deduct lives from themselves
- [ ] Eliminated players are removed from the turn rotation immediately
- [ ] Game-over is detected automatically and the winner is displayed
- [ ] Manual End Game handles tied-life-count draws correctly
- [ ] New Game resets all state cleanly
- [ ] App is fully usable on a mobile phone in portrait orientation
- [ ] Turn summary notifications are shown after each confirmed turn

---

## Open questions

| Question | Owner | Status |
|----------|-------|--------|
| Implement localStorage persistence in this session or defer to polish? | Andrew | Open |
| Tailwind CSS or plain CSS? | Andrew | Open |
