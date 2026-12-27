import { getContrastRatio } from '@rific/auto-paper'

import { BARE_TILE, FRAME, FRAME_WIDTH, KNOB, SCREW_SIZE, screwInset } from '../wood/fittings'
import { BRASS, INK } from '../wood/palette'
import { WOOD_SURFACES } from '../wood/surfaces'

const MODES = ['light', 'dark'] as const

describe('the wood round the words', () => {
  it.each(MODES)('has a frame that shows round the paper (%s)', (mode) => {
    expect(getContrastRatio(FRAME[mode], WOOD_SURFACES[mode].surface)).toBeGreaterThan(2)
  })

  it.each(MODES)('has a bare tile whose label reads on it (%s)', (mode) => {
    expect(getContrastRatio(WOOD_SURFACES[mode].onSurface, BARE_TILE[mode])).toBeGreaterThan(6)
  })

  it('has round buttons whose icons read all over, and a rim that stands off them', () => {
    for (const wood of Object.values(KNOB)) expect(getContrastRatio(INK, wood)).toBeGreaterThan(4.5)
    expect(getContrastRatio(BRASS.brass, KNOB.shade)).toBeGreaterThan(3)
  })

  // The radii hud's cards and dialogs have (28 and 24), and rounder and squarer ones.
  it.each([12, 20, 24, 28, 40])('keeps its screws on the wood at a corner of %d', (radius) => {
    // From the corner's own middle out along the diagonal: the frame lies between the paper's corner and the card's.
    const out = (radius - screwInset(radius)) * Math.SQRT2
    const paper = Math.max(0, radius - FRAME_WIDTH)
    expect(out - SCREW_SIZE / 2).toBeGreaterThan(paper)
    expect(out + SCREW_SIZE / 2).toBeLessThan(radius)
  })
})
