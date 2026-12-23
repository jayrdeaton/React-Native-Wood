import { Skia } from '@shopify/react-native-skia'

import { ribbonShapes, type Turn } from '../marble/roll'

/** The ribbon's outlines (roll.ts) as a Skia path, in marble radii */
export function ribbonPathOf(turn: Turn, side: 1 | -1) {
  'worklet'
  const path = Skia.PathBuilder.Make()
  for (const shape of ribbonShapes(turn, side)) {
    path.moveTo(shape[0], shape[1])
    for (let i = 2; i < shape.length; i += 2) path.lineTo(shape[i], shape[i + 1])
    path.close()
  }
  return path.detach()
}
