import { REST, ribbonPath, ribbonShapes, rolled, type Turn } from '../marble/roll'

const RADIUS = 0.18
const UPRIGHT: Turn = [0, 0, 0, 1]

// Where a point on the ball goes when it's turned.
function turnPoint([x, y, z, w]: Turn, [px, py, pz]: number[]): number[] {
  const t = [2 * (y * pz - z * py), 2 * (z * px - x * pz), 2 * (x * py - y * px)]
  return [px + w * t[0] + y * t[2] - z * t[1], py + w * t[1] + z * t[0] - x * t[2], pz + w * t[2] + x * t[1] - y * t[0]]
}

const near = (actual: number[], expected: number[]) => actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 6))

// How the marble turns as it rolls, and the ribbon drawn on it (roll.ts).
describe('rolling', () => {
  // The bottom is what holds the board; the top goes the way the marble goes.
  it('carries the top of the marble the way it rolls, a quarter turn for a quarter of its girth', () => {
    const quarter = (Math.PI / 2) * RADIUS
    near(turnPoint(rolled(UPRIGHT, quarter, 0, RADIUS), [0, 0, 1]), [1, 0, 0])
    near(turnPoint(rolled(UPRIGHT, 0, quarter, RADIUS), [0, 0, 1]), [0, 1, 0])
    near(turnPoint(rolled(UPRIGHT, -quarter, 0, RADIUS), [0, 0, 1]), [-1, 0, 0])
  })

  it('comes back as it was after a whole turn, and by rolling back', () => {
    const whole = rolled(REST, 2 * Math.PI * RADIUS, 0, RADIUS)
    near(turnPoint(whole, [0.6, 0, 0.8]), turnPoint(REST, [0.6, 0, 0.8]))
    near([...rolled(rolled(REST, 0.3, -0.2, RADIUS), -0.3, 0.2, RADIUS)], [...REST])
  })

  it('stays put when the marble does, and a true turn over a long run', () => {
    expect(rolled(REST, 0, 0, RADIUS)).toBe(REST)
    let turn = REST
    for (let i = 0; i < 20000; i++) turn = rolled(turn, 0.05 * Math.sin(i), 0.05 * Math.cos(i * 0.7), RADIUS)
    expect(Math.hypot(...turn)).toBeCloseTo(1, 9)
  })
})

describe('the ribbon', () => {
  // A spread of ways round, every one of them reached by rolling.
  const turns = Array.from({ length: 60 }).map((_, i) => rolled(rolled(REST, i * 0.05, 0, RADIUS), 0, i * 0.031, RADIUS))

  it('always shows on the near side, inside the marble, and on the far side too', () => {
    for (const turn of turns) {
      for (const side of [1, -1] as const) {
        const shapes = ribbonShapes(turn, side)
        expect(shapes.length).toBeGreaterThan(0)
        for (const shape of shapes) {
          expect(shape.length % 2).toBe(0)
          for (let i = 0; i < shape.length; i += 2) expect(Math.hypot(shape[i], shape[i + 1])).toBeLessThanOrEqual(1.000001)
        }
      }
    }
  })

  // Rolled along itself, a plain band would look still.
  it('changes on the near side whichever way the marble rolls', () => {
    for (let a = 0; a < 12; a++) {
      const angle = (a / 12) * 2 * Math.PI
      expect(ribbonPath(rolled(REST, 0.06 * Math.cos(angle), 0.06 * Math.sin(angle), RADIUS), 1)).not.toBe(ribbonPath(REST, 1))
    }
  })

  it('is a closed path', () => {
    expect(ribbonPath(REST, 1)).toMatch(/^(M[-\d. ]+(L[-\d. ]+)+Z)+$/)
  })
})
