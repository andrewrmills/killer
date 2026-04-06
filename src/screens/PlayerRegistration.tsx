import { useState } from 'react'
import { MIN_PLAYERS, MAX_PLAYERS } from '../logic/constants'

interface NameEntry {
  id: string
  value: string
}

interface Props {
  onStartGame: (names: string[]) => void
}

export default function PlayerRegistration({ onStartGame }: Props) {
  const [entries, setEntries] = useState<NameEntry[]>([
    { id: crypto.randomUUID(), value: '' },
    { id: crypto.randomUUID(), value: '' },
  ])

  function addPlayer() {
    if (entries.length < MAX_PLAYERS) {
      setEntries(prev => [...prev, { id: crypto.randomUUID(), value: '' }])
    }
  }

  function removePlayer(id: string) {
    if (entries.length > MIN_PLAYERS) {
      setEntries(prev => prev.filter(e => e.id !== id))
    }
  }

  function updateName(id: string, value: string) {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, value } : e))
  }

  const canStart = entries.every(e => e.value.trim().length > 0)

  function handleStart() {
    if (canStart) onStartGame(entries.map(e => e.value))
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-center text-green-900 mb-1">Killer Darts</h1>
      <p className="text-green-700 text-center mb-8">Enter players to start</p>

      <div className="space-y-3 mb-6">
        {entries.map((entry, i) => (
          <div key={entry.id} className="flex gap-2 items-center">
            <span className="text-green-600 w-6 text-right flex-shrink-0 font-medium">{i + 1}</span>
            <input
              type="text"
              value={entry.value}
              onChange={e => updateName(entry.id, e.target.value)}
              placeholder={`Player ${i + 1}`}
              maxLength={20}
              className="flex-1 bg-white border border-green-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 text-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
            />
            {entries.length > MIN_PLAYERS && (
              <button
                onClick={() => removePlayer(entry.id)}
                aria-label={`Remove player ${i + 1}`}
                className="w-10 h-12 flex items-center justify-center rounded-lg bg-white border border-green-300 text-green-600 hover:text-red-600 hover:border-red-300 transition-colors flex-shrink-0"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      {entries.length < MAX_PLAYERS && (
        <button
          onClick={addPlayer}
          className="w-full py-3 rounded-lg border border-dashed border-green-400 text-green-700 hover:border-green-600 hover:bg-green-100 transition-colors mb-6 text-lg font-medium"
        >
          + Add Player
        </button>
      )}

      <button
        onClick={handleStart}
        disabled={!canStart}
        className="w-full py-4 rounded-xl text-xl font-bold text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-green-600 hover:bg-green-500 active:bg-green-700"
      >
        Start Game
      </button>

      <p className="text-center text-green-600 text-sm mt-4">{entries.length} / {MAX_PLAYERS} players</p>
    </div>
  )
}
