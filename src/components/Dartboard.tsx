import { DARTBOARD_ORDER } from '../logic/constants'
import type { Player } from '../logic/types'

interface Props {
  players: Player[]
  currentPlayerIndex: number
}

// ─── Geometry ────────────────────────────────────────────────────────────────

const CX = 200
const CY = 200
const R_OUTER   = 170   // double ring outer edge
const R_D_INNER = 162   // double ring inner edge   (170 × 0.953)
const R_T_OUTER = 107   // treble ring outer edge   (170 × 0.629)
const R_T_INNER =  99   // treble ring inner edge   (170 × 0.582)
const R_BULL    =  16   // single bull outer edge   (170 × 0.094)
const R_BULL2   =   6   // double bull outer edge   (170 × 0.037)
const R_LABEL   = 186   // number label radius

/** Convert clockwise-from-top angle to SVG cartesian coordinates */
function polar(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180
  return [
    CX + radius * Math.sin(rad),
    CY - radius * Math.cos(rad),
  ]
}

/** Build an SVG path for a ring segment (donut slice) */
function ringPath(
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const [ix1, iy1] = polar(startAngle, innerR)
  const [ox1, oy1] = polar(startAngle, outerR)
  const [ox2, oy2] = polar(endAngle,   outerR)
  const [ix2, iy2] = polar(endAngle,   innerR)
  return [
    `M ${ix1} ${iy1}`,
    `L ${ox1} ${oy1}`,
    `A ${outerR} ${outerR} 0 0 1 ${ox2} ${oy2}`,
    `L ${ix2} ${iy2}`,
    `A ${innerR} ${innerR} 0 0 0 ${ix1} ${iy1}`,
    'Z',
  ].join(' ')
}

// ─── Colours ─────────────────────────────────────────────────────────────────

// Standard dartboard alternating colours (index 0 = even segments like 20, 18 …)
const SINGLE_FILL  = ['#1c1c1c', '#f2e8c9']  // black / cream
const SCORING_FILL = ['#c0392b', '#27ae60']  // red   / green

// Highlight overrides
const H_CURRENT    = '#16a34a'  // bright green  — active player's number
const H_OTHER      = '#d97706'  // amber         — other players' numbers
const H_ELIMINATED = '#4b5563'  // slate-gray    — eliminated players' numbers

type Highlight = 'current' | 'other' | 'eliminated' | null

function singleFill(segIdx: number, h: Highlight): string {
  if (h === 'current')    return H_CURRENT
  if (h === 'other')      return H_OTHER
  if (h === 'eliminated') return H_ELIMINATED
  return SINGLE_FILL[segIdx % 2]
}

function scoringFill(segIdx: number, h: Highlight): string {
  if (h === 'current')    return H_CURRENT
  if (h === 'other')      return H_OTHER
  if (h === 'eliminated') return H_ELIMINATED
  return SCORING_FILL[segIdx % 2]
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function Dartboard({ players, currentPlayerIndex }: Props) {
  const currentNumber = players[currentPlayerIndex]?.number ?? null

  const otherActiveNumbers = new Set(
    players
      .filter((p, i) => i !== currentPlayerIndex && !p.isEliminated && p.number !== null)
      .map(p => p.number as number),
  )

  const eliminatedNumbers = new Set(
    players
      .filter(p => p.isEliminated && p.number !== null)
      .map(p => p.number as number),
  )

  function highlight(num: number): Highlight {
    if (num === currentNumber)         return 'current'
    if (otherActiveNumbers.has(num))   return 'other'
    if (eliminatedNumbers.has(num))    return 'eliminated'
    return null
  }

  return (
    <svg
      viewBox="0 0 400 400"
      className="w-full h-auto"
      aria-label="Dartboard"
      role="img"
    >
      {/* Outer surround */}
      <circle cx={CX} cy={CY} r={196} fill="#1a1a1a" />
      <circle cx={CX} cy={CY} r={R_OUTER + 1} fill="#111" />

      {/* ── Segments ── */}
      {DARTBOARD_ORDER.map((num, i) => {
        const mid   = i * 18          // centre angle of this segment
        const start = mid - 9
        const end   = mid + 9
        const h     = highlight(num)
        const sf    = singleFill(i, h)
        const sc    = scoringFill(i, h)

        return (
          <g key={num}>
            {/* Outer single (between treble outer and double inner) */}
            <path
              d={ringPath(R_T_OUTER, R_D_INNER, start, end)}
              fill={sf}
              stroke="#333"
              strokeWidth="0.6"
            />
            {/* Double ring */}
            <path
              d={ringPath(R_D_INNER, R_OUTER, start, end)}
              fill={sc}
              stroke="#333"
              strokeWidth="0.6"
            />
            {/* Treble ring */}
            <path
              d={ringPath(R_T_INNER, R_T_OUTER, start, end)}
              fill={sc}
              stroke="#333"
              strokeWidth="0.6"
            />
            {/* Inner single (between bull and treble inner) */}
            <path
              d={ringPath(R_BULL, R_T_INNER, start, end)}
              fill={sf}
              stroke="#333"
              strokeWidth="0.6"
            />
          </g>
        )
      })}

      {/* ── Bull ── */}
      <circle cx={CX} cy={CY} r={R_BULL}  fill="#27ae60" stroke="#333" strokeWidth="0.6" />
      <circle cx={CX} cy={CY} r={R_BULL2} fill="#c0392b" stroke="#333" strokeWidth="0.6" />

      {/* ── Number labels ── */}
      {DARTBOARD_ORDER.map((num, i) => {
        const [lx, ly] = polar(i * 18, R_LABEL)
        return (
          <text
            key={num}
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="13"
            fontWeight="bold"
            fill="white"
            fontFamily="system-ui, sans-serif"
          >
            {num}
          </text>
        )
      })}
    </svg>
  )
}
