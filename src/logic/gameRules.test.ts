import { describe, it, expect } from 'vitest'
import { processTurn, checkGameOver, getNextPlayerIndex } from './gameRules'
import type { Player, DartEntry } from './types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let _id = 0
function makePlayer(overrides: Partial<Player> = {}): Player {
  _id++
  return {
    id: `p${_id}`,
    name: `Player ${_id}`,
    number: _id,
    killerProgress: 0,
    isKiller: false,
    lives: 9,
    isEliminated: false,
    ...overrides,
  }
}

function miss(): DartEntry { return { miss: true } }
function hit(number: number, multiplier: 1 | 2 | 3): DartEntry { return { number, multiplier } }

// Resets the id counter before each test file execution — not needed per-test
// because makePlayer is called fresh in each test body.

// ---------------------------------------------------------------------------
// processTurn
// ---------------------------------------------------------------------------

describe('processTurn', () => {
  describe('misses', () => {
    it('three misses — no state change', () => {
      const p1 = makePlayer({ number: 1 })
      const p2 = makePlayer({ number: 2 })
      const { updatedPlayers, summary } = processTurn([p1, p2], 0, [miss(), miss(), miss()])
      expect(updatedPlayers[0]).toEqual(p1)
      expect(updatedPlayers[1]).toEqual(p2)
      expect(summary).toHaveLength(0)
    })

    it('does not mutate the input array', () => {
      const p1 = makePlayer({ number: 3 })
      const players = [p1]
      processTurn(players, 0, [hit(3, 1), miss(), miss()])
      expect(players[0].killerProgress).toBe(0) // original untouched
    })
  })

  describe('Step 2 — own number, not yet Killer: advance killer progress', () => {
    it('single adds 1 to killerProgress', () => {
      const p = makePlayer({ number: 5, killerProgress: 0 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 1), miss(), miss()])
      expect(updatedPlayers[0].killerProgress).toBe(1)
      expect(updatedPlayers[0].isKiller).toBe(false)
    })

    it('double adds 2 to killerProgress', () => {
      const p = makePlayer({ number: 5, killerProgress: 0 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 2), miss(), miss()])
      expect(updatedPlayers[0].killerProgress).toBe(2)
      expect(updatedPlayers[0].isKiller).toBe(false)
    })

    it('triple instantly becomes a Killer', () => {
      const p = makePlayer({ number: 5, killerProgress: 0 })
      const { updatedPlayers, summary } = processTurn([p], 0, [hit(5, 3), miss(), miss()])
      expect(updatedPlayers[0].killerProgress).toBe(3)
      expect(updatedPlayers[0].isKiller).toBe(true)
      expect(summary.some(s => s.includes('Killer'))).toBe(true)
    })

    it('progress 2 + single = becomes Killer', () => {
      const p = makePlayer({ number: 5, killerProgress: 2 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 1), miss(), miss()])
      expect(updatedPlayers[0].killerProgress).toBe(3)
      expect(updatedPlayers[0].isKiller).toBe(true)
    })

    it('progress 2 + double is capped at 3, not 4', () => {
      const p = makePlayer({ number: 5, killerProgress: 2 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 2), miss(), miss()])
      expect(updatedPlayers[0].killerProgress).toBe(3)
      expect(updatedPlayers[0].isKiller).toBe(true)
    })

    it('two hits in one turn accumulate progress across darts', () => {
      // progress 0, hit single twice → 2
      const p = makePlayer({ number: 5, killerProgress: 0 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 1), hit(5, 1), miss()])
      expect(updatedPlayers[0].killerProgress).toBe(2)
      expect(updatedPlayers[0].isKiller).toBe(false)
    })

    it('progress 0 + single + single + single = Killer across 3 darts', () => {
      const p = makePlayer({ number: 5, killerProgress: 0 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 1), hit(5, 1), hit(5, 1)])
      expect(updatedPlayers[0].isKiller).toBe(true)
    })
  })

  describe('Step 3 — own number, is Killer: lose lives', () => {
    it('Killer hits own number (single) — loses 1 life', () => {
      const p = makePlayer({ number: 5, killerProgress: 3, isKiller: true, lives: 9 })
      const { updatedPlayers, summary } = processTurn([p], 0, [hit(5, 1), miss(), miss()])
      expect(updatedPlayers[0].lives).toBe(8)
      expect(summary.some(s => s.includes('lost 1 life'))).toBe(true)
    })

    it('Killer hits own number (double) — loses 2 lives', () => {
      const p = makePlayer({ number: 5, killerProgress: 3, isKiller: true, lives: 9 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 2), miss(), miss()])
      expect(updatedPlayers[0].lives).toBe(7)
    })

    it('Killer hits own number (triple) — loses 3 lives', () => {
      const p = makePlayer({ number: 5, killerProgress: 3, isKiller: true, lives: 9 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 3), miss(), miss()])
      expect(updatedPlayers[0].lives).toBe(6)
    })

    it('Killer loses lives to 0 — is eliminated', () => {
      const p = makePlayer({ number: 5, killerProgress: 3, isKiller: true, lives: 2 })
      const { updatedPlayers, summary } = processTurn([p], 0, [hit(5, 3), miss(), miss()])
      expect(updatedPlayers[0].lives).toBe(0)
      expect(updatedPlayers[0].isEliminated).toBe(true)
      expect(summary.some(s => s.includes('eliminated'))).toBe(true)
    })

    it('lives are capped at 0 — never go negative', () => {
      const p = makePlayer({ number: 5, killerProgress: 3, isKiller: true, lives: 1 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 3), miss(), miss()])
      expect(updatedPlayers[0].lives).toBe(0)
    })
  })

  describe('Step 4 — Killer hits another player\'s number: target loses lives', () => {
    it('Killer hits target\'s number (single) — target loses 1 life', () => {
      const shooter = makePlayer({ number: 1, killerProgress: 3, isKiller: true })
      const target = makePlayer({ number: 2, lives: 9 })
      const { updatedPlayers, summary } = processTurn([shooter, target], 0, [hit(2, 1), miss(), miss()])
      expect(updatedPlayers[1].lives).toBe(8)
      expect(summary.some(s => s.includes('lost 1 life'))).toBe(true)
    })

    it('Killer hits target\'s number (double) — target loses 2 lives', () => {
      const shooter = makePlayer({ number: 1, killerProgress: 3, isKiller: true })
      const target = makePlayer({ number: 2, lives: 9 })
      const { updatedPlayers } = processTurn([shooter, target], 0, [hit(2, 2), miss(), miss()])
      expect(updatedPlayers[1].lives).toBe(7)
    })

    it('Killer hits target\'s number (triple) — target loses 3 lives', () => {
      const shooter = makePlayer({ number: 1, killerProgress: 3, isKiller: true })
      const target = makePlayer({ number: 2, lives: 9 })
      const { updatedPlayers } = processTurn([shooter, target], 0, [hit(2, 3), miss(), miss()])
      expect(updatedPlayers[1].lives).toBe(6)
    })

    it('target reaches 0 — is eliminated', () => {
      const shooter = makePlayer({ number: 1, killerProgress: 3, isKiller: true })
      const target = makePlayer({ number: 2, lives: 1 })
      const { updatedPlayers, summary } = processTurn([shooter, target], 0, [hit(2, 3), miss(), miss()])
      expect(updatedPlayers[1].lives).toBe(0)
      expect(updatedPlayers[1].isEliminated).toBe(true)
      expect(summary.some(s => s.includes('eliminated'))).toBe(true)
    })

    it('target lives capped at 0 — never negative', () => {
      const shooter = makePlayer({ number: 1, killerProgress: 3, isKiller: true })
      const target = makePlayer({ number: 2, lives: 2 })
      const { updatedPlayers } = processTurn([shooter, target], 0, [hit(2, 3), miss(), miss()])
      expect(updatedPlayers[1].lives).toBe(0)
    })
  })

  describe('Step 5 — non-Killer hits another player\'s number: no effect', () => {
    it('non-Killer hitting another player\'s number has no effect', () => {
      const shooter = makePlayer({ number: 1, isKiller: false })
      const target = makePlayer({ number: 2, lives: 9 })
      const { updatedPlayers } = processTurn([shooter, target], 0, [hit(2, 3), miss(), miss()])
      expect(updatedPlayers[1].lives).toBe(9)
      expect(updatedPlayers[1].isEliminated).toBe(false)
    })
  })

  describe('Step 6 — number not belonging to any active player: no effect', () => {
    it('hitting a number with no owner has no effect', () => {
      const p1 = makePlayer({ number: 1 })
      const p2 = makePlayer({ number: 2 })
      const { updatedPlayers } = processTurn([p1, p2], 0, [hit(20, 3), miss(), miss()])
      expect(updatedPlayers[0]).toEqual(p1)
      expect(updatedPlayers[1]).toEqual(p2)
    })

    it('hitting an eliminated player\'s number has no effect', () => {
      const shooter = makePlayer({ number: 1, isKiller: true, killerProgress: 3 })
      const eliminated = makePlayer({ number: 2, lives: 0, isEliminated: true })
      const { updatedPlayers } = processTurn([shooter, eliminated], 0, [hit(2, 3), miss(), miss()])
      expect(updatedPlayers[1].lives).toBe(0)
    })
  })

  describe('edge cases', () => {
    it('player eliminated mid-turn — subsequent dart on their number has no effect', () => {
      const shooter = makePlayer({ number: 1, isKiller: true, killerProgress: 3 })
      const target = makePlayer({ number: 2, lives: 1 })
      // Dart 1 eliminates target, Dart 2 hits target's number again → no effect
      const { updatedPlayers } = processTurn(
        [shooter, target],
        0,
        [hit(2, 1), hit(2, 3), miss()],
      )
      expect(updatedPlayers[1].lives).toBe(0)
      expect(updatedPlayers[1].isEliminated).toBe(true)
      // Lives still 0, not negative
    })

    it('Killer eliminates self mid-turn — subsequent dart on own number has no effect', () => {
      const p = makePlayer({ number: 5, killerProgress: 3, isKiller: true, lives: 1 })
      // Dart 1 eliminates self, Dart 2 hits own number → ownerIndex -1, no effect
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 3), hit(5, 3), miss()])
      expect(updatedPlayers[0].lives).toBe(0)
      expect(updatedPlayers[0].isEliminated).toBe(true)
    })

    it('becomes Killer on dart 1 — dart 2 hitting own number triggers step 3 (loses lives)', () => {
      // Progress 2 + single → Killer; then triple on own number → loses 3 lives
      const p = makePlayer({ number: 5, killerProgress: 2, isKiller: false, lives: 9 })
      const { updatedPlayers } = processTurn([p], 0, [hit(5, 1), hit(5, 3), miss()])
      expect(updatedPlayers[0].isKiller).toBe(true)
      expect(updatedPlayers[0].lives).toBe(6)
    })

    it('Killer can hit multiple targets in one turn', () => {
      const shooter = makePlayer({ number: 1, isKiller: true, killerProgress: 3 })
      const target1 = makePlayer({ number: 2, lives: 9 })
      const target2 = makePlayer({ number: 3, lives: 9 })
      const { updatedPlayers } = processTurn(
        [shooter, target1, target2],
        0,
        [hit(2, 2), hit(3, 3), miss()],
      )
      expect(updatedPlayers[1].lives).toBe(7)
      expect(updatedPlayers[2].lives).toBe(6)
    })

    it('shooter state is not affected by hitting other players', () => {
      const shooter = makePlayer({ number: 1, isKiller: true, killerProgress: 3, lives: 9 })
      const target = makePlayer({ number: 2, lives: 9 })
      const { updatedPlayers } = processTurn([shooter, target], 0, [hit(2, 3), miss(), miss()])
      expect(updatedPlayers[0].lives).toBe(9)
    })
  })
})

// ---------------------------------------------------------------------------
// checkGameOver
// ---------------------------------------------------------------------------

describe('checkGameOver', () => {
  it('3 players alive — not over', () => {
    const players = [makePlayer(), makePlayer(), makePlayer()]
    expect(checkGameOver(players).isOver).toBe(false)
  })

  it('2 players alive — not over', () => {
    const players = [makePlayer(), makePlayer()]
    expect(checkGameOver(players).isOver).toBe(false)
  })

  it('1 player alive — game over, that player wins', () => {
    const winner = makePlayer({ lives: 5 })
    const loser = makePlayer({ lives: 0 })
    const { isOver, winner: w } = checkGameOver([winner, loser])
    expect(isOver).toBe(true)
    expect(w).toEqual(winner)
  })

  it('0 players alive — game over, draw (winner is null)', () => {
    const players = [makePlayer({ lives: 0 }), makePlayer({ lives: 0 })]
    const { isOver, winner } = checkGameOver(players)
    expect(isOver).toBe(true)
    expect(winner).toBeNull()
  })

  it('eliminated player with 0 lives does not count as alive', () => {
    const alive = makePlayer({ lives: 3 })
    const eliminated = makePlayer({ lives: 0, isEliminated: true })
    const { isOver, winner } = checkGameOver([alive, eliminated])
    expect(isOver).toBe(true)
    expect(winner).toEqual(alive)
  })
})

// ---------------------------------------------------------------------------
// getNextPlayerIndex
// ---------------------------------------------------------------------------

describe('getNextPlayerIndex', () => {
  it('advances to next player', () => {
    const players = [makePlayer(), makePlayer(), makePlayer()]
    expect(getNextPlayerIndex(players, 0)).toBe(1)
    expect(getNextPlayerIndex(players, 1)).toBe(2)
  })

  it('wraps around from last to first', () => {
    const players = [makePlayer(), makePlayer(), makePlayer()]
    expect(getNextPlayerIndex(players, 2)).toBe(0)
  })

  it('skips eliminated players', () => {
    const players = [
      makePlayer(),
      makePlayer({ isEliminated: true }),
      makePlayer(),
    ]
    expect(getNextPlayerIndex(players, 0)).toBe(2)
  })

  it('skips multiple consecutive eliminated players', () => {
    const players = [
      makePlayer(),
      makePlayer({ isEliminated: true }),
      makePlayer({ isEliminated: true }),
      makePlayer(),
    ]
    expect(getNextPlayerIndex(players, 0)).toBe(3)
  })

  it('wraps and skips — jumps over eliminated at end of array', () => {
    const players = [
      makePlayer(),
      makePlayer(),
      makePlayer({ isEliminated: true }),
    ]
    expect(getNextPlayerIndex(players, 1)).toBe(0)
  })

  it('returns currentIndex when all other players are eliminated', () => {
    const players = [
      makePlayer(),
      makePlayer({ isEliminated: true }),
      makePlayer({ isEliminated: true }),
    ]
    expect(getNextPlayerIndex(players, 0)).toBe(0)
  })
})
