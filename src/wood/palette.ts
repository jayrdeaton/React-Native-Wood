// Colors for things made of this wood that don't change with the player, so every game reads the same whoever plays. Lit
// from the top left: a highlight along a wall's top, shadows down and right.

/** Words and icons straight on the table or a stained floor, both dark enough for them in both themes */
export const INK = '#FFF8EC'
/** The same for a clock running low, then nearly out: pale enough to read there, where a full red is 2.3 to 1 */
export const INK_LOW = '#FFC04D'
export const INK_CRITICAL = '#FFABA1'

/** Natural wood, for the parts that stand up from a stained floor */
export const NATURAL_WOOD = {
  wall: '#96693F',
  // Along each wall's lit top edge
  wallHighlight: '#CDA273',
  wallShadow: 'rgba(0, 0, 0, 0.55)'
}

export interface HollowColors {
  hole: string
  // The far side of the hole's wall, catching the light
  holeWall: string
  // The cut round it, from the side in shade to the side in the light
  holeCut: string[]
}

/** A hollow drilled in the wood */
export const HOLLOW: HollowColors = {
  hole: '#000000',
  holeWall: '#6B4A30',
  holeCut: ['rgba(0, 0, 0, 0.6)', 'rgba(60, 38, 20, 0.35)', 'rgba(255, 214, 160, 0.78)']
}

export interface BrassColors {
  brass: string
  brassLight: string
  brassDark: string
  brassShine: string
}

export const BRASS: BrassColors = {
  brass: '#D79B2E',
  brassLight: '#FFD77A',
  brassDark: '#7C4F10',
  brassShine: '#FFF6D8'
}
