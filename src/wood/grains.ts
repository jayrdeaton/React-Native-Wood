import type { ImageSourcePropType } from 'react-native'

// The woods an app offers: photos of real grain, made ready by bin/make-grains.mjs. Only their light and dark is used:
// the color is the player's stain (stain.ts), so any grain goes with any player. The photos are the app's own, never part
// of this package: a texture's license often doesn't let its file be passed on.
export type GrainId = string

export interface Grain {
  id: GrainId
  label: string
  // Upright, the grain running up it: a board's floor and walls (Skia), and the table
  photo: number
  // Its light and dark alone, see-through: laid over a color by plain Views
  overlay: ImageSourcePropType
  // Its middle brightness and how far it strays from it, from make-grains' levels.json (grainMatrix)
  middle: number
  spread: number
}

let registered: readonly Grain[] = []
let fallback: GrainId = ''

/** The app's woods, in the picker's order, and the one it starts on. Once, as the app loads, before anything is drawn */
export function registerGrains(grains: readonly Grain[], defaultId: GrainId): void {
  if (!grains.some(({ id }) => id === defaultId)) throw new Error(`registerGrains: no grain is called "${defaultId}"`)
  registered = grains
  fallback = defaultId
}

function woods(): readonly Grain[] {
  if (registered.length === 0) throw new Error('No wood yet: call registerGrains from @tastic/wood as the app loads')
  return registered
}

export const allGrains = (): readonly Grain[] => woods()

export const defaultGrain = (): GrainId => {
  woods()
  return fallback
}

/** A grain by its id, or the default for one the app doesn't have */
export const grainOf = (id: GrainId): Grain => woods().find((grain) => grain.id === id) ?? (woods().find((grain) => grain.id === fallback) as Grain)
