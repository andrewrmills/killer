import { useState } from 'react'
import type { DartEntry, Multiplier } from '../logic/types'

interface Props {
  playerName: string
  onConfirmTurn: (darts: [DartEntry, DartEntry, DartEntry]) => void
}

type DartValue = 'unset' | 'miss' | number

interface DartState {
  value: DartValue
  multiplier: Multiplier
}

const INITIAL_DART: DartState = { value: 'unset', multiplier: 1 }

function toEntry(d: DartState): DartEntry {
  if (d.value === 'miss' || d.value === 'unset') return { miss: true }
  return { number: d.value, multiplier: d.multiplier }
}

function dartSummaryLabel(d: DartState): string {
  if (d.value === 'unset') return 'Miss (not entered)'
  if (d.value === 'miss') return 'Miss'
  const prefix = d.multiplier === 1 ? 'S' : d.multiplier === 2 ? 'D' : 'T'
  return `${prefix}${d.value}`
}

const MULTIPLIERS: { label: string; value: Multiplier }[] = [
  { label: 'S', value: 1 },
  { label: 'D', value: 2 },
  { label: 'T', value: 3 },
]

const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1)

export default function TurnInput({ playerName, onConfirmTurn }: Props) {
  const [darts, setDarts] = useState<[DartState, DartState, DartState]>([
    { ...INITIAL_DART },
    { ...INITIAL_DART },
    { ...INITIAL_DART },
  ])
  const [showConfirm, setShowConfirm] = useState(false)

  function updateDart(index: number, patch: Partial<DartState>) {
    setDarts(prev => {
      const next = prev.map((d, i) => i === index ? { ...d, ...patch } : d)
      return next as [DartState, DartState, DartState]
    })
  }

  function handleValueChange(index: number, raw: string) {
    if (raw === '') {
      updateDart(index, { value: 'unset' })
    } else if (raw === 'miss') {
      updateDart(index, { value: 'miss' })
    } else {
      updateDart(index, { value: parseInt(raw, 10) })
    }
  }

  function handleMultiplier(index: number, m: Multiplier) {
    updateDart(index, { multiplier: m })
  }

  function handleAccept() {
    onConfirmTurn([toEntry(darts[0]), toEntry(darts[1]), toEntry(darts[2])])
    setDarts([{ ...INITIAL_DART }, { ...INITIAL_DART }, { ...INITIAL_DART }])
    setShowConfirm(false)
  }

  return (
    <div className="bg-white border border-green-200 rounded-2xl p-4 shadow-sm">
      <h3 className="text-lg font-bold text-green-900 mb-4 text-center">
        <span className="text-green-700">{playerName}</span>'s turn
      </h3>

      {showConfirm ? (
        /* ── Confirmation view ── */
        <div className="space-y-4">
          <p className="text-sm font-semibold text-green-800 text-center">
            Confirm this turn?
          </p>
          <div className="space-y-2">
            {darts.map((dart, i) => {
              const label = dartSummaryLabel(dart)
              const isMiss = dart.value === 'unset' || dart.value === 'miss'
              return (
                <div
                  key={i}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-green-200 bg-green-50"
                >
                  <span className="text-xs font-semibold text-green-700 w-10 flex-shrink-0">
                    Dart {i + 1}
                  </span>
                  <span className={[
                    'text-base font-bold',
                    isMiss ? 'text-gray-400' : 'text-green-900',
                  ].join(' ')}>
                    {label}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowConfirm(false)}
              className="flex-1 py-3 rounded-xl border border-green-400 text-green-800 font-semibold hover:bg-green-50 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={handleAccept}
              className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-500 active:bg-green-700 text-white text-lg font-bold transition-colors"
            >
              Accept
            </button>
          </div>
        </div>
      ) : (
        /* ── Dart entry view ── */
        <>
          <div className="space-y-3 mb-4">
            {darts.map((dart, i) => {
              const isMiss = dart.value === 'miss'

              return (
                <div
                  key={i}
                  className={[
                    'flex items-center gap-2 p-2 rounded-xl border transition-colors',
                    dart.value !== 'unset'
                      ? 'border-green-400 bg-green-50'
                      : 'border-green-200 bg-white',
                  ].join(' ')}
                >
                  {/* Dart label */}
                  <span className="text-xs font-semibold text-green-700 w-10 flex-shrink-0">
                    Dart {i + 1}
                  </span>

                  {/* Number / Miss selector */}
                  <select
                    value={dart.value === 'unset' ? '' : dart.value === 'miss' ? 'miss' : String(dart.value)}
                    onChange={e => handleValueChange(i, e.target.value)}
                    className="flex-1 bg-white border border-green-300 rounded-lg px-2 py-2 text-gray-900 text-base focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 min-w-0"
                  >
                    <option value="" disabled>— Pick</option>
                    <option value="miss">Miss</option>
                    {NUMBERS.map(n => (
                      <option key={n} value={String(n)}>{n}</option>
                    ))}
                  </select>

                  {/* Multiplier buttons — hidden when Miss or unset */}
                  {!isMiss && dart.value !== 'unset' && (
                    <div className="flex gap-1 flex-shrink-0">
                      {MULTIPLIERS.map(({ label, value }) => (
                        <button
                          key={value}
                          onClick={() => handleMultiplier(i, value)}
                          className={[
                            'w-9 h-9 rounded-lg text-sm font-bold transition-colors',
                            dart.multiplier === value
                              ? 'bg-green-600 text-white'
                              : 'bg-white border border-green-300 text-green-800 hover:bg-green-100',
                          ].join(' ')}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Miss badge */}
                  {isMiss && (
                    <span className="text-sm font-semibold text-green-600 flex-shrink-0 w-[4.5rem] text-right">
                      Miss ✓
                    </span>
                  )}

                  {/* Unset spacer */}
                  {dart.value === 'unset' && (
                    <span className="flex-shrink-0 w-[4.5rem]" />
                  )}
                </div>
              )
            })}
          </div>

          <button
            onClick={() => setShowConfirm(true)}
            className="w-full py-4 rounded-xl text-xl font-bold text-white transition-colors bg-green-600 hover:bg-green-500 active:bg-green-700"
          >
            Confirm Turn
          </button>
        </>
      )}
    </div>
  )
}
