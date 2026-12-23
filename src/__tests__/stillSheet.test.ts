import { marbleLook } from '../marble/look'
import { ribbonPath } from '../marble/roll'
import { MARBLE_REACH, marbleCuts, SHADOW_REACH, shadowCuts, shadowRadius, STILL_TURNS, stillSheet } from '../skia/stillSheet'

const at = (color: string, turn?: number, x = 0, y = 0) => ({ x, y, color, turn })

// The one picture a board's still marbles are cut from (stillSheet.ts).
describe('the sheet of still marbles', () => {
  it('has each color once, the same sheet whatever order they come in', () => {
    const sheet = stillSheet([at('#f00'), at('#00f'), at('#f00')], 30)
    expect(sheet.colors).toEqual(['#00f', '#f00'])
    expect(stillSheet([at('#00f'), at('#f00')], 30)).toEqual(sheet)
  })

  it('keeps every marble and the shadow inside its own square', () => {
    for (const radius of [4, 13.3, 40, 160]) {
      const sheet = stillSheet([at('#f00')], radius)
      expect(sheet.radius * MARBLE_REACH * 2).toBeLessThanOrEqual(sheet.cell - 2)
      expect(shadowRadius(sheet) * SHADOW_REACH * 2).toBeLessThanOrEqual(sheet.cell - 2)
    }
    const { body, bounce, shine, shadow } = marbleLook('#f00')
    for (const glow of [bounce, shine]) expect(Math.hypot(glow.x, glow.y) + glow.r).toBeLessThanOrEqual(MARBLE_REACH)
    expect(body.r).toBeGreaterThan(1)
    expect(Math.max(Math.abs(shadow.x), Math.abs(shadow.y)) + shadow.r).toBeLessThanOrEqual(SHADOW_REACH)
  })

  it('stays a sensible size for a marble too small, too big or not a number', () => {
    expect(stillSheet([at('#f00')], 0).radius).toBe(4)
    expect(stillSheet([at('#f00')], Number.NaN).radius).toBe(4)
    expect(stillSheet([at('#f00')], 5000).radius).toBe(160)
  })

  it("puts each marble's middle, and its shadow's, where the marble is, at the size asked for", () => {
    const marbles = [at('#f00', 0, 10, 20), at('#00f', 3, -5, 7)]
    const sheet = stillSheet(marbles, 24)
    for (const [cuts, drawn] of [
      [marbleCuts(sheet, marbles, 8), sheet.radius],
      [shadowCuts(sheet, marbles, 8), shadowRadius(sheet)]
    ] as const)
      cuts.forEach(({ from, to }, i) => {
        expect(to.x + (sheet.cell / 2) * to.scale).toBeCloseTo(marbles[i].x)
        expect(to.y + (sheet.cell / 2) * to.scale).toBeCloseTo(marbles[i].y)
        expect(drawn * to.scale).toBeCloseTo(8)
        expect(from.x + sheet.cell).toBeLessThanOrEqual(sheet.width)
        expect(from.y + sheet.cell).toBeLessThanOrEqual(sheet.height)
      })
  })

  it('takes any whole number for how a marble lies, and each way looks different', () => {
    const marbles = [-1, 0, STILL_TURNS.length, 1000].map((turn) => at('#f00', turn))
    const sheet = stillSheet(marbles, 24)
    const columns = marbleCuts(sheet, marbles, 24).map(({ from }) => from.x / sheet.cell)
    expect(columns).toEqual([STILL_TURNS.length - 1, 0, 0, 1000 % STILL_TURNS.length])
    expect(new Set(STILL_TURNS.map((turn) => ribbonPath(turn, 1))).size).toBe(STILL_TURNS.length)
  })
})
