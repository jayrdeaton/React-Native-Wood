import { toOklab, toRgb, type Triple } from '../color'
import { tableFor } from '../wood/stain'
import { WOOD_SURFACES } from '../wood/surfaces'

const luminance = (color: string) => (toRgb(color) as Triple).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
const getContrastRatio = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

const PLAYERS = ['#2196f3', '#f44336', '#4caf50', '#ffc107', '#9c27b0', '#795548', '#ffeb3b']
const MODES = [
  ['light', false],
  ['dark', true]
] as const

describe('the cards on the table', () => {
  it.each(MODES)('has words that read on them (%s)', (mode) => {
    const { surface, onSurface, onSurfaceVariant } = WOOD_SURFACES[mode]
    expect(getContrastRatio(onSurface, surface)).toBeGreaterThan(10)
    // Small gray-brown print: AAA
    expect(getContrastRatio(onSurfaceVariant, surface)).toBeGreaterThan(6)
  })

  it.each(MODES)("stands off the table whatever the player's color (%s)", (mode, dark) => {
    const [card] = toOklab(WOOD_SURFACES[mode].surface) as Triple
    for (const player of PLAYERS) {
      const [table] = toOklab(tableFor(player, dark)) as Triple
      expect(card - table).toBeGreaterThan(dark ? 0.04 : 0.4)
    }
  })
})
