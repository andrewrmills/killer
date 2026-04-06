# Project Brief — Killer Darts Scorer

A concise overview of what this project is, why it exists, and what it must achieve.

---

## In one sentence

A mobile-first, browser-only web app for scoring the dart game Killer — used live at a dartboard on a phone.

## What is this project?

Killer is a multiplayer darts game where each player is assigned a number and must hit it three times to become a "Killer", then use their Killer status to eliminate opponents by hitting their numbers. This app manages all game state: player registration, number assignment, killer progress, lives, turn rotation, and winner detection.

**Type:** Web app
**Stack:** React + Vite, no backend

## Goal

Deliver a fully playable, rules-complete Killer scorer that works reliably on a phone screen in portrait orientation, with no installation or account required.

## Who is it for?

Groups of 2–8 people playing darts who want a scorer that runs on any phone browser and doesn't require paper or mental arithmetic. The primary user is one person holding the phone and entering scores while others throw.

## What does it do?

- Registers 2–8 players with names
- Runs Round 0: cycles through players, assigns each a unique number (1–20), blocks duplicates
- Renders a correctly ordered SVG dartboard with highlights for active/other players' numbers
- Manages turn-by-turn dart entry (3 darts per turn, number + multiplier, or Miss)
- Applies full Killer rules: killer-progress tally, lives deduction, elimination, game-over detection
- Displays live score panel (name, number, killer status, lives) throughout
- Shows turn summary notifications after each confirmed turn
- Handles manual End Game with tied-life tiebreak logic
- Optional: persists state to localStorage with a Resume prompt on reload

## What does it NOT do?

- No backend, server, or network requests
- No user accounts or authentication
- No game history or statistics database
- No sound effects or complex animations
- No rules variants (starting lives, shared numbers, etc.)
- No online multiplayer or real-time sync

## Key constraints

- Must be fully usable on a phone in portrait orientation without scrolling
- All touch targets must be large enough for finger use
- SVG dartboard must be rendered inline — no external image files
- Dartboard segment order (clockwise from top): `20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5`

## Success criteria

This project is successful when:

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

## Open questions

- Should localStorage persistence be implemented in this session, or deferred to polish? (prompt marks it optional)
- Tailwind CSS or plain CSS? (prompt says "prioritise clarity and touch-friendliness" — either is acceptable)
