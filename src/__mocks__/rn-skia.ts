// The real Skia, run off screen on CanvasKit, so a test can draw and look at the pixels. The test loads CanvasKit
// (LoadSkiaWeb) before it imports anything that draws.
import { getSkiaExports } from '@shopify/react-native-skia/lib/commonjs/headless'

export * from '@shopify/react-native-skia/lib/commonjs/headless'

// On a phone Skia's own functions only work called on it: `colors.map(Skia.Color)` throws there, and the whole canvas stays
// blank (TableTastic's board on an LG, 2026-12-28). CanvasKit doesn't mind, so this one checks.
function asOnAPhone<T extends object>(api: T): T {
  const strict = { ...api } as Record<string, unknown>
  for (const [name, made] of Object.entries(api)) {
    if (typeof made !== 'function') continue
    strict[name] = function (this: unknown, ...given: unknown[]) {
      if (this !== strict) throw new Error(`Skia.${name} was called away from Skia`)
      return made.apply(api, given)
    }
  }
  return strict as T
}

export const Skia = asOnAPhone(getSkiaExports().Skia)
export const vec = (x: number, y: number) => ({ x, y })
export const useImage = () => null
