import { REST, rolled, type Turn } from '../marble/roll'

// Where everything lies in a sheet of still marbles (StillMarbles.tsx), and where a board's marbles are cut from it: a
// column for each way a marble can lie, a row for each color, and the shadow alone in a last row. Pure, so it's tested
// apart from Skia. Sizes are the sheet's own pixels.

export interface StillMarble {
  x: number
  y: number
  color: string
  // Which of STILL_TURNS it lies in, any whole number: give each marble its own and keep it, and no two neighbors match
  turn?: number
}

/** The ways a still marble can lie: its ribbon looks different in each */
export const STILL_TURNS: readonly Turn[] = [REST, rolled(REST, 1.1, 0.3, 1), rolled(REST, -0.7, 1.2, 1), rolled(REST, 2.2, -0.9, 1), rolled(REST, 0.4, 2.6, 1), rolled(REST, -1.9, -1.4, 1)]

// How far a marble reaches from its middle in marble radii, with its glow, and its shadow the same.
export const MARBLE_REACH = 1.1
export const SHADOW_REACH = 1.7

// Smaller than this a marble is a smudge; bigger, and a sheet of many colors wastes memory on what nobody can see.
const LEAST_RADIUS = 4
const MOST_RADIUS = 160

export interface StillSheet {
  colors: readonly string[]
  // A marble's radius in the sheet, and the side of the square each is drawn in the middle of
  radius: number
  cell: number
  width: number
  height: number
}

/** The sheet for these marbles, drawn `radius` pixels big on the screen. The same colors in any order make the same one */
export function stillSheet(marbles: readonly Pick<StillMarble, 'color'>[], radius: number): StillSheet {
  const colors = [...new Set(marbles.map(({ color }) => color))].sort()
  const drawn = Math.min(MOST_RADIUS, Math.max(LEAST_RADIUS, Math.ceil(radius) || 0))
  // A pixel each side, so one marble's edge never bleeds into the next.
  const cell = Math.ceil(drawn * MARBLE_REACH * 2) + 2
  return { colors, radius: drawn, cell, width: cell * STILL_TURNS.length, height: cell * (colors.length + 1) }
}

/** The shadow's size in its square, which it's drawn smaller to fit: it's all blur, so nothing is lost */
export const shadowRadius = ({ cell }: StillSheet): number => (cell - 2) / 2 / SHADOW_REACH

export interface Cut {
  // The square's top left in the sheet
  from: { x: number; y: number }
  // Where its top left goes, and how much it's scaled
  to: { x: number; y: number; scale: number }
}

/** A cut for each marble, `radius` big on the canvas, in the order they're given */
export function marbleCuts(sheet: StillSheet, marbles: readonly StillMarble[], radius: number): Cut[] {
  const scale = radius / sheet.radius
  const half = (sheet.cell / 2) * scale
  const ways = STILL_TURNS.length
  return marbles.map(({ x, y, color, turn = 0 }) => ({
    from: { x: (((turn % ways) + ways) % ways) * sheet.cell, y: sheet.colors.indexOf(color) * sheet.cell },
    to: { x: x - half, y: y - half, scale }
  }))
}

/** And for each one's shadow */
export function shadowCuts(sheet: StillSheet, marbles: readonly StillMarble[], radius: number): Cut[] {
  const scale = radius / shadowRadius(sheet)
  const half = (sheet.cell / 2) * scale
  return marbles.map(({ x, y }) => ({ from: { x: 0, y: sheet.colors.length * sheet.cell }, to: { x: x - half, y: y - half, scale } }))
}
