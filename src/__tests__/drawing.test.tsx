/** @jest-environment node */
import { writeFileSync } from 'node:fs'

import type { ReactNode } from 'react'

type Skia = typeof import('@shopify/react-native-skia/lib/commonjs/headless')
type Drawn = typeof import('../skia')

const SIZE = 240
let skia: Skia
let drawn: Drawn

beforeAll(async () => {
  await jest.requireActual('@shopify/react-native-skia/lib/commonjs/web/LoadSkiaWeb').LoadSkiaWeb()
  skia = jest.requireActual('@shopify/react-native-skia/lib/commonjs/headless')
  drawn = jest.requireActual('../skia')
})

async function draw(ui: ReactNode, name?: string) {
  const image = await skia.drawOffscreen(skia.makeOffscreenSurface(SIZE, SIZE), ui)
  // DRAWINGS=<folder> keeps the pictures, to look at.
  if (process.env.DRAWINGS && name) writeFileSync(`${process.env.DRAWINGS}/${name}.png`, image.encodeToBytes())
  const pixels = image.readPixels() as Uint8Array
  return (x: number, y: number) => [...pixels.slice((Math.round(y) * SIZE + Math.round(x)) * 4, (Math.round(y) * SIZE + Math.round(x)) * 4 + 4)]
}

function farthest(a: (x: number, y: number) => number[], b: (x: number, y: number) => number[]) {
  let most = 0
  let total = 0
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const [p, q] = [a(x, y), b(x, y)]
      const off = Math.max(...p.map((v, i) => Math.abs(v - q[i])))
      most = Math.max(most, off)
      total += off
    }
  return { most, average: total / SIZE ** 2 }
}

const frame = (x: number, y: number, turn = drawn.STILL_TURNS[0]) => ({ value: { x, y, turn, scale: 1 }, _isReanimatedSharedValue: true }) as never

describe('still marbles', () => {
  it('look the same as the rolling marble at rest, in every color and every way they lie', async () => {
    const { Fill } = skia
    const { SkiaMarble, STILL_TURNS, StillMarbles } = drawn
    const marbles = STILL_TURNS.map((_, turn) => ({ x: 45 + (turn % 3) * 75, y: 60 + Math.floor(turn / 3) * 110, color: turn % 2 ? '#f44336' : '#ffeb3b', turn }))
    // Neither touches the next, so a shadow over a marble can't be a difference.
    const rolling = await draw(
      <>
        <Fill color='#96693F' />
        {marbles.map(({ x, y, color, turn }) => (
          <SkiaMarble key={turn} marble={frame(x, y, STILL_TURNS[turn])} color={color} radius={20} />
        ))}
      </>,
      'rolling'
    )
    const still = await draw(
      <>
        <Fill color='#96693F' />
        <StillMarbles marbles={marbles} radius={20} />
      </>,
      'still'
    )
    const { most, average } = farthest(rolling, still)
    expect(average).toBeLessThan(1)
    // Edges are smoothed twice, so a pixel along one is further off (67). A quarter of a pixel out of place gives 85.
    expect(most).toBeLessThan(80)
  })

  it("puts every shadow under every marble, even a neighbor's", async () => {
    const { StillMarbles } = drawn
    const alone = await draw(<StillMarbles marbles={[{ x: 140, y: 120, color: '#2196f3' }]} radius={30} />)
    const beside = await draw(
      <StillMarbles
        marbles={[
          { x: 140, y: 120, color: '#2196f3' },
          { x: 80, y: 120, color: '#2196f3' }
        ]}
        radius={30}
      />
    )
    // Inside the first marble, on the side the second one's shadow falls.
    expect(beside(120, 125)).toEqual(alone(120, 125))
  })

  it('set off from exactly where the still ones lay, over one sheet of every color', async () => {
    const { MovingMarbles, StillMarbles } = drawn
    const colors = ['#2196f3', '#f44336', '#ffeb3b']
    const marbles = [
      { x: 80, y: 90, color: '#2196f3', turn: 1 },
      { x: 130, y: 100, color: '#ffeb3b', turn: 4 }
    ]
    const still = await draw(<StillMarbles marbles={marbles} radius={30} colors={colors} />)
    const moving = await draw(<MovingMarbles marbles={marbles.map((marble) => ({ ...marble, to: { x: 200, y: 200 }, ms: 200, lift: 0.3 }))} radius={30} colors={colors} />, 'moving')
    expect(farthest(still, moving).most).toBe(0)
    expect(moving(80, 90)[3]).toBe(255)
  })

  it('draws nothing for none', async () => {
    const at = await draw(<drawn.StillMarbles marbles={[]} radius={20} />)
    expect(at(120, 120)[3]).toBe(0)
  })
})

describe('things made of wood', () => {
  it('has a black middle to a hollow and a bright top left to a rivet', async () => {
    const { Hollow, Rivet, Shadow } = drawn
    const at = await draw(
      <>
        <Shadow x={180} y={180} r={40} />
        <Hollow x={60} y={60} r={40} />
        <Rivet x={180} y={180} r={30} />
      </>,
      'wood'
    )
    expect(at(55, 55)).toEqual([0, 0, 0, 255])
    const light = ([r, g, b]: number[]) => r + g + b
    expect(light(at(170, 168))).toBeGreaterThan(light(at(198, 200)))
  })
})
