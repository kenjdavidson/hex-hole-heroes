import { buildElbowOffsets, buildRectOffsets } from '../utils/hexGrid'
import { fringeOffsets, fairwayOffsets, greenOffsets } from '../components/tiles/terrainShapes'
import { BUNKER, FAIRWAY_FLOWER, FAIRWAY_LINE, WATER } from '../components/tiles/terrainOffsets'
import type { HexOffset } from '../components/tiles/pieceTypes'
import type { HoleTile, HoleTileType } from '../types/hole'

export type Lie = 'rough' | 'tee' | 'fairway' | 'bunker' | 'water' | 'green'
type Coord = { q: number; r: number }

const green = greenOffsets('round')
const footprints: Record<HoleTileType, HexOffset[]> = {
  tee: buildRectOffsets(3, 6),
  'fairway-line': FAIRWAY_LINE,
  'fairway-flower': FAIRWAY_FLOWER,
  'fairway-drive': buildRectOffsets(16, 5),
  'fairway-short': fairwayOffsets('short'),
  'fairway-elbow-60': buildElbowOffsets(5, 5),
  fairway: fairwayOffsets('straight'),
  green,
  bunker: BUNKER,
  water: WATER,
  evergreen: FAIRWAY_FLOWER,
  deciduous: FAIRWAY_FLOWER,
}

function contains(position: Coord, tile: HoleTile, offsets: HexOffset[]): boolean {
  const turns = ((Math.round(tile.rotation / 60) % 6) + 6) % 6
  return offsets.some(({ dq, dr }) => {
    for (let i = 0; i < turns; i++) [dq, dr] = [-dr, dq + dr]
    return tile.origin.q + dq === position.q && tile.origin.r + dr === position.r
  })
}

export function checkCollision(position: Coord, tiles: HoleTile[]): Lie {
  // Later stamps are drawn on top of earlier stamps.
  for (let i = tiles.length - 1; i >= 0; i--) {
    const tile = tiles[i]
    if (contains(position, tile, footprints[tile.type])) {
      if (tile.type.startsWith('fairway')) return 'fairway'
      if (tile.type === 'evergreen' || tile.type === 'deciduous') return 'rough'
      return tile.type as Lie
    }
    if (tile.type === 'green' && contains(position, tile, fringeOffsets(green))) return 'fairway'
  }
  return 'rough'
}
