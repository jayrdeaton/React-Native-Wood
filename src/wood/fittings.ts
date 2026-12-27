import { getContrastRatio } from '@rific/auto-paper'

import { blend } from '../color'
import { INK } from './palette'

// The wood round the words: a dialog's frame, its buttons and the round ones in the corners of the screen (Jay, 2026-12-23).
// The same whichever player it is and whichever wood is picked, as the boards' walls are: only the grain changes.

// A dialog's frame, the walls' own brown, a little deeper in dark mode so it doesn't glare round walnut.
export const FRAME = { light: '#96693F', dark: '#7D5533' } as const
export const FRAME_WIDTH = 11
// How far in from a card's edges its corner screws' middles are, where the frame is widest, and how big they are.
export const SCREW_SIZE = 8
export const screwInset = (radius: number) => radius - (radius - FRAME_WIDTH / 2) * Math.SQRT1_2

// A tile nobody has painted (Cancel, Quit, Back): pale on paper, brown on walnut, its label the card's own words' color.
export const BARE_TILE = { light: '#DDBE92', dark: '#5C432F' } as const

// A round button, turned on a lathe: where the light lands, its middle, and its far side.
export const KNOB = { lit: '#8A5D35', middle: '#6B4526', shade: '#3E2612' } as const

// A card lying on a toy with nothing dimmed behind it: the shade under its frame.
export const CARD_SHADOW = '0 5px 14px rgba(0, 0, 0, 0.55)'

// A popover menu's frame, a slip of the same wood. Five at most: a wider one takes a color off each row of a seat's menu.
export const MENU_FRAME_WIDTH = 5

// A settings dial (WoodenDial), in points at hud's DIAL_SIZE: a plate as wide as hud's own ring round a knob, with a groove cut in
// it for each option, and the picked ones' filled with paint.
export const DIAL = { plate: 27.5, groove: 23, grooveWidth: 5.5, paintWidth: 4, knob: 18 } as const
export const GROOVE = '#24140A'

/** A color as paint in a dial's groove: as it is, or paler where it would be lost in there */
export function grooveBright(color: string): string {
  for (let pale = 0; pale < 1; pale += 0.1) {
    const paint = blend(color, INK, pale)
    if (getContrastRatio(paint, GROOVE) >= 4) return paint
  }
  return INK
}
