import { toRgb } from '../color'
import { GRAIN_ASPECT } from './aspect'
import type { Grain } from './grains'
import { tableFor } from './stain'

// The table every toy sits on (Jay, 2026-12-22: "the background should always be entirely filled with a wood
// finish"), worked out here and drawn by Tabletop.tsx. Boards side by side, so it reads as a table under a toy rather
// than as one more toy.

// About how wide a board is, in points, and the least of the photo's width there is to cut one from: each board is cut
// from its own part, so neighbors don't match.
const BOARD_WIDTH = 132
const ROOM = 1.8
// Which part of the photo each board is cut from, left (0) to right (1), and how much darker than the rest it is. Six,
// then round again. A phone's boards can't all be cut from different parts, so each is also end for end with the last
// (flipY): the same knot is never beside itself.
const CUTS = [0, 0.55, 1, 0.3, 0.75, 0.15]
const SHADES = [0.05, 0, 0.09, 0.03, 0.07, 0.01]

export interface TableBoard {
  left: number
  width: number
  // The photo behind it: its size, how far left of the board it starts, and whether it's turned over
  photo: { width: number; height: number; left: number; flipX: boolean; flipY: boolean }
  shade: number
}

/** The boards that cover a window, left to right, whole points wide so no gap shows between them */
export function tableBoards(width: number, height: number): TableBoard[] {
  if (width <= 0 || height <= 0) return []
  const count = Math.max(1, Math.round(width / BOARD_WIDTH))
  const edge = (i: number) => Math.round((width * i) / count)
  return Array.from({ length: count }, (_, i) => {
    const board = edge(i + 1) - edge(i)
    const across = Math.max(height / GRAIN_ASPECT, board * ROOM)
    const flipX = i % 4 > 1
    // Turned over, the photo's left is on the right.
    const cut = flipX ? 1 - CUTS[i % CUTS.length] : CUTS[i % CUTS.length]
    return {
      left: edge(i),
      width: board,
      photo: { width: across, height: across * GRAIN_ASPECT, left: -(across - board) * cut, flipX, flipY: i % 2 === 1 },
      shade: SHADES[i % SHADES.length]
    }
  })
}

// How far the grain strays from the table's color, for its brightness: less than a board's floor does, since words and
// toys go on top.
const GRAIN_SHOWS = { light: 0.3, dark: 0.45 }

/**
 * The table's stain as a coat of paint over a grain's gray photo: the photo's middle brightness comes out as the table's
 * own color, and only as much of the grain shows as `coat` lets through. Plain Views can do this everywhere, where
 * painting the photo (stain.ts' grainMatrix) takes Skia, which Home doesn't load on the web.
 */
export function tableCoat({ middle, spread }: Pick<Grain, 'middle' | 'spread'>, playerColor: string, dark: boolean): { color: string; coat: string; under: string } {
  const color = tableFor(playerColor, dark)
  const rgb = toRgb(color) ?? [0, 0, 0]
  const bright = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
  // No more of the photo than leaves the coat a color it can be.
  const shows = Math.min(((dark ? GRAIN_SHOWS.dark : GRAIN_SHOWS.light) * bright) / spread, (0.95 * Math.min(...rgb)) / middle, 0.6)
  const channels = rgb.map((channel) => Math.round((255 * (channel - shows * middle)) / (1 - shows)))
  const gray = Math.round(255 * middle)
  return { color, coat: `rgba(${channels.join(', ')}, ${(1 - shows).toFixed(3)})`, under: `rgb(${gray}, ${gray}, ${gray})` }
}
