# Killer Darts Scorer — Claude Code Prompt

Build a web application for scoring the dart game **Killer**. Follow these requirements exactly.

---

## 1. Game Rules & Terminology

### 1.1 The Setup (Round 0)

- Each player throws one dart using their **off hand** (right-handers throw left-handed, and vice versa).
- The segment the dart lands in becomes that player's **number** for the entire game.
- Valid numbers are **1–20**. The bullseye is not a valid assignment — if a player hits it they must re-throw.
- If a player's dart lands on a number already claimed by another player, they must **re-throw** until they have a unique number.
- Round 0 is managed by the app: it cycles through each player in turn, accepts their number, and blocks duplicates with an error message prompting a re-throw.

### 1.2 Killer Status

- A player must hit their own number a cumulative total of **3 times** to become a Killer.
- The multiplier of the hit counts toward the tally:
  - Single = 1 hit
  - Double = 2 hits
  - Triple = 3 hits (instantly becomes a Killer)
- Killer-progress is displayed for all players at all times:
  - No hits yet → `—`
  - 1 hit → `I`
  - 2 hits → `II`
  - 3+ hits → `K` (Killer)

### 1.3 Lives

- Every player starts with **9 lives**.
- A player loses lives when their number is hit by any **Killer** (including themselves, once they are a Killer).
- Lives lost = the multiplier of the hit (Single = 1, Double = 2, Triple = 3).
- Lives are capped at 0 — they cannot go negative.
- A player who reaches 0 lives is **eliminated** and removed from the turn rotation immediately.

### 1.4 Key Interactions

- Hitting a number that belongs to no active player has **no effect**.
- A player who is **not yet a Killer** cannot take lives from others, even if they hit their number.
- A **Killer** who hits their own number **loses lives** (same rule as anyone else hitting that number).
- Once a player reaches Killer status (`K`), their tally stays at K — further self-hits only affect lives.

---

## 2. Application Screens & Flow

### 2.1 Player Registration

- Displayed on first load and after a New Game reset.
- Allow **2–8 players**.
- Each player has a text input for their name (required, non-empty, trimmed).
- Provide Add Player and Remove Player controls; the minimum of 2 must always be maintained.
- A **Start Game** button proceeds to Round 0.

### 2.2 Round 0 — Number Assignment

- Display heading: *"Round 0 — Assigning Numbers"*
- Cycle through each player in registration order.
- Show prompt: *"[Player Name] — throw with your off hand and enter your number."*
- Provide a number input (1–20) and a **Confirm** button.
- If the number is already taken, show an inline error: *"That number is already taken — re-throw and try again."* Clear the input; do not advance.
- Once all players have a unique number, automatically proceed to the Main Game screen.

### 2.3 Main Game Screen

This screen has two zones that are always visible together.

#### Score Panel (persistent)

Shows the current state of all players at all times. For each player display:

- Name
- Assigned number
- Killer status: `—`, `I`, `II`, or `K`
- Lives remaining
- Eliminated players clearly differentiated (greyed out, struck through, etc.)
- Active Killers clearly differentiated (e.g. highlighted in red)

#### Dartboard Display

- An SVG dartboard rendered inline (do not use an external image file).
- Correct standard layout — numbers 1–20 in clockwise order from the top: `20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5`
- Segments: outer single, treble ring, inner single, double ring, single bull, double bull.
- **Active player's number** highlighted in a distinct colour (e.g. bright green).
- **Other active players' numbers** highlighted in a second colour (e.g. amber).
- Eliminated players' numbers dimmed or de-highlighted.
- The board fills available width on mobile without scrolling.

#### Turn Input

- Heading: *"[Player Name]'s turn"*
- Three dart-entry rows (Dart 1, Dart 2, Dart 3). Each row has:
  - A **number selector** — values 1–20, plus **Miss**.
  - A **multiplier selector** — Single, Double, Triple (disabled/hidden when Miss is selected).
- A **Confirm Turn** button — only active when all three darts have been entered (Miss counts as entered).
- After confirming, process the turn (see Section 3), update all state, show a turn summary, then advance to the next active player.
- Players with 0 lives are automatically skipped in the rotation.

### 2.4 Game Over Screen

- Triggered automatically when only one player has lives remaining.
- Display the winner's name prominently.
- Show a final summary of all players' life counts.
- A **New Game** button resets everything to the Player Registration screen.

### 2.5 Manual End Game

- A clearly labelled **End Game** button is accessible at any point during the main game.
- Pressing it shows a confirmation dialog: *"End the game now? The player with the most lives will be declared the winner."*
- On confirmation:
  - If one player has the most lives → they are the winner.
  - If two or more players are tied → display all as joint winners.
- Navigate to the Game Over screen with the result.

---

## 3. Game Logic — Processing a Turn

Apply the following logic for **each dart** in order:

| Step | Condition | Action |
|------|-----------|--------|
| 1 | Dart is a Miss | No effect. Skip to next dart. |
| 2 | Hits active player's own number AND player is **not yet a Killer** | Add multiplier to Killer-progress tally (max 3). If tally reaches 3, mark as Killer (`K`). |
| 3 | Hits active player's own number AND player **is a Killer** | Deduct lives equal to multiplier from the active player. Cap at 0. |
| 4 | Hits another active player's number AND active player **is a Killer** | Deduct lives equal to multiplier from the target. Cap at 0. If target reaches 0, eliminate immediately. |
| 5 | Hits another active player's number AND active player is **not a Killer** | No effect. |
| 6 | Hits a number not belonging to any active player | No effect. |

After all three darts are processed:

- Check for game over: if only one player has lives ≥ 1, go to the Game Over screen.
- Otherwise, advance to the next player in rotation who still has lives ≥ 1.
- Rotation wraps (after the last player, return to the first active player).

---

## 4. UI / UX Requirements

### 4.1 Responsive Design

- **Mobile-first** — the primary use case is a phone screen in portrait orientation held by someone standing at a dartboard.
- Must also render acceptably on tablet and desktop.
- All touch targets (buttons, selectors) must be large enough for comfortable finger use.

### 4.2 Dartboard SVG

- Build the board as an inline SVG or Canvas element — no external image files.
- Correct clockwise segment order from top: `20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5`
- Include all rings: outer single, treble, inner single, double, single bull, double bull.
- Segment highlights must update reactively when player state changes.

### 4.3 State & Persistence

- All game state held in memory — no backend required.
- Optionally: persist to `localStorage` so a page refresh doesn't lose the game. If implemented, show a *"Resume Game"* prompt on load when saved state is detected.

### 4.4 Feedback & Notifications

- After each confirmed turn, briefly summarise what happened — e.g. *"Dart 2 hit 17 (Double) — Sarah lost 2 lives."* (toast or inline summary that clears on the next turn).
- When a player is eliminated: *"[Player Name] has been eliminated!"*
- When a player becomes a Killer: *"[Player Name] is now a Killer!"*
- Never auto-advance turns — each player must explicitly press Confirm.

---

## 5. Edge Cases

| Scenario | Expected Behaviour |
|----------|--------------------|
| Player eliminated mid-turn | Eliminate immediately; continue processing remaining darts normally. |
| Killer hits own number taking themselves to 0 lives | Killer is eliminated. Game-over check runs after all three darts resolve. |
| Last two players — one eliminated in a turn | Game ends immediately; do not start the next turn. |
| All remaining players eliminated in a single turn | Declare a draw on the Game Over screen. |
| All three darts are Miss | Valid turn; no state changes. Advance to next player. |
| Multiplier would take lives below 0 | Cap at 0. Still eliminate the player. |

---

## 6. Suggested Architecture

### Stack

- **React + Vite** (recommended) or plain HTML/CSS/JS — no backend needed.
- State: `useState` / `useReducer`, or Zustand for larger scale.
- Styling: Tailwind CSS or plain CSS — prioritise clarity and touch-friendliness.

### File Structure

```
src/
  components/
    Dartboard.jsx        — SVG dartboard with highlight props
    ScorePanel.jsx       — persistent player status panel
    TurnInput.jsx        — three-dart entry UI
    GameOver.jsx         — winner display & new game button
  screens/
    PlayerRegistration.jsx
    RoundZero.jsx
    MainGame.jsx
  logic/
    gameRules.js         — pure functions: processTurn(), checkGameOver()
    constants.js         — DARTBOARD_ORDER, MAX_PLAYERS, etc.
  App.jsx                — screen routing & top-level state
```

### Key Constants

```js
const DARTBOARD_ORDER   = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const STARTING_LIVES    = 9;
const KILLER_THRESHOLD  = 3;
const MAX_PLAYERS       = 8;
const MIN_PLAYERS       = 2;
```

---

## 7. Out of Scope

Do not implement unless explicitly requested:

- Online multiplayer or real-time sync
- User accounts or authentication
- Game history / statistics database
- Sound effects or animations beyond simple CSS transitions
- Rules variants (different starting lives, shared numbers, etc.)

---

## 8. Acceptance Criteria

The build is complete when all of the following pass:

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