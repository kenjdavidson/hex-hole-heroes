import { create } from 'zustand'
import type { Hole } from '../types/hole'
import type { Lie } from '../services/CollisionService'
import type { Coord } from '../services/ShotMovement'

export interface HexStoreState {
  ballQ: number
  ballR: number
  hole: Hole | null
  lie: Lie
  strokes: number
  path: Coord[]
  moving: boolean
  holed: boolean
  message: string
  setBallPosition: (q: number, r: number) => void
  startHole: (hole: Hole) => void
  landShot: (position: Coord, landing: Lie, path: Coord[], holed?: boolean, dropLie?: Lie) => void
  finishAnimation: () => void
  clearMessage: () => void
}

export const useHexStore = create<HexStoreState>((set) => ({
  ballQ: 0,
  ballR: 0,
  hole: null,
  lie: 'tee',
  strokes: 0,
  path: [],
  moving: false,
  holed: false,
  message: '',
  setBallPosition: (q, r) => set({ ballQ: q, ballR: r }),
  startHole: (hole) => {
    const tee = hole.tiles.find((tile) => tile.type === 'tee')
    set({
      hole, ballQ: tee?.origin.q ?? 0, ballR: tee?.origin.r ?? 0,
      lie: 'tee', strokes: 0, path: [], moving: false, holed: false, message: '',
    })
  },
  landShot: (position, landing, path, holed = false, dropLie = 'rough') => set((state) => ({
    ballQ: position.q,
    ballR: position.r,
    lie: landing === 'water' ? dropLie : landing,
    strokes: state.strokes + 1 + (landing === 'water' ? 1 : 0),
    path,
    moving: path.length > 0,
    holed,
    message: holed ? 'Putt sunk!' : landing === 'bunker'
      ? 'Landed in the Bunker! -2 Power on next shot.'
      : landing === 'water' ? 'Landed in the Water! One penalty stroke; ball returned to previous lie.'
      : `Landed on ${landing}.`,
  })),
  finishAnimation: () => set({ moving: false, path: [] }),
  clearMessage: () => set({ message: '' }),
}))
