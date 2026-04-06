import { KILLER_THRESHOLD } from './constants'
import type { DartEntry, Player } from './types'

export interface TurnResult {
  updatedPlayers: Player[]
  summary: string[]
}

export interface GameOverResult {
  isOver: boolean
  winner: Player | Player[] | null
}

const MULTIPLIER_NAME: Record<1 | 2 | 3, string> = {
  1: 'Single',
  2: 'Double',
  3: 'Triple',
}

/**
 * Process a full turn (3 darts) for the player at currentPlayerIndex.
 * Returns a new players array with updated state, plus a summary of events.
 * Pure function — does not mutate the input array.
 */
export function processTurn(
  players: Player[],
  currentPlayerIndex: number,
  darts: [DartEntry, DartEntry, DartEntry],
): TurnResult {
  // Shallow-clone each player so we can mutate freely
  const state = players.map(p => ({ ...p }))
  const summary: string[] = []

  darts.forEach((dart, i) => {
    if (dart.miss) return

    const dartLabel = `Dart ${i + 1}`
    const { number, multiplier } = dart

    // Re-read shooter each dart — state may have changed (e.g. just became Killer)
    const shooter = state[currentPlayerIndex]

    // Find the owner of this number among non-eliminated players
    const ownerIndex = state.findIndex(p => !p.isEliminated && p.number === number)
    const isOwnNumber = ownerIndex === currentPlayerIndex

    if (isOwnNumber) {
      if (!shooter.isKiller) {
        // Step 2 — own number, not yet Killer: advance killer progress
        const newProgress = Math.min(KILLER_THRESHOLD, shooter.killerProgress + multiplier) as 0 | 1 | 2 | 3
        const nowKiller = newProgress >= KILLER_THRESHOLD
        state[currentPlayerIndex] = { ...shooter, killerProgress: newProgress, isKiller: nowKiller }
        if (nowKiller) {
          summary.push(`${dartLabel}: ${shooter.name} is now a Killer!`)
        }
      } else {
        // Step 3 — own number, is Killer: lose lives
        const newLives = Math.max(0, shooter.lives - multiplier)
        state[currentPlayerIndex] = { ...shooter, lives: newLives }
        summary.push(
          `${dartLabel} hit ${shooter.name}'s own number (${MULTIPLIER_NAME[multiplier]}) — ${shooter.name} lost ${multiplier} ${multiplier === 1 ? 'life' : 'lives'}.`,
        )
        if (newLives === 0) {
          state[currentPlayerIndex] = { ...state[currentPlayerIndex], isEliminated: true }
          summary.push(`${shooter.name} has been eliminated!`)
        }
      }
    } else if (ownerIndex !== -1) {
      // Number belongs to a different active player
      if (shooter.isKiller) {
        // Step 4 — Killer hits another player's number: target loses lives
        const target = state[ownerIndex]
        const newLives = Math.max(0, target.lives - multiplier)
        state[ownerIndex] = { ...target, lives: newLives }
        summary.push(
          `${dartLabel} hit ${target.name}'s number (${MULTIPLIER_NAME[multiplier]}) — ${target.name} lost ${multiplier} ${multiplier === 1 ? 'life' : 'lives'}.`,
        )
        if (newLives === 0) {
          state[ownerIndex] = { ...state[ownerIndex], isEliminated: true }
          summary.push(`${target.name} has been eliminated!`)
        }
      }
      // Step 5 — non-Killer hits another player's number: no effect
    }
    // Step 6 — ownerIndex === -1 (no active owner): no effect
  })

  return { updatedPlayers: state, summary }
}

/**
 * Check whether the game is over.
 * Over when 0 or 1 players have lives remaining.
 * Draw (winner: null) when 0 players remain.
 */
export function checkGameOver(players: Player[]): GameOverResult {
  const alive = players.filter(p => p.lives > 0)
  if (alive.length === 0) return { isOver: true, winner: null }
  if (alive.length === 1) return { isOver: true, winner: alive[0] }
  return { isOver: false, winner: null }
}

/**
 * Return the index of the next non-eliminated player after currentIndex (wrapping).
 * Falls back to currentIndex if every other player is eliminated.
 */
export function getNextPlayerIndex(players: Player[], currentIndex: number): number {
  const n = players.length
  for (let i = 1; i < n; i++) {
    const idx = (currentIndex + i) % n
    if (!players[idx].isEliminated) return idx
  }
  return currentIndex
}
