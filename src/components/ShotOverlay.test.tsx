import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { apiSlice } from '../store/apiSlice'
import playerReducer from '../store/playerSlice'
import deckReducer from '../store/deckSlice'
import shotReducer, { selectClub } from '../store/shotSlice'
import ShotOverlay from './ShotOverlay'
import { useHexStore } from '../store/hexStore'
import type { Hole, HoleTileType } from '../types/hole'
import * as DiceService from '../services/DiceService'

function setupHole(terrain: HoleTileType, terrainR = 15) {
  const hole: Hole = { id: 'test', par: 4, default_wind: 0, tiles: [
    { type: 'tee', origin: { q: 10, r: 20 }, rotation: 0 },
    { type: terrain, origin: { q: 10, r: terrainR }, rotation: 0 },
    { type: 'green', origin: { q: 10, r: 10 }, rotation: 0 },
  ] }
  useHexStore.getState().startHole(hole)
}

function makeStore() {
  return configureStore({
    reducer: {
      [apiSlice.reducerPath]: apiSlice.reducer,
      player: playerReducer,
      deck: deckReducer,
      shot: shotReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(apiSlice.middleware),
  })
}

function renderWithStore(store = makeStore()) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <ShotOverlay />
      </Provider>,
    ),
  }
}

describe('ShotOverlay', () => {
  afterEach(() => {
    cleanup()
    useHexStore.setState({ hole: null, lie: 'tee', strokes: 0, moving: false, path: [], holed: false, message: '' })
    vi.restoreAllMocks()
  })
  it('renders the shot overlay region even when no club is selected', () => {
    renderWithStore()
    expect(screen.getByRole('region', { name: 'shot overlay' })).toBeInTheDocument()
  })

  it('renders a placeholder when no club is selected', () => {
    renderWithStore()
    expect(screen.getByLabelText('club placeholder')).toBeInTheDocument()
    expect(screen.getByText(/Select a club from your bag/)).toBeInTheDocument()
  })

  it('does not show Roll Dice or Change buttons when no club is selected', () => {
    renderWithStore()
    expect(screen.queryByRole('button', { name: 'roll dice' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'change club' })).not.toBeInTheDocument()
  })

  describe('with a club selected', () => {
    it('renders the overlay when a club is selected', () => {
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      expect(screen.getByRole('region', { name: 'shot overlay' })).toBeInTheDocument()
    })

    it('shows the selected club name', () => {
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      expect(screen.getByText('Driver')).toBeInTheDocument()
    })

    it('shows club type and distance info', () => {
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      expect(screen.getByText(/Wood/)).toBeInTheDocument()
      expect(screen.getByText('12–15')).toBeInTheDocument()
      expect(screen.getAllByText('hex').length).toBeGreaterThan(0)
    })

    it('shows scatter info for clubs with scatter > 0', () => {
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      expect(screen.getByText(/scatter:/)).toBeInTheDocument()
      expect(screen.getByText('2')).toBeInTheDocument()
    })

    it('does not show scatter info for clubs with scatter === 0', () => {
      const store = makeStore()
      store.dispatch(selectClub('7i'))
      renderWithStore(store)
      expect(screen.queryByText(/scatter/)).not.toBeInTheDocument()
    })

    it('shows a "Roll Dice" button before rolling', () => {
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      expect(screen.getByRole('button', { name: 'roll dice' })).toBeInTheDocument()
    })

    it('shows a "Change" button to deselect club', () => {
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      expect(screen.getByRole('button', { name: 'change club' })).toBeInTheDocument()
    })

    it('dispatches selectClub(null) when "Change" is clicked', async () => {
      const user = userEvent.setup()
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      await user.click(screen.getByRole('button', { name: 'change club' }))
      expect(store.getState().shot.selectedClubId).toBeNull()
    })
  })

  describe('after rolling dice', () => {
    beforeEach(() => {
      // Fix Math.random so dice rolls are deterministic
      // Math.random() = 0.5 → d6 = floor(0.5*6)+1 = 4 each → 2d6 = 8
      // Math.random() = 0.5 → d12 = floor(0.5*12)+1 = 7
      vi.spyOn(Math, 'random').mockReturnValue(0.5)
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('shows the power roll after clicking "Roll Dice"', async () => {
      const user = userEvent.setup()
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      // Power roll label
      expect(screen.getByText('Power (2d6)')).toBeInTheDocument()
      // Dice value (2d6 with random 0.5: 4+4=8)
      expect(screen.getByText('8')).toBeInTheDocument()
    })

    it('shows the scatter roll for clubs with scatter > 0', async () => {
      const user = userEvent.setup()
      const store = makeStore()
      store.dispatch(selectClub('dr')) // Driver has scatter 2
      renderWithStore(store)
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      expect(screen.getByText('Scatter (d12)')).toBeInTheDocument()
    })

    it('does not show the scatter roll for no-scatter clubs', async () => {
      const user = userEvent.setup()
      const store = makeStore()
      store.dispatch(selectClub('7i')) // 7-Iron has scatter 0
      renderWithStore(store)
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      expect(screen.queryByText('Scatter (d12)')).not.toBeInTheDocument()
    })

    it('shows a power result chip', async () => {
      const user = userEvent.setup()
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      expect(screen.getByLabelText('power result')).toBeInTheDocument()
    })

    it('shows a scatter result chip for scatter clubs', async () => {
      const user = userEvent.setup()
      const store = makeStore()
      store.dispatch(selectClub('dr'))
      renderWithStore(store)
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      expect(screen.getByLabelText('scatter result')).toBeInTheDocument()
    })

    it('moves a shot into a bunker and applies its penalty to the next power roll', async () => {
      setupHole('bunker')
      vi.spyOn(Math, 'random').mockReturnValue(0.5)
      const user = userEvent.setup()
      const store = makeStore()
      store.dispatch(selectClub('7i'))
      renderWithStore(store)
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      expect(useHexStore.getState()).toMatchObject({ ballQ: 10, ballR: 15, lie: 'bunker', strokes: 1 })
      expect(screen.getByText('Landed in the Bunker! -2 Power on next shot.')).toBeInTheDocument()
      expect(useHexStore.getState().path).toHaveLength(6)
      act(() => useHexStore.getState().finishAnimation())
      await user.click(await screen.findByRole('button', { name: 'Next Shot' }))
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      expect(store.getState().shot.lastShot?.powerRoll).toBe(6)
      vi.restoreAllMocks()
    })

    it('adds a water penalty and returns to the previous lie', async () => {
      setupHole('water')
      vi.spyOn(Math, 'random').mockReturnValue(0.5)
      const user = userEvent.setup()
      const store = makeStore()
      store.dispatch(selectClub('7i'))
      renderWithStore(store)
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      expect(useHexStore.getState()).toMatchObject({ ballQ: 10, ballR: 20, lie: 'tee', strokes: 2 })
      const path = useHexStore.getState().path
      expect(path[path.length - 1]).toEqual({ q: 10, r: 20 })
      vi.restoreAllMocks()
    })

    it('automatically enters putter mode and rolls only a d12 on the green', async () => {
      setupHole('fairway', 15)
      useHexStore.setState({ ballQ: 10, ballR: 12, lie: 'green' })
      const power = vi.spyOn(DiceService, 'roll2d6')
      const putt = vi.spyOn(DiceService, 'rollD12').mockReturnValue(7)
      const user = userEvent.setup()
      const store = makeStore()
      renderWithStore(store)
      expect(screen.getByText(/Putter Mode/)).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      expect(power).not.toHaveBeenCalled()
      expect(putt).toHaveBeenCalledTimes(1)
      expect(screen.getByText('Putt (d12)')).toBeInTheDocument()
      expect(useHexStore.getState()).toMatchObject({ ballQ: 10, ballR: 10, strokes: 1, holed: true })
      vi.restoreAllMocks()
    })

    it('does not complete the hole when a full shot lands on the pin', async () => {
      setupHole('fairway', 15)
      useHexStore.setState({ ballQ: 10, ballR: 15, lie: 'fairway' })
      vi.spyOn(DiceService, 'roll2d6').mockReturnValue(7)
      const store = makeStore()
      store.dispatch(selectClub('7i'))
      renderWithStore(store)
      await userEvent.setup().click(screen.getByRole('button', { name: 'roll dice' }))
      expect(useHexStore.getState()).toMatchObject({ ballQ: 10, ballR: 10, lie: 'green', strokes: 1, holed: false })
    })

    it('counts an exact-distance miss without completing the hole', async () => {
      setupHole('fairway', 15)
      useHexStore.setState({ ballQ: 10, ballR: 12, lie: 'green' })
      vi.spyOn(DiceService, 'rollD12').mockReturnValue(2)
      renderWithStore()
      await userEvent.setup().click(screen.getByRole('button', { name: 'roll dice' }))
      expect(useHexStore.getState()).toMatchObject({ ballQ: 10, ballR: 10, strokes: 1, holed: false })
      expect(screen.getByText('Miss')).toBeInTheDocument()
    })

    it('moves a critical miss away from the pin even when starting on it', async () => {
      setupHole('fairway', 15)
      useHexStore.setState({ ballQ: 10, ballR: 10, lie: 'green' })
      vi.spyOn(DiceService, 'rollD12').mockReturnValue(1)
      const user = userEvent.setup()
      renderWithStore()
      await user.click(screen.getByRole('button', { name: 'roll dice' }))
      expect(useHexStore.getState()).toMatchObject({ ballQ: 10, ballR: 13, strokes: 1, holed: false })
      expect(screen.getByText('Three-Putt')).toBeInTheDocument()
    })
  })
})
