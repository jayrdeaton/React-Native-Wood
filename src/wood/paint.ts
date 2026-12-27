import { defaultColors, type PaletteTone } from '@rific/auto-paper'

import { fromOklab, toOklab } from '../color'

// The theme's accent (what's picked in a loadout's dials and menus, a switch that's on), as old paint. Material works it out as
// an opposite of player 1's color, as strong as that color is, and blue's is a neon green: right for an arcade, and the one
// thing on the wood that glowed (2026-12-23). Dark enough on cream paper and pale enough on walnut for words in it to read.
const PAINT = { light: 0.5, dark: 0.76 }
const MAX_CHROMA = 0.1

const PICKS = new Set(defaultColors.map(({ value }) => value.toLowerCase()))

/** For a pack's `paletteTone`: a color a player picked as it is, since it's theirs and their marble's, and any other as paint */
export const paintTone: PaletteTone = (color, dark) => {
  const lab = PICKS.has(color.toLowerCase()) ? null : toOklab(color)
  if (!lab) return color
  const hold = Math.min(1, MAX_CHROMA / Math.hypot(lab[1], lab[2]))
  return fromOklab([dark ? PAINT.dark : PAINT.light, lab[1] * hold, lab[2] * hold])
}
