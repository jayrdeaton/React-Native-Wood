import { fromOklab, toOklab, toRgb } from '../color'
import type { Grain } from './grains'

// The stain a board's floor takes from a player's color (Jay, 2026-12-22, as CardTastic's felt): the color's opposite,
// muted and dark, so the wood only hints at it and the marble, in the color itself, stands out on it. Every stain has
// the same lightness (worked out in OKLab, where equal numbers look equally light), so the holes, ice, sand and goal
// read the same on all of them. Blue's opposite is a warm brown: a new player's board is plain walnut.

// The stains' lightness: walnut's in dark mode, a little lighter on a light page.
const LIGHTNESS = { light: 0.345, dark: 0.3 }
// The most color a stain has, and how much of it is walnut's own brown.
const MAX_CHROMA = 0.062
const WALNUT: [number, number] = [0.0085, 0.0215]
const WALNUT_SHARE = 0.25

function stain(color: string, lightness: number, strength: number): string {
  const lab = toOklab(color)
  const [a, b] = lab ? [-lab[1], -lab[2]] : WALNUT
  // A strong color is held to MAX_CHROMA; a gray one keeps the little it has.
  const chroma = Math.hypot(a, b)
  const hold = chroma > MAX_CHROMA ? MAX_CHROMA / chroma : 1
  const mix = (own: number, walnut: number) => own * hold * (1 - WALNUT_SHARE) + walnut * WALNUT_SHARE
  return fromOklab([lightness, strength * mix(a, WALNUT[0]), strength * mix(b, WALNUT[1])])
}

/** A board's floor for a player's color, in light or dark mode */
export const stainFor = (color: string, dark: boolean): string => stain(color, dark ? LIGHTNESS.dark : LIGHTNESS.light, 1)

// The table under the toys (table.ts): lighter than their floors in light mode and darker in dark mode, so a board never
// melts into it, and grayer, so the toys are what's colorful: in dark mode more so, or its grain couldn't show (table.ts' tableCoat).
// Dark enough either way for the pale words on it.
const TABLE = { light: { lightness: 0.42, strength: 0.62 }, dark: { lightness: 0.235, strength: 0.4 } }

/** The table's color for player 1's, in light or dark mode */
export function tableFor(color: string, dark: boolean): string {
  const { lightness, strength } = dark ? TABLE.dark : TABLE.light
  return stain(color, lightness, strength)
}

/**
 * A color matrix (4 rows of 5, as Skia takes it) that paints a grain's photo in a color: its middle brightness lands on
 * the color itself, lighter and darker grain either side of it. `strength` is how much grain shows, 1 a floor's.
 */
export function grainMatrix({ middle, spread }: Pick<Grain, 'middle' | 'spread'>, color: string, strength = 1): number[] {
  const rgb = toRgb(color) ?? [0, 0, 0]
  const rows = rgb.flatMap((channel) => {
    // A dark color's grain needs a little of its own on top, or it would vanish.
    const gain = (strength * (channel * 0.5 + 0.035)) / spread
    return [gain * 0.2126, gain * 0.7152, gain * 0.0722, 0, channel - gain * middle]
  })
  return [...rows, 0, 0, 0, 1, 0]
}
