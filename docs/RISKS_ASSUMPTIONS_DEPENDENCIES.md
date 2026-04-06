# Risks, Assumptions, and Dependencies — Killer Darts Scorer

Keep this document updated as the project evolves.

---

## Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| SVG dartboard geometry is complex to get exactly right | Medium | Medium | Implement and verify segment order early; use a reference diagram |
| Game logic edge cases (e.g. multiple eliminations in one turn) cause bugs | Medium | High | Implement logic as pure functions with unit tests before wiring UI |
| Mobile layout breaks if score panel or dartboard is too tall | Medium | High | Test on a real phone early; use mobile-first CSS from the start |
| Scope expands (e.g. rules variants, animations) beyond original brief | Low | Medium | Keep non-goals list visible; flag any scope additions explicitly |

**Scale:** Likelihood and Impact are Low / Medium / High.

---

## Assumptions

- The app will be used on a modern mobile browser (Chrome/Safari on iOS/Android)
- No deployment or hosting is required — local dev build is sufficient for this session
- The `next-supabase` scaffold template is **not** used; the project starts fresh with Vite
- localStorage persistence is deferred to backlog — not in scope for initial build
- Tailwind CSS is used for styling
- TypeScript is used throughout (`.ts` / `.tsx`)

---

## Dependencies

| Dependency | Type | Risk level | Notes |
|------------|------|------------|-------|
| React | npm / runtime | Low | Stable; widely used |
| Vite | npm / build tool | Low | Stable; fast HMR |
| Tailwind CSS | npm / styling | Low | Optional — plain CSS is a valid alternative |
| Node.js (local) | Dev tooling | Low | Required to run Vite dev server |
