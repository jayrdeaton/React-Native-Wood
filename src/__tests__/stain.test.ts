import { toOklab, toRgb } from '../color'
import { grainMatrix, stainFor } from '../wood/stain'
import { GRAINS } from './woods'

const PLAYERS = ['#2196f3', '#f44336', '#4caf50', '#ffc107', '#9c27b0', '#009688', '#e91e63', '#795548', '#ffeb3b', '#3f51b5', '#cddc39', '#ff9800']
const lab = (color: string) => toOklab(color) as [number, number, number]

// The floor's stain (stain.ts): a dark, muted hint of the player's color's opposite.
describe('stainFor', () => {
  it('is as light for one player as for the next, and darker in dark mode', () => {
    for (const color of PLAYERS) {
      expect(lab(stainFor(color, false))[0]).toBeCloseTo(0.345, 2)
      expect(lab(stainFor(color, true))[0]).toBeCloseTo(0.3, 2)
    }
  })

  it('leans away from the color, and never far from gray', () => {
    for (const color of PLAYERS) {
      const [, a, b] = lab(color)
      const [, sa, sb] = lab(stainFor(color, true))
      expect(Math.hypot(sa, sb)).toBeLessThan(0.07)
      // Brown and orange are walnut's own side, so theirs only has to lean the other way.
      expect([color, a * sa + b * sb < 0]).toEqual([color, true])
    }
  })

  it("is plain walnut for a color it can't read", () => {
    expect(stainFor('tomato', true)).toBe(stainFor('nonsense', true))
    expect(lab(stainFor('tomato', true))[2]).toBeGreaterThan(0)
  })
})

describe('grainMatrix', () => {
  const paint = (matrix: number[], gray: number) => [0, 1, 2].map((row) => (matrix[row * 5] + matrix[row * 5 + 1] + matrix[row * 5 + 2]) * gray + matrix[row * 5 + 4])

  it("paints a grain's middle brightness in the color itself, darker grain darker and lighter lighter", () => {
    const color = stainFor('#2196f3', true)
    const rgb = toRgb(color) as number[]
    for (const grain of GRAINS) {
      const matrix = grainMatrix(grain, color)
      expect(matrix).toHaveLength(20)
      paint(matrix, grain.middle).forEach((v, i) => expect(v).toBeCloseTo(rgb[i], 6))
      paint(matrix, grain.middle - grain.spread).forEach((v, i) => expect(v).toBeLessThan(rgb[i]))
      paint(matrix, grain.middle + grain.spread).forEach((v, i) => expect(v).toBeGreaterThan(rgb[i]))
    }
  })

  it('shows less grain at less strength', () => {
    const [full, half] = [1, 0.5].map((strength) => paint(grainMatrix(GRAINS[0], '#96693F', strength), 1)[0])
    expect(half).toBeLessThan(full)
  })
})
