import { describe, expect, it } from 'vitest'
import { checkCollision } from './CollisionService'
import type { HoleTile } from '../types/hole'

describe('checkCollision', () => {
  it('uses the entire rotated footprint, not just the origin', () => {
    const tile: HoleTile = { type: 'bunker', origin: { q: 4, r: 5 }, rotation: 60 }
    expect(checkCollision({ q: 4, r: 6 }, [tile])).toBe('bunker')
    expect(checkCollision({ q: 5, r: 5 }, [tile])).toBe('rough')
  })

  it('uses the topmost stamp and distinguishes green fringe', () => {
    const tiles: HoleTile[] = [
      { type: 'fairway-line', origin: { q: 5, r: 5 }, rotation: 0 },
      { type: 'water', origin: { q: 5, r: 5 }, rotation: 0 },
      { type: 'green', origin: { q: 15, r: 15 }, rotation: 0 },
    ]
    expect(checkCollision({ q: 5, r: 5 }, tiles)).toBe('water')
    expect(checkCollision({ q: 16, r: 15 }, tiles)).toBe('green')
    expect(checkCollision({ q: 18, r: 15 }, tiles)).toBe('fairway')
    expect(checkCollision({ q: 30, r: 30 }, tiles)).toBe('rough')
  })
})
