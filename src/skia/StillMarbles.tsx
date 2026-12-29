import { Atlas, FilterMode, MipmapMode, PaintStyle, type SkCanvas, Skia, type SkImage, TileMode } from '@shopify/react-native-skia'
import { memo, useMemo } from 'react'
import { PixelRatio } from 'react-native'

import { type Glow, marbleLook } from '../marble/look'
import { ribbonPathOf } from './ribbon'
import { type Cut, marbleCuts, shadowCuts, shadowRadius, STILL_TURNS, type StillMarble, type StillSheet, stillSheet } from './stillSheet'

function paintGlow(canvas: SkCanvas, glow: Glow, r?: number) {
  const paint = Skia.Paint()
  paint.setAntiAlias(true)
  paint.setShader(
    Skia.Shader.MakeRadialGradient(
      { x: glow.x, y: glow.y },
      glow.r,
      glow.colors.map((color) => Skia.Color(color)),
      glow.stops,
      TileMode.Clamp
    )
  )
  canvas.drawCircle(r === undefined ? glow.x : 0, r === undefined ? glow.y : 0, r ?? glow.r, paint)
}

function paintFlat(color: string, opacity = 1) {
  const paint = Skia.Paint()
  paint.setAntiAlias(true)
  paint.setColor(Skia.Color(color))
  if (opacity < 1) paint.setAlphaf(opacity)
  return paint
}

// The same layers as SkiaMarble, in the same order.
function paintSheet(sheet: StillSheet): SkImage | null {
  // In memory, not on the graphics card: any canvas can draw it, and nothing is lost when the app has been away.
  const surface = Skia.Surface.Make(sheet.width, sheet.height)
  if (!surface) return null
  const canvas = surface.getCanvas()
  const inCell = (column: number, row: number, radius: number, paint: () => void) => {
    canvas.save()
    canvas.translate((column + 0.5) * sheet.cell, (row + 0.5) * sheet.cell)
    canvas.scale(radius, radius)
    paint()
    canvas.restore()
  }
  sheet.colors.forEach((color, row) => {
    const look = marbleLook(color)
    STILL_TURNS.forEach((turn, column) =>
      inCell(column, row, sheet.radius, () => {
        paintGlow(canvas, look.body, 1)
        canvas.drawPath(ribbonPathOf(turn, -1), paintFlat(look.ribbon.color, look.ribbon.behind))
        canvas.drawPath(ribbonPathOf(turn, 1), paintFlat(look.ribbon.color, look.ribbon.opacity))
        paintGlow(canvas, look.curve, 1)
        paintGlow(canvas, look.bounce)
        const rim = paintFlat(look.rim.color)
        rim.setStyle(PaintStyle.Stroke)
        rim.setStrokeWidth(look.rim.width)
        canvas.drawCircle(0, 0, look.rim.r, rim)
        paintGlow(canvas, look.shine)
      })
    )
  })
  inCell(0, sheet.colors.length, shadowRadius(sheet), () => paintGlow(canvas, marbleLook('#000000').shadow))
  surface.flush()
  return surface.makeImageSnapshot()
}

// Sheets are kept, so a board that comes back, or two side by side, paints its marbles once. The oldest goes when there
// are this many, left to the garbage collector: a canvas may still be drawing it.
const KEPT = 8
const kept = new Map<string, SkImage | null>()

export function sheetImage(sheet: StillSheet): SkImage | null {
  const key = `${sheet.radius}:${sheet.colors.join(' ')}`
  const known = kept.get(key)
  if (known) return known
  const image = paintSheet(sheet)
  kept.set(key, image)
  if (kept.size > KEPT) kept.delete(kept.keys().next().value as string)
  return image
}

export function atlasOf(cuts: Cut[], cell: number) {
  return {
    sprites: cuts.map(({ from }) => Skia.XYWHRect(from.x, from.y, cell, cell)),
    transforms: cuts.map(({ to }) => Skia.RSXform(to.scale, 0, to.x, to.y))
  }
}

export const SMOOTH = { filter: FilterMode.Linear, mipmap: MipmapMode.None }

export interface StillMarblesProps {
  // The later ones on top. Pass the same array until something moves
  marbles: readonly StillMarble[]
  // In the canvas's own units
  radius: number
  // Points to one of the canvas's units, for a canvas inside a scaled Group, so the marbles stay sharp
  scale?: number
  // Every color the canvas will ever show. Its marbles then share one sheet, which isn't painted again when a color comes or goes
  colors?: readonly string[]
}

/** The sheet for these marbles, with room for `colors` too */
export const sheetFor = (marbles: readonly StillMarble[], colors: readonly string[], radius: number): StillSheet => stillSheet([...marbles, ...colors.map((color) => ({ color }))], radius * PixelRatio.get())

const NONE: readonly string[] = []

/**
 * A board full of marbles that aren't moving, however many there are: each color is painted once, into one picture, and
 * all of them are drawn from it in two calls, every shadow under every marble. The one in the player's hand is a
 * SkiaMarble. Looks the same as one at rest.
 */
export const StillMarbles = memo(function StillMarbles({ marbles, radius, scale = 1, colors = NONE }: StillMarblesProps) {
  const drawn = useMemo(() => {
    if (marbles.length === 0) return null
    const sheet = sheetFor(marbles, colors, radius * scale)
    return { image: sheetImage(sheet), marbles: atlasOf(marbleCuts(sheet, marbles, radius), sheet.cell), shadows: atlasOf(shadowCuts(sheet, marbles, radius), sheet.cell) }
  }, [marbles, radius, scale, colors])
  if (!drawn?.image) return null
  return (
    <>
      <Atlas image={drawn.image} sprites={drawn.shadows.sprites} transforms={drawn.shadows.transforms} sampling={SMOOTH} />
      <Atlas image={drawn.image} sprites={drawn.marbles.sprites} transforms={drawn.marbles.transforms} sampling={SMOOTH} />
    </>
  )
})
