import type { GameState, Player } from '../logic/types'

interface Props {
  game: GameState
  onNewGame: () => void
}

function winnerNames(winner: Player | Player[] | null): string {
  if (winner === null) return 'Draw — everyone eliminated!'
  if (Array.isArray(winner)) return winner.map(p => p.name).join(' & ')
  return winner.name
}

function isDrawResult(winner: Player | Player[] | null): boolean {
  return winner === null
}

export default function GameOver({ game, onNewGame }: Props) {
  const { winner, players, turnSummary } = game
  const draw = isDrawResult(winner)
  const names = winnerNames(winner)

  return (
    <div className="max-w-md mx-auto px-4 py-10">

      {/* Winner headline */}
      <div className={[
        'rounded-2xl p-6 text-center mb-6',
        draw ? 'bg-gray-100 border border-gray-300' : 'bg-green-100 border border-green-300',
      ].join(' ')}>
        <p className="text-sm font-semibold uppercase tracking-wide text-green-700 mb-1">
          {draw ? 'Game over' : Array.isArray(winner) ? 'Joint winners' : 'Winner'}
        </p>
        <h1 className={[
          'text-3xl font-bold',
          draw ? 'text-gray-700' : 'text-green-900',
        ].join(' ')}>
          {names}
        </h1>
      </div>

      {/* Final turn events */}
      {turnSummary.length > 0 && (
        <div className="bg-white border border-green-200 rounded-xl px-4 py-3 mb-6">
          <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-1">
            Final turn
          </p>
          <ul className="space-y-0.5">
            {turnSummary.map((line, i) => (
              <li key={i} className="text-sm text-gray-800">{line}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Final standings */}
      <div className="bg-white border border-green-200 rounded-2xl overflow-hidden mb-8">
        <div className="px-4 py-2 bg-green-100 border-b border-green-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-800">
            Final standings
          </p>
        </div>
        {players.map(player => (
          <div
            key={player.id}
            className="flex items-center justify-between px-4 py-3 border-b border-green-100 last:border-b-0"
          >
            <div className="flex items-center gap-2">
              <span className={[
                'font-medium',
                player.isEliminated ? 'text-gray-400 line-through' : 'text-gray-900',
              ].join(' ')}>
                {player.name}
              </span>
              {!Array.isArray(winner) && winner?.id === player.id && (
                <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                  Winner
                </span>
              )}
              {Array.isArray(winner) && winner.some(w => w.id === player.id) && (
                <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                  Winner
                </span>
              )}
            </div>
            <span className={[
              'font-bold tabular-nums',
              player.isEliminated ? 'text-gray-400' : 'text-gray-900',
            ].join(' ')}>
              {player.isEliminated ? '—' : `♥ ${player.lives}`}
            </span>
          </div>
        ))}
      </div>

      <button
        onClick={onNewGame}
        className="w-full py-4 rounded-xl text-xl font-bold text-white bg-green-600 hover:bg-green-500 active:bg-green-700 transition-colors"
      >
        New Game
      </button>
    </div>
  )
}
