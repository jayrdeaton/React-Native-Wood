import { defaultColors, getContrastRatio } from '@rific/auto-paper'
import { DIAL_ARC_GAP, DIAL_LIT_WIDTH, DIAL_SIZE } from '@tastic/hud/chrome'

import { toOklab } from '../color'
import { DIAL, FRAME, GROOVE, grooveBright, KNOB, MENU_FRAME_WIDTH } from '../wood/fittings'
import { MENU_SURFACE } from '../wood/menuSurface'
import { paintTone } from '../wood/paint'
import { INK } from '../wood/palette'
import { WOOD_SURFACES } from '../wood/surfaces'
import { groovePath } from '../wood/WoodenDial'

const MODES = ['light', 'dark'] as const

// Where a groove starts and ends, in degrees clockwise from 12 o'clock.
const ends = (d: string) => {
  const [x1, y1, , , , , , x2, y2] = d.replace(/[MA]/g, '').trim().split(/\s+/).map(Number)
  const degrees = (x: number, y: number) => ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360
  return [degrees(x1, y1), degrees(x2, y2)]
}

describe("the menus' paper", () => {
  it.each(MODES)('has words that read on it, and an edge that shows round it (%s)', (mode) => {
    const { background, text, muted, edge } = MENU_SURFACE[mode]
    expect(getContrastRatio(text, background)).toBeGreaterThan(7)
    expect(getContrastRatio(muted, background)).toBeGreaterThan(4.5)
    expect(getContrastRatio(edge, background)).toBeGreaterThan(2)
  })

  // Five swatches across a seat's color page (@tastic/profile's gridLayout), as in every other app.
  it('is framed no wider than its rows can spare', () => {
    expect(MENU_SURFACE.edgeWidth).toBe(MENU_FRAME_WIDTH)
    expect(MENU_FRAME_WIDTH).toBeLessThanOrEqual(5)
  })
})

describe('the dials', () => {
  it("reach just as far as hud's own ring, so rows and labels stay where they were", () => {
    expect(DIAL.plate).toBe(DIAL_SIZE / 2 + DIAL_ARC_GAP + DIAL_LIT_WIDTH / 2)
  })

  it('keep their grooves on the plate, clear of the knob', () => {
    expect(DIAL.groove + DIAL.grooveWidth / 2).toBeLessThan(DIAL.plate)
    expect(DIAL.groove - DIAL.grooveWidth / 2).toBeGreaterThan(DIAL.knob)
  })

  it("start from the bottom and go clockwise, as hud's ring does, evenly round with room between", () => {
    for (const count of [2, 3, 5, 8]) {
      const grooves = Array.from({ length: count }, (_, index) => ends(groovePath(index, count)))
      expect(grooves[0][0]).toBeGreaterThan(180)
      grooves.forEach(([from, to], index) => {
        expect((to - from + 360) % 360).toBeCloseTo((grooves[0][1] - grooves[0][0] + 360) % 360)
        expect((grooves[(index + 1) % count][0] - to + 360) % 360).toBeGreaterThan(0)
      })
    }
  })

  it('run one groove all the way round for a setting with one option', () => {
    expect(groovePath(0, 1).match(/A /g)).toHaveLength(2)
  })

  it('show the picked grooves for any color there is', () => {
    for (const { value } of defaultColors) expect(getContrastRatio(grooveBright(value), GROOVE)).toBeGreaterThanOrEqual(4)
    expect(grooveBright('#000000')).toBeDefined()
    expect(getContrastRatio(INK, KNOB.lit)).toBeGreaterThan(4.5)
    expect(getContrastRatio(FRAME.light, GROOVE)).toBeGreaterThan(3)
  })
})

describe('the accent, as paint', () => {
  it("leaves every color a player can pick alone: it's theirs, and their marble's", () => {
    for (const { value: color } of defaultColors) for (const dark of [false, true]) expect(paintTone(color, dark)).toBe(color)
  })

  // A new player's blue gives a neon green.
  it.each(MODES)('takes the neon out of any other, keeping its hue, and reads on the paper (%s)', (mode) => {
    const paper = WOOD_SURFACES[mode].surface
    for (const neon of ['#8CF55B', '#5B7BF5', '#F55BD5', '#F5A35B', '#5BF5E0']) {
      const paint = paintTone(neon, mode === 'dark')
      const [, a, b] = toOklab(paint)!
      const [, neonA, neonB] = toOklab(neon)!
      expect(Math.hypot(a, b)).toBeLessThan(0.115)
      expect(Math.abs(Math.atan2(b, a) - Math.atan2(neonB, neonA))).toBeLessThan(0.1)
      expect(getContrastRatio(paint, paper)).toBeGreaterThan(4)
    }
  })

  it("hands back what isn't a color", () => {
    expect(paintTone('rebeccapurple', true)).toBe('rebeccapurple')
  })
})
