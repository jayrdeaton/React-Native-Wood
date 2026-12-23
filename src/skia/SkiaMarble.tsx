import { Circle, Group, Path, RadialGradient } from '@shopify/react-native-skia'
import { useMemo } from 'react'
import { type SharedValue, useDerivedValue } from 'react-native-reanimated'

import { type Glow, marbleLook } from '../marble/look'
import type { Turn } from '../marble/roll'
import { ribbonPathOf } from './ribbon'

// Where a marble is drawn this frame, in the canvas's own units: the host interpolates between fixed steps, and
// shrinks it into a hole while it falls. `turn` is how far it has rolled, each way (roll.ts).
export interface MarbleFrame {
  x: number
  y: number
  turn: Turn
  scale: number
}

function GlowCircle({ glow, r }: { glow: Glow; r?: number }) {
  return (
    <Circle cx={r === undefined ? glow.x : 0} cy={r === undefined ? glow.y : 0} r={r ?? glow.r}>
      <RadialGradient c={{ x: glow.x, y: glow.y }} r={glow.r} colors={glow.colors} positions={glow.stops} />
    </Circle>
  )
}

// The glass marble (look.ts) on a Skia canvas. It's drawn round 0, 0 and moved and scaled each frame; only the ribbon is
// drawn afresh, from how the marble is turned.
export function SkiaMarble({ marble, color, radius }: { marble: SharedValue<MarbleFrame>; color: string; radius: number }) {
  const look = useMemo(() => marbleLook(color), [color])
  const place = useDerivedValue(() => [{ translateX: marble.value.x }, { translateY: marble.value.y }, { scale: radius * marble.value.scale }])
  const near = useDerivedValue(() => ribbonPathOf(marble.value.turn, 1))
  const far = useDerivedValue(() => ribbonPathOf(marble.value.turn, -1))
  return (
    <Group transform={place}>
      <GlowCircle glow={look.shadow} />
      <GlowCircle glow={look.body} r={1} />
      <Path path={far} color={look.ribbon.color} opacity={look.ribbon.behind} />
      <Path path={near} color={look.ribbon.color} opacity={look.ribbon.opacity} />
      <GlowCircle glow={look.curve} r={1} />
      <GlowCircle glow={look.bounce} />
      <Circle cx={0} cy={0} r={look.rim.r} style='stroke' strokeWidth={look.rim.width} color={look.rim.color} />
      <GlowCircle glow={look.shine} />
    </Group>
  )
}
