export type Screen = 'registration' | 'round-zero' | 'main-game' | 'game-over'

export type Multiplier = 1 | 2 | 3

export interface Dart {
  miss: true
  number?: never
  multiplier?: never
}

export interface DartHit {
  miss?: false
  number: number        // 1–20
  multiplier: Multiplier
}

export type DartEntry = Dart | DartHit

export interface Player {
  id: string
  name: string
  number: number | null  // assigned in Round 0; null until then
  killerProgress: 0 | 1 | 2 | 3
  isKiller: boolean
  lives: number          // 0–9; 0 = eliminated
  isEliminated: boolean
}

export interface GameState {
  screen: Screen
  players: Player[]
  currentPlayerIndex: number   // whose turn it is in main game
  roundZeroIndex: number       // which player is assigning their number
  turnSummary: string[]        // messages shown after last turn
  winner: Player | Player[] | null
}
