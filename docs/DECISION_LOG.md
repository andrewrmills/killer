# Decision Log — Killer Darts Scorer

Record key technical and product decisions here so future contributors
(and future you) understand why things are the way they are.

---

## When to log a decision

- Choosing between two or more technical approaches
- Adopting or dropping a dependency, library, or tool
- Changing the data model or an API contract
- Deferring something intentionally (with a reason)
- Anything that prompted discussion before committing to an approach

---

## Format

### YYYY-MM-DD — Title of the decision

**Context:** Why this decision was needed. What problem were we solving?

**Decision:** What was decided and why.

**Alternatives considered:** What else was on the table and why it was not chosen.

**Consequences:** What this means going forward. Trade-offs accepted.

---

## Log

### 2026-04-06 — Use React + Vite instead of the scaffold's next-supabase template

**Context:**
The project was initialised using a Launchpad scaffold that defaulted to a `next-supabase` template (Next.js + Supabase). However, the Killer Darts Scorer requires no backend, no database, and no SSR — it runs entirely in the browser from in-memory state.

**Decision:**
Use React + Vite (plain SPA) instead of the next-supabase template. The scaffold docs have been rewritten to reflect this.

**Alternatives considered:**
- Keep next-supabase: would bring in Next.js routing, SSR, and Supabase client — all unnecessary complexity and potential confusion for a purely client-side app.
- Plain HTML/CSS/JS: viable for this scope, but React gives easier reactive state management for the dartboard highlights and turn logic.

**Consequences:**
- All scaffold-generated references to `next-supabase`, `mcw_bc_search`, and Supabase have been removed from docs.
- The Vite project will need to be initialised from scratch (`npm create vite@latest`).
- No deployment target is defined yet — the app can be served as a static build from any host.

### 2026-04-06 — TypeScript over JavaScript

**Context:** Prompt specified JSX without committing to TypeScript or JavaScript.

**Decision:** Use TypeScript. Files will be `.tsx` / `.ts`.

**Alternatives considered:** Plain JavaScript — less setup, but TypeScript catches shape errors in game state (e.g. wrong player object structure) and is worth the small overhead for a project of this complexity.

**Consequences:** Vite project initialised with the React + TypeScript template. `gameRules.ts` logic functions will have typed signatures.

### 2026-04-06 — Tailwind CSS over plain CSS

**Context:** Prompt said either was acceptable.

**Decision:** Use Tailwind CSS.

**Alternatives considered:** Plain CSS — zero configuration, but Tailwind speeds up mobile-first layout and touch-target sizing without writing custom breakpoints.

**Consequences:** Tailwind installed and configured at project init. File structure suggestion in prompt updated from `.jsx` to `.tsx`.

### 2026-04-07 — Confirm turn: unset darts counted as misses with inline confirmation panel

**Context:**
The original TurnInput required all 3 darts to be entered before the Confirm Turn button was enabled. In practice this was friction — a player who misses a dart shouldn't need to explicitly select "Miss" for each unentered dart.

**Decision:**
Unset darts are treated as misses. The Confirm Turn button is always enabled. Clicking it shows an inline confirmation panel within the same card, listing all 3 dart choices (with unset ones labelled "Miss (not entered)"). The player can Edit (return to input with selections intact) or Accept (commit the turn).

**Alternatives considered:**
- Keep the all-3-required gate: predictable, but unnecessary friction.
- Use a modal/overlay: more visually prominent but heavier; inline panel fits the existing card layout better on mobile.

**Consequences:**
`toEntry()` already treated `'unset'` as a miss — no game logic changes required. Change is contained to `TurnInput.tsx`.

### 2026-04-06 — Defer localStorage persistence

**Context:** Prompt marks localStorage persistence (with Resume prompt) as optional.

**Decision:** Defer to backlog. Not in scope for this session.

**Alternatives considered:** Implement during core build — cleaner than retrofitting, but adds complexity that is not needed to validate the core game.

**Consequences:** All game state lives in memory only. A page refresh loses the current game. Added to backlog in TASKS.md.
