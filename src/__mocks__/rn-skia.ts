// The real Skia, run off screen on CanvasKit, so a test can draw and look at the pixels. The test loads CanvasKit
// (LoadSkiaWeb) before it imports anything that draws.
import { getSkiaExports } from '@shopify/react-native-skia/lib/commonjs/headless'

export * from '@shopify/react-native-skia/lib/commonjs/headless'

export const { Skia } = getSkiaExports()
export const vec = (x: number, y: number) => ({ x, y })
export const useImage = () => null
