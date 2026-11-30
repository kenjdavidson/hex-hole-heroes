import type { Club, ClubType } from '../types/club'
import type { ShotResult } from '../types/shot'

/** Power table for Wood clubs: 2d6 → forward hex offset. */
export const WOOD_POWER_TABLE: Readonly<Record<number, number>> = {
  2: -6,
  3: -3,
  4: -3,
  5: -3,
  6: 0,
  7: 0,
  8: 0,
  9: -1,
  10: -1,
  11: -1,
  12: -2,
}

/** Power table for Iron clubs: 2d6 → forward hex offset. */
export const IRON_POWER_TABLE: Readonly<Record<number, number>> = {
  2: -3,
  3: -1,
  4: -1,
  5: -1,
  6: 0,
  7: 0,
  8: 0,
  9: 1,
  10: 1,
  11: 1,
  12: 2,
}

/** Power table for Wedge clubs: 2d6 → forward hex offset. */
export const WEDGE_POWER_TABLE: Readonly<Record<number, number>> = {
  2: -2,
  3: -1,
  4: -1,
  5: -1,
  6: 0,
  7: 0,
  8: 0,
  9: 1,
  10: 1,
  11: 1,
  12: 1,
}

/**
 * Scatter table (d12 → lateral hex offset, positive = right / negative = left).
 * Slice and hook also shorten the flight by 1 hex.
 */
export const SCATTER_TABLE: Readonly<Record<number, number>> = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
  6: 0,
  7: 1,
  8: 1,
  9: -1,
  10: -1,
  11: 2,
  12: -2,
}

export interface ScatterOutcome {
  label: string
  lateralOffset: number
  powerModifier: number
}

/** Human-readable label for a lateral scatter offset. */
export function getScatterLabel(offset: number): string {
  if (offset <= -3) return 'Heavy Hook'
  if (offset === -2) return 'Hook'
  if (offset === -1) return 'Draw'
  if (offset === 0) return 'Straight'
  if (offset === 1) return 'Fade'
  if (offset === 2) return 'Slice'
  return 'Shank'
}

/** Human-readable label for a power offset. */
export function getPowerLabel(offset: number): string {
  if (offset <= -4) return 'Dub'
  if (offset === -3) return 'Flub'
  if (offset <= -1) return 'Short'
  if (offset === 0) return 'Standard'
  if (offset <= 2) return 'Long'
  if (offset <= 4) return 'Big Drive'
  return 'Bomb'
}

/** Returns the power table to use for the given club type. */
function getPowerTable(clubType: ClubType): Readonly<Record<number, number>> {
  switch (clubType) {
    case 'Wood':
      return WOOD_POWER_TABLE
    case 'Wedge':
      return WEDGE_POWER_TABLE
    case 'Putter':
      return WOOD_POWER_TABLE
    case 'Iron':
    default:
      return IRON_POWER_TABLE
  }
}

/** Returns the d12 scatter outcome for the provided roll. */
export function getScatterOutcome(roll: number): ScatterOutcome {
  if (roll >= 1 && roll <= 6) {
    return { label: 'Straight', lateralOffset: 0, powerModifier: 0 }
  }
  if (roll >= 7 && roll <= 8) {
    return { label: 'Fade', lateralOffset: 1, powerModifier: 0 }
  }
  if (roll >= 9 && roll <= 10) {
    return { label: 'Draw', lateralOffset: -1, powerModifier: 0 }
  }
  if (roll === 11) {
    return { label: 'Slice', lateralOffset: 2, powerModifier: -1 }
  }
  if (roll === 12) {
    return { label: 'Hook', lateralOffset: -2, powerModifier: -1 }
  }

  return { label: 'Straight', lateralOffset: 0, powerModifier: 0 }
}

/** Returns the final [q, r] offset vector for a shot. */
export function getShotVector(
  club: Club,
  powerRoll: number,
  scatterRoll?: number,
): [number, number] {
  const powerOffset = club.type === 'Putter' ? 0 : getPowerTable(club.type)[powerRoll] ?? 0
  const hasScatter = club.type !== 'Putter' && club.scatter > 0 && scatterRoll !== undefined
  const outcome = hasScatter ? getScatterOutcome(scatterRoll) : { lateralOffset: 0, powerModifier: 0 }
  return [powerOffset + outcome.powerModifier, outcome.lateralOffset]
}

/** Roll two six-sided dice and return their sum (range: 2–12). */
export function roll2d6(): number {
  return (
    Math.floor(Math.random() * 6) + 1 + Math.floor(Math.random() * 6) + 1
  )
}

/** Roll a single twelve-sided die and return the result (range: 1–12). */
export function rollD12(): number {
  return Math.floor(Math.random() * 12) + 1
}

/** Evaluates a putt using the d12 "distance to hole" rule. */
export function evaluatePutt(distance: number, roll: number): {
  success: boolean
  distanceMoved: number
  label: string
} {
  if (roll === 12) {
    return { success: true, distanceMoved: 0, label: 'Long Bomb' }
  }
  if (roll === 1) {
    return { success: false, distanceMoved: 3, label: 'Three-Putt' }
  }
  if (roll > distance) {
    return { success: true, distanceMoved: 0, label: 'Success' }
  }

  return { success: false, distanceMoved: roll, label: 'Miss' }
}

/**
 * Compute the full shot result for the given club and dice rolls.
 *
 * @param club        - The club used for the shot
 * @param powerRoll   - Sum of 2d6 (2–12), e.g. from roll2d6()
 * @param scatterRoll - Result of d12 (1–12), e.g. from rollD12().
 *                      Ignored (offset = 0) when club.scatter === 0.
 */
export function getShotResult(
  club: Club,
  powerRoll: number,
  scatterRoll: number,
): ShotResult {
  const hasScatter = club.type !== 'Putter' && club.scatter > 0
  const powerOffset = club.type === 'Putter' ? 0 : getPowerTable(club.type)[powerRoll] ?? 0
  const outcome = hasScatter ? getScatterOutcome(scatterRoll) : { lateralOffset: 0, powerModifier: 0 }

  return {
    clubId: club.id,
    powerRoll,
    scatterRoll: hasScatter ? scatterRoll : null,
    powerOffset: powerOffset + outcome.powerModifier,
    scatterOffset: outcome.lateralOffset,
  }
}
