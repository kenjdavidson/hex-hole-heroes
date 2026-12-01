import { describe, expect, it } from 'vitest'
import { hexDistance, shotPath } from './ShotMovement'

describe('shotPath', () => {
  it('moves through adjacent hexes toward and beyond the target', () => {
    const start = { q: 10, r: 20 }
    const path = shotPath(start, { q: 10, r: 16 }, 6)
    expect(path[path.length - 1]).toEqual({ q: 10, r: 14 })
    expect(path.every((hex, i) => hexDistance(i ? path[i - 1] : start, hex) === 1)).toBe(true)
  })

  it('applies left and right scatter and handles zero distance', () => {
    const start = { q: 10, r: 20 }
    const target = { q: 10, r: 10 }
    const right = shotPath(start, target, 5, 1)
    const left = shotPath(start, target, 5, -1)
    expect(right[right.length - 1]).not.toEqual(left[left.length - 1])
    expect(shotPath(start, start, 5)).toEqual([])
  })
})
