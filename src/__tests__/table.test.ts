import { toOklab, toRgb } from '../color'
import { INK, INK_CRITICAL, INK_LOW } from '../wood/palette'
import { grainMatrix, stainFor, tableFor } from '../wood/stain'
import { tableBoards, tableCoat } from '../wood/table'
import { GRAINS } from './woods'

const PLAYERS = ['#2196f3', '#f44336', '#4caf50', '#ffc107', '#9c27b0', '#009688', '#e91e63', '#795548', '#ffeb3b', '#3f51b5', '#cddc39', '#ff9800']
const lightness = (color: string) => (toOklab(color) as [number, number, number])[0]
const luminance = (rgb: number[]) => rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)

describe('the table under the toys', () => {
  it('covers any window with boards, no gap between them and no photo falling short of one', () => {
    for (const [width, height] of [
      [320, 568],
      [402, 874],
      [874, 402],
      [1024, 1366],
      [1440, 900],
      [2560, 1300]
    ]) {
      const boards = tableBoards(width, height)
      expect(boards[0].left).toBe(0)
      boards.forEach((board, i) => {
        expect(board.left + board.width).toBe(boards[i + 1]?.left ?? width)
        expect(board.photo.left).toBeLessThanOrEqual(0)
        expect(board.photo.left + board.photo.width).toBeGreaterThanOrEqual(board.width - 1e-6)
        expect(board.photo.height).toBeGreaterThanOrEqual(height - 1e-6)
      })
    }
    expect(tableBoards(0, 0)).toEqual([])
  })

  // Two boards beside each other once showed the same knots, mirrored.
  it("never shows a knot beside itself: neighbors are end for end, and a phone's outer two share no part of the photo", () => {
    const boards = tableBoards(402, 874)
    expect(boards).toHaveLength(3)
    boards.slice(1).forEach(({ photo }, i) => expect(photo.flipY).not.toBe(boards[i].photo.flipY))
    const [first, last] = [boards[0], boards[2]].map(({ width, photo }) => (photo.flipX ? photo.width + photo.left - width : -photo.left)).sort((x, y) => x - y)
    expect(last - first).toBeGreaterThanOrEqual(boards[0].width)
  })

  // A board mustn't melt into the table it sits on.
  it("is lighter than a board's floor in light mode and darker in dark mode", () => {
    for (const color of PLAYERS) {
      expect(lightness(tableFor(color, false)) - lightness(stainFor(color, false))).toBeGreaterThan(0.05)
      expect(lightness(stainFor(color, true)) - lightness(tableFor(color, true))).toBeGreaterThan(0.05)
    }
  })

  it('keeps a clock running low as readable as the rest', () => {
    for (const dark of [false, true]) for (const player of PLAYERS) for (const ink of [INK_LOW, INK_CRITICAL]) expect((luminance(toRgb(ink) as number[]) + 0.05) / (luminance(toRgb(tableFor(player, dark)) as number[]) + 0.05)).toBeGreaterThan(4.5)
  })

  // Some games run their floor under the numbers, right up to the window's edges.
  it("leaves a board's floor as easy to read on, whoever's it is and whatever the wood", () => {
    const over = (ink: string, rgb: number[]) => (luminance(toRgb(ink) as number[]) + 0.05) / (luminance(rgb) + 0.05)
    for (const dark of [false, true])
      for (const player of PLAYERS) {
        const floor = stainFor(player, dark)
        for (const ink of [INK_LOW, INK_CRITICAL]) expect(over(ink, toRgb(floor) as number[])).toBeGreaterThan(4.5)
        for (const grain of GRAINS) {
          const paint = grainMatrix(grain, floor)
          const gray = Math.min(1, grain.middle + grain.spread)
          const palest = [0, 5, 10].map((row) => (paint[row] + paint[row + 1] + paint[row + 2]) * gray + paint[row + 4])
          expect(over(INK, palest)).toBeGreaterThan(4.5)
        }
      }
  })

  it("comes out the table's own color through every wood's coat, dark enough to read words on at its palest", () => {
    const ink = luminance(toRgb(INK) as number[])
    for (const dark of [false, true])
      for (const player of PLAYERS)
        for (const grain of GRAINS) {
          const { color, coat } = tableCoat(grain, player, dark)
          const [r, g, b, alpha] = (coat.match(/[\d.]+/g) as string[]).map(Number)
          const through = (gray: number) => [r, g, b].map((channel) => (channel / 255) * alpha + gray * (1 - alpha))
          through(grain.middle).forEach((channel, i) => expect(Math.abs(channel - (toRgb(color) as number[])[i])).toBeLessThan(0.01))
          const palest = luminance(through(Math.min(1, grain.middle + grain.spread)))
          expect((ink + 0.05) / (palest + 0.05)).toBeGreaterThan(4.5)
        }
  })
})
