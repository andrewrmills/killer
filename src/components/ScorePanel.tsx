import type { Player } from '../logic/types'

interface Props {
  players: Player[]
  currentPlayerIndex: number
}

function killerStatus(player: Player): string {
  if (player.isKiller) return 'K'
  if (player.killerProgress === 2) return 'II'
  if (player.killerProgress === 1) return 'I'
  return '—'
}

export default function ScorePanel({ players, currentPlayerIndex }: Props) {
  return (
    <div className="bg-white border border-green-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="grid grid-cols-[1rem_1fr_2rem_3rem_3rem] gap-x-3 px-3 py-2 bg-green-100 border-b border-green-200">
        <span />
        <span className="text-xs font-semibold uppercase tracking-wide text-green-800">Player</span>
        <span className="text-xs font-semibold uppercase tracking-wide text-green-800 text-center">#</span>
        <span className="text-xs font-semibold uppercase tracking-wide text-green-800 text-center">Killer</span>
        <span className="text-xs font-semibold uppercase tracking-wide text-green-800 text-center">Lives</span>
      </div>

      {/* Rows */}
      {players.map((player, index) => {
        const isCurrent = index === currentPlayerIndex && !player.isEliminated
        const status = killerStatus(player)

        const rowBg = player.isEliminated
          ? 'bg-gray-50'
          : player.isKiller
            ? 'bg-red-50'
            : isCurrent
              ? 'bg-green-50'
              : 'bg-white'

        return (
          <div
            key={player.id}
            className={[
              'grid grid-cols-[1rem_1fr_2rem_3rem_3rem] gap-x-3 px-3 py-3 border-b border-green-100 last:border-b-0 items-center',
              rowBg,
              player.isEliminated ? 'opacity-50' : '',
            ].join(' ')}
          >
            {/* Current player indicator */}
            <span className="text-green-600 text-xs font-bold">
              {isCurrent ? '▶' : ''}
            </span>

            {/* Name */}
            <span className={[
              'font-medium text-sm truncate',
              player.isEliminated ? 'line-through text-gray-400' : 'text-gray-900',
            ].join(' ')}>
              {player.name}
            </span>

            {/* Number */}
            <span className={[
              'text-sm font-bold text-center',
              player.isEliminated ? 'text-gray-400' : 'text-green-800',
            ].join(' ')}>
              {player.number ?? '?'}
            </span>

            {/* Killer status */}
            <span className={[
              'text-sm font-bold text-center',
              player.isEliminated
                ? 'text-gray-400'
                : player.isKiller
                  ? 'text-red-700'
                  : 'text-gray-500',
            ].join(' ')}>
              {status}
            </span>

            {/* Lives */}
            <span className={[
              'text-sm font-bold text-center',
              player.isEliminated
                ? 'text-gray-400'
                : player.lives <= 3
                  ? 'text-red-700'
                  : 'text-gray-900',
            ].join(' ')}>
              {player.isEliminated ? '—' : `♥ ${player.lives}`}
            </span>
          </div>
        )
      })}
    </div>
  )
}
