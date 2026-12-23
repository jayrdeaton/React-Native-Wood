import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { allGrains, defaultGrain, type GrainId } from './grains'

// The wood every game in the app is made of (Settings, Wood), mounted as `wood` and saved. The device's, as its sound
// and theme are; the stain on it is each player's own.
export interface WoodState {
  // Null until one is picked: the app's default
  grain: GrainId | null
}

const initialState: WoodState = { grain: null }

const woodSlice = createSlice({
  name: 'wood',
  initialState,
  reducers: {
    setGrain(state, action: PayloadAction<GrainId>) {
      state.grain = action.payload
    }
  }
})

export const woodActions = woodSlice.actions
export const woodReducer = woodSlice.reducer

/** The grain picked, or the default when what's saved isn't one of them */
export function selectGrain(state: { wood?: Partial<WoodState> }): GrainId {
  const saved = state.wood?.grain
  return allGrains().some(({ id }) => id === saved) ? (saved as GrainId) : defaultGrain()
}

export function useGrain(): [GrainId, (grain: GrainId) => void] {
  const grain = useSelector(selectGrain)
  const dispatch = useDispatch()
  return [grain, useCallback((next: GrainId) => dispatch(woodActions.setGrain(next)), [dispatch])]
}
