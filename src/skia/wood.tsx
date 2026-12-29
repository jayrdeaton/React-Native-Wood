import { Circle, ColorMatrix, Group, ImageShader, LinearGradient, RadialGradient, type SkFont, type SkImage, Text, useImage, vec } from '@shopify/react-native-skia'
import { useMemo } from 'react'

import { GRAIN_ASPECT } from '../wood/aspect'
import type { Grain as GrainPhoto } from '../wood/grains'
import { BRASS, type BrassColors, HOLLOW, type HollowColors } from '../wood/palette'
import { grainMatrix } from '../wood/stain'

// What a wooden game's canvas is made of: stained wood, brass and soft shadows, lit from the
// top left. Skia, so only a canvas file imports this, never a screen (on the web a canvas loads after CanvasKit has).

export interface WoodPaint {
  photo: SkImage | null
  matrix: number[]
}

/** A grain (grainOf, from the package's root), painted in `color` */
export function useWood(wood: GrainPhoto, color: string, strength?: number): WoodPaint {
  const photo = useImage(wood.photo)
  const matrix = useMemo(() => grainMatrix(wood, color, strength), [wood, color, strength])
  return useMemo(() => ({ photo, matrix }), [photo, matrix])
}

/** Inside a shape: makes it wood, the photo `width` wide from x, y. Until the photo has loaded the shape is its own color */
export function Grain({ wood: { photo, matrix }, x, y, width }: { wood: WoodPaint; x: number; y: number; width: number }) {
  if (!photo) return null
  return (
    <>
      <ImageShader image={photo} tx='mirror' ty='mirror' fit='fill' rect={{ x, y, width, height: width * GRAIN_ASPECT }} />
      <ColorMatrix matrix={matrix} />
    </>
  )
}

/** From the lit side of a round thing to its dark one */
export const across = (r: number, x = 0, y = 0) => ({ start: vec(x - r * 0.7, y - r * 0.7), end: vec(x + r * 0.7, y + r * 0.7) })

/** The soft shadow of something round standing on the wood */
export function Shadow({ x, y, r, dark = 0.7 }: { x: number; y: number; r: number; dark?: number }) {
  return (
    <Circle cx={x} cy={y} r={r}>
      <RadialGradient c={vec(x, y)} r={r} colors={[`rgba(0, 0, 0, ${dark})`, `rgba(0, 0, 0, ${dark * 0.8})`, 'rgba(0, 0, 0, 0)']} positions={[0, 0.82, 1]} />
    </Circle>
  )
}

/** A domed brass nail head */
export function Rivet({ x, y, r, palette = BRASS }: { x: number; y: number; r: number; palette?: BrassColors }) {
  return (
    <Group>
      <Circle cx={x + r * 0.25} cy={y + r * 0.35} r={r * 1.15} color='rgba(0, 0, 0, 0.55)' />
      <Circle cx={x} cy={y} r={r}>
        <RadialGradient c={vec(x - r * 0.35, y - r * 0.4)} r={r * 1.5} colors={[palette.brassShine, palette.brassLight, palette.brass, palette.brassDark]} positions={[0, 0.25, 0.6, 1]} />
      </Circle>
    </Group>
  )
}

/** A hollow drilled in the wood: a cut edge in shade on the near side and catching the light on the far one, and the dark in it */
export function Hollow({ x, y, r, palette = HOLLOW, bevel = r * 0.1 }: { x: number; y: number; r: number; palette?: HollowColors; bevel?: number }) {
  return (
    <Group>
      <Circle cx={x} cy={y} r={r + bevel}>
        <LinearGradient {...across(r, x, y)} colors={palette.holeCut} positions={[0, 0.5, 1]} />
      </Circle>
      <Circle cx={x} cy={y} r={r}>
        <RadialGradient c={vec(x - r * 0.23, y - r * 0.28)} r={r * 1.48} colors={[palette.hole, palette.hole, palette.holeWall]} positions={[0, 0.62, 1]} />
      </Circle>
    </Group>
  )
}

// Letters are laid out in whole steps of their font's own size, so one a tenth of a unit tall comes out jumbled: they're
// set at this size and scaled down. Load the font Painted is given at it.
export const PAINTED_FONT_SIZE = 64

/** A few letters painted on the wood, `size` tall in the canvas's units, their middle at x and their feet on y */
export function Painted({ text, x, y, size, color, font }: { text: string; x: number; y: number; size: number; color: string; font: SkFont | null }) {
  if (!font) return null
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale: size / PAINTED_FONT_SIZE }]}>
      <Text x={-font.measureText(text).width / 2} y={0} text={text} font={font} color={color} />
    </Group>
  )
}
