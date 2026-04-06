import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { GameState } from '../logic/types'

interface Props {
  game: GameState
  setGame: Dispatch<SetStateAction<GameState>>
}

const ALL_NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1)

export default function RoundZero({ game, setGame }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { players, roundZeroIndex } = game
  const currentPlayer = players[roundZeroIndex]

  // Numbers already claimed by earlier players this round
  const takenNumbers = new Set(
    players.slice(0, roundZeroIndex).map(p => p.number).filter(n => n !== null),
  )

  function handleSelect(n: number) {
    if (takenNumbers.has(n)) return
    setSelected(n)
    setError(null)
  }

  function handleConfirm() {
    if (selected === null) return

    if (takenNumbers.has(selected)) {
      setError('That number is already taken — re-throw and try again.')
      setSelected(null)
      return
    }

    const updatedPlayers = players.map((p, i) =>
      i === roundZeroIndex ? { ...p, number: selected } : p,
    )

    const nextIndex = roundZeroIndex + 1
    const allAssigned = nextIndex >= players.length

    setGame(prev => ({
      ...prev,
      players: updatedPlayers,
      roundZeroIndex: nextIndex,
      screen: allAssigned ? 'main-game' : 'round-zero',
      currentPlayerIndex: 0,
    }))

    setSelected(null)
    setError(null)
  }

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <h2 className="text-xl font-bold text-center text-green-900 mb-1">
        Round 0 — Assigning Numbers
      </h2>
      <p className="text-center text-green-700 text-sm mb-6">
        {roundZeroIndex + 1} of {players.length} players
      </p>

      <div className="bg-white border border-green-200 rounded-2xl p-5 mb-6 shadow-sm">
        <p className="text-lg font-semibold text-gray-900 text-center leading-snug">
          <span className="text-green-700 font-bold">{currentPlayer.name}</span>
          {' '}— throw with your off hand and enter your number.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-4 text-red-700 text-sm text-center font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-5 gap-2 mb-6">
        {ALL_NUMBERS.map(n => {
          const taken = takenNumbers.has(n)
          const isSelected = selected === n
          return (
            <button
              key={n}
              onClick={() => handleSelect(n)}
              disabled={taken}
              className={[
                'aspect-square rounded-xl text-lg font-bold transition-colors',
                taken
                  ? 'bg-gray-100 text-gray-400 line-through cursor-not-allowed'
                  : isSelected
                    ? 'bg-green-600 text-white ring-2 ring-green-400 ring-offset-1'
                    : 'bg-white border border-green-300 text-green-900 hover:bg-green-100 active:bg-green-200',
              ].join(' ')}
            >
              {n}
            </button>
          )
        })}
      </div>

      <button
        onClick={handleConfirm}
        disabled={selected === null}
        className="w-full py-4 rounded-xl text-xl font-bold text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-green-600 hover:bg-green-500 active:bg-green-700"
      >
        {selected !== null ? `Confirm — ${selected}` : 'Select a number'}
      </button>

      {players.slice(0, roundZeroIndex).some(p => p.number !== null) && (
        <div className="mt-6">
          <p className="text-green-700 text-xs uppercase tracking-wide font-semibold mb-2">Assigned so far</p>
          <div className="space-y-1">
            {players.slice(0, roundZeroIndex).map(p => (
              <div key={p.id} className="flex justify-between text-sm">
                <span className="text-gray-700">{p.name}</span>
                <span className="font-mono font-bold text-green-700">{p.number}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
