import { Atlas, Skia } from '@shopify/react-native-skia'
import { memo, useEffect, useMemo, useState } from 'react'
import { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated'

import { atlasOf, sheetFor, sheetImage, SMOOTH } from './StillMarbles'
import { marbleCuts, shadowCuts, type StillMarble } from './stillSheet'

export interface MovingMarble extends StillMarble {
  // Where it's going, from `x`, `y`; one that stays gives the same place
  to: { x: number; y: number }
  ms: number
  // How much bigger it gets halfway, for one carried over the board (0.3). Without it the marble rolls: off quickly, then
  // slowing to a stop
  lift?: number
}

export interface MovingMarblesProps {
  // The later ones on top. Read once: marbles that set off again are a new MovingMarbles, with a `key` of its own
  marbles: readonly MovingMarble[]
  radius: number
  scale?: number
  colors?: readonly string[]
}

const NONE: readonly string[] = []

/**
 * StillMarbles that are on their way somewhere: all of them set off together as it's mounted, and stay where they end up.
 * Drawn from the same sheet, in two calls, so a pit of marbles nudging each other costs little more than a still one.
 */
export const MovingMarbles = memo(function MovingMarbles({ marbles: given, radius, scale = 1, colors = NONE }: MovingMarblesProps) {
  const [marbles] = useState(given)
  const drawn = useMemo(() => {
    const sheet = sheetFor(marbles, colors, radius * scale)
    // Cut round 0, 0, and moved from there each frame
    const middles = marbles.map((marble) => ({ ...marble, x: 0, y: 0 }))
    const [cuts, shadows] = [marbleCuts(sheet, middles, radius), shadowCuts(sheet, middles, radius)]
    return {
      image: sheetImage(sheet),
      marbles: atlasOf(cuts, sheet.cell).sprites,
      shadows: atlasOf(shadows, sheet.cell).sprites,
      paths: marbles.map(({ x, y, to, ms, lift = 0 }, i) => ({ x, y, dx: to.x - x, dy: to.y - y, ms: Math.max(1, ms), lift, cut: cuts[i].to, shade: shadows[i].to }))
    }
  }, [marbles, radius, scale, colors])
  const { paths } = drawn

  const elapsed = useSharedValue(0)
  useEffect(() => {
    const longest = Math.max(0, ...marbles.map(({ ms }) => ms))
    elapsed.set(withTiming(longest, { duration: longest, easing: Easing.linear }))
  }, [elapsed, marbles])
  const places = useDerivedValue(() => {
    const now = elapsed.get()
    return paths.map(({ x, y, dx, dy, ms, lift, cut, shade }) => {
      const t = Math.min(1, now / ms)
      const gone = lift > 0 ? (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)) : 1 - (1 - t) * (1 - t) * (1 - t)
      const big = 1 + lift * Math.sin(Math.PI * t)
      const [atX, atY] = [x + dx * gone, y + dy * gone]
      return { marble: Skia.RSXform(cut.scale * big, 0, atX + cut.x * big, atY + cut.y * big), shadow: Skia.RSXform(shade.scale * big, 0, atX + shade.x * big, atY + shade.y * big) }
    })
  })
  const marbleAt = useDerivedValue(() => places.get().map(({ marble }) => marble))
  const shadowAt = useDerivedValue(() => places.get().map(({ shadow }) => shadow))
  if (marbles.length === 0 || !drawn.image) return null
  return (
    <>
      <Atlas image={drawn.image} sprites={drawn.shadows} transforms={shadowAt} sampling={SMOOTH} />
      <Atlas image={drawn.image} sprites={drawn.marbles} transforms={marbleAt} sampling={SMOOTH} />
    </>
  )
})
