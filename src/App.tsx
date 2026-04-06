import { useState } from 'react'
import { STARTING_LIVES } from './logic/constants'
import type { GameState, Player } from './logic/types'
import PlayerRegistration from './screens/PlayerRegistration'
import RoundZero from './screens/RoundZero'
import MainGame from './screens/MainGame'
import GameOver from './components/GameOver'

function initialState(): GameState {
  return {
    screen: 'registration',
    players: [],
    currentPlayerIndex: 0,
    roundZeroIndex: 0,
    turnSummary: [],
    winner: null,
  }
}

export default function App() {
  const [game, setGame] = useState<GameState>(initialState)

  function handleStartGame(names: string[]) {
    const players: Player[] = names.map(name => ({
      id: crypto.randomUUID(),
      name: name.trim(),
      number: null,
      killerProgress: 0,
      isKiller: false,
      lives: STARTING_LIVES,
      isEliminated: false,
    }))
    setGame(prev => ({ ...prev, screen: 'round-zero', players, roundZeroIndex: 0 }))
  }

  function handleNewGame() {
    setGame(initialState())
  }

  return (
    <div className="min-h-screen bg-green-50 text-gray-900">
      {game.screen === 'registration' && (
        <PlayerRegistration onStartGame={handleStartGame} />
      )}
      {game.screen === 'round-zero' && (
        <RoundZero game={game} setGame={setGame} />
      )}
      {game.screen === 'main-game' && (
        <MainGame game={game} setGame={setGame} />
      )}
      {game.screen === 'game-over' && (
        <GameOver game={game} onNewGame={handleNewGame} />
      )}
    </div>
  )
}
