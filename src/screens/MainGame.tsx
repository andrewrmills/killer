import type { Dispatch, SetStateAction } from 'react'
import type { DartEntry, GameState } from '../logic/types'
import { processTurn, checkGameOver, getNextPlayerIndex } from '../logic/gameRules'
import ScorePanel from '../components/ScorePanel'
import Dartboard from '../components/Dartboard'
import TurnInput from '../components/TurnInput'

interface Props {
  game: GameState
  setGame: Dispatch<SetStateAction<GameState>>
}

export default function MainGame({ game, setGame }: Props) {
  const currentPlayer = game.players[game.currentPlayerIndex]

  function handleConfirmTurn(darts: [DartEntry, DartEntry, DartEntry]) {
    const { updatedPlayers, summary } = processTurn(
      game.players,
      game.currentPlayerIndex,
      darts,
    )

    const { isOver, winner } = checkGameOver(updatedPlayers)

    if (isOver) {
      setGame(prev => ({
        ...prev,
        players: updatedPlayers,
        screen: 'game-over',
        winner,
        turnSummary: summary,
      }))
      return
    }

    const nextIndex = getNextPlayerIndex(updatedPlayers, game.currentPlayerIndex)
    setGame(prev => ({
      ...prev,
      players: updatedPlayers,
      currentPlayerIndex: nextIndex,
      turnSummary: summary,
    }))
  }

  function handleEndGame() {
    const alive = game.players.filter(p => !p.isEliminated)
    if (alive.length === 0) {
      setGame(prev => ({ ...prev, screen: 'game-over', winner: null }))
      return
    }
    const maxLives = Math.max(...alive.map(p => p.lives))
    const leaders = alive.filter(p => p.lives === maxLives)
    const winner = leaders.length === 1 ? leaders[0] : leaders
    setGame(prev => ({ ...prev, screen: 'game-over', winner }))
  }

  return (
    <div className="max-w-md mx-auto px-4 py-4 space-y-4">

      {/* Score panel — always visible at top */}
      <ScorePanel
        players={game.players}
        currentPlayerIndex={game.currentPlayerIndex}
      />

      {/* Dartboard */}
      <Dartboard
        players={game.players}
        currentPlayerIndex={game.currentPlayerIndex}
      />

      {/* Turn summary — shown until next confirm */}
      {game.turnSummary.length > 0 && (
        <div className="bg-green-50 border border-green-300 rounded-xl px-4 py-3">
          <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-1">
            Last turn
          </p>
          <ul className="space-y-0.5">
            {game.turnSummary.map((line, i) => (
              <li key={i} className="text-sm text-gray-800">{line}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Turn input */}
      <TurnInput
        playerName={currentPlayer.name}
        onConfirmTurn={handleConfirmTurn}
      />

      {/* End game */}
      <EndGameButton onEndGame={handleEndGame} />
    </div>
  )
}

// ─── End Game ────────────────────────────────────────────────────────────────

function EndGameButton({ onEndGame }: { onEndGame: () => void }) {
  function handleClick() {
    const confirmed = window.confirm(
      'End the game now? The player with the most lives will be declared the winner.',
    )
    if (confirmed) onEndGame()
  }

  return (
    <button
      onClick={handleClick}
      className="w-full py-3 rounded-xl border border-red-300 text-red-600 font-semibold hover:bg-red-50 transition-colors"
    >
      End Game
    </button>
  )
}
