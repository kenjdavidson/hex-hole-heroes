import { getHexCenter } from '../utils/hexGrid'

export type Coord = { q: number; r: number }

export function hexDistance(a: Coord, b: Coord): number {
  const q = b.q - a.q
  const r = b.r - a.r
  return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))
}

function rounded(q: number, r: number): Coord {
  const s = -q - r
  let rq = Math.round(q)
  let rr = Math.round(r)
  const rs = Math.round(s)
  if (Math.abs(rq - q) > Math.abs(rr - r) && Math.abs(rq - q) > Math.abs(rs - s)) rq = -rr - rs
  else if (Math.abs(rr - r) > Math.abs(rs - s)) rr = -rq - rs
  return { q: rq, r: rr }
}

const directions = [
  { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
  { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 },
]

/** Aim at the pin, then apply lateral scatter relative to that aim line. */
export function shotPath(start: Coord, target: Coord, distance: number, scatter = 0): Coord[] {
  const length = hexDistance(start, target)
  if (!length) return []
  const forward = Math.max(0, distance)
  const from = getHexCenter(start.q, start.r)
  const to = getHexCenter(target.q, target.r)
  const dx = to.x - from.x
  const dy = to.y - from.y
  const right = directions.reduce((best, direction) => {
    const point = getHexCenter(direction.q, direction.r)
    const origin = getHexCenter(0, 0)
    const score = -(point.x - origin.x) * dy + (point.y - origin.y) * dx
    return score > best.score ? { direction, score } : best
  }, { direction: directions[0], score: -Infinity }).direction
  const end = rounded(
    start.q + (target.q - start.q) * forward / length + right.q * scatter,
    start.r + (target.r - start.r) * forward / length + right.r * scatter,
  )
  const steps = hexDistance(start, end)
  return Array.from({ length: steps }, (_, index) => rounded(
    start.q + (end.q - start.q) * (index + 1) / steps,
    start.r + (end.r - start.r) * (index + 1) / steps,
  ))
}
