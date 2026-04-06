# Killer Darts Scorer

A mobile-first, browser-only web app for scoring the darts game Killer. Designed for use on a phone at a dartboard — no installation, no account, no backend.

---

## What is Killer?

Killer is a multiplayer darts game where each player is assigned a number and must hit it three times to become a "Killer", then use their status to eliminate opponents by hitting their numbers. Last player standing wins.

This app manages all game state: player registration, number assignment, killer progress, lives, turn rotation, and winner detection.

---

## Getting started

### Prerequisites

- Node.js 18+
- npm

### Run locally

```bash
git clone <repo-url>
cd Killer

npm install
npm run dev
```

Open the URL shown in your terminal on your phone (same Wi-Fi network) or desktop browser.

### Build for production

```bash
npm run build
# Output is in dist/ — serve as a static site from any host
```

---

## Stack

| | |
|---|---|
| Framework | React + Vite |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State | `useState` / `useReducer` |
| Persistence | None (localStorage deferred to backlog) |
| Backend | None |

---

## Features

- Register 2–8 players with names
- Round 0: assign each player a unique number (1–20), blocks duplicates
- Inline SVG dartboard with correct clockwise segment order and per-player highlights
- Turn-by-turn dart entry: number, multiplier (S/D/T), or Miss — unset darts count as misses
- Inline confirmation panel before each turn is committed
- Full Killer rules: killer-progress tally, lives deduction, elimination, game-over detection
- Live score panel showing name, number, killer status (— / I / II / K), and lives
- Turn summary notifications after each confirmed turn
- Manual End Game with tied-life tiebreak logic
- New Game resets all state

---

## Documentation

| Doc | Purpose |
|-----|---------|
| [CLAUDE.md](CLAUDE.md) | Context for Claude Code — read this first |
| [docs/PROJECT_BRIEF.md](docs/PROJECT_BRIEF.md) | What this project is and why it exists |
| [docs/PRODUCT_REQUIREMENTS.md](docs/PRODUCT_REQUIREMENTS.md) | Feature requirements and acceptance criteria |
| [docs/TECHNICAL_SPEC.md](docs/TECHNICAL_SPEC.md) | Architecture and technical decisions |
| [docs/TASKS.md](docs/TASKS.md) | Current task list |
| [docs/DECISION_LOG.md](docs/DECISION_LOG.md) | Key decisions and rationale |
| [docs/SESSION_LOG.md](docs/SESSION_LOG.md) | Working session notes |
