import { type Rotation, turnedBy, unitRotation } from '../rotation'

// How a marble is turned, and the ribbon round its glass seen from above (Jay, 2026-12-22: "Does the marble actually
// look like it's rolling?"). The marble's own light stays put, since the lamp doesn't move; what rolls is the ribbon,
// which comes over the top the way the marble is going and round the back. Pure, and the same for a board's canvas
// (Skia) and plain screens (SVG). x is right, y is down and z is toward the eye.

export type Turn = Rotation

/** How a marble sits before it has rolled: the ribbon in an S down its face */
export const REST: Turn = unitRotation(0.4572, 0.5579, -0.3279, 0.6101)

/** `turn` after rolling by dx, dy without slipping, for a marble of `radius` in the same units */
export function rolled(turn: Turn, dx: number, dy: number, radius: number): Turn {
  'worklet'
  // It turns about the level line across its path, so its top goes the way it's going.
  return turnedBy(turn, [-dy / radius, dx / radius, 0])
}

// The ribbon runs along a tennis ball's seam, so whichever way the marble rolls something crosses its face (a plain band
// would look still when rolled along itself).
const SAMPLES = 60
const HALF_WIDTH = 0.21
const A = 0.72
const B = 1 - A
const C = 2 * Math.sqrt(A * B)

type Point = [number, number, number]

const seam = (t: number): Point => [A * Math.cos(t) + B * Math.cos(3 * t), A * Math.sin(t) - B * Math.sin(3 * t), C * Math.sin(2 * t)]

function unit([x, y, z]: Point): Point {
  const length = Math.hypot(x, y, z)
  return [x / length, y / length, z / length]
}

// Each sample's two edges on the ball, one after the other: lx, ly, lz, rx, ry, rz.
const EDGES: number[] = Array.from({ length: SAMPLES }).flatMap((_, i) => {
  const t = (i / SAMPLES) * 2 * Math.PI
  const p = seam(t)
  const ahead = seam(t + 0.001)
  const along: Point = [ahead[0] - p[0], ahead[1] - p[1], ahead[2] - p[2]]
  const across = unit([p[1] * along[2] - p[2] * along[1], p[2] * along[0] - p[0] * along[2], p[0] * along[1] - p[1] * along[0]])
  const edge = (side: number) => p.map((v, k) => v * Math.cos(HALF_WIDTH) + across[k] * side * Math.sin(HALF_WIDTH))
  return [...edge(1), ...edge(-1)]
})

/**
 * The ribbon's outlines on the side of the ball facing the eye (`side` 1) or away from it (-1), in marble radii round
 * its middle: each is x, y, x, y and so on.
 */
export function ribbonShapes(turn: Turn, side: 1 | -1): number[][] {
  'worklet'
  const [qx, qy, qz, qw] = turn
  const xy: number[] = []
  const facing: boolean[] = []
  for (let i = 0; i < SAMPLES * 2; i++) {
    const vx = EDGES[i * 3]
    const vy = EDGES[i * 3 + 1]
    const vz = EDGES[i * 3 + 2]
    const tx = 2 * (qy * vz - qz * vy)
    const ty = 2 * (qz * vx - qx * vz)
    const tz = 2 * (qx * vy - qy * vx)
    const x = vx + qw * tx + qy * tz - qz * ty
    const y = vy + qw * ty + qz * tx - qx * tz
    const z = vz + qw * tz + qx * ty - qy * tx
    const seen = z * side > 0
    // Past the ball's edge it's out of sight: what's left of the ribbon ends on the edge.
    const reach = seen ? 1 : 1 / Math.max(0.001, Math.sqrt(x * x + y * y))
    xy.push(x * reach, y * reach)
    facing.push(seen)
  }

  const inSight = (i: number) => {
    const a = (i % SAMPLES) * 2
    const b = ((i + 1) % SAMPLES) * 2
    return facing[a] || facing[a + 1] || facing[b] || facing[b + 1]
  }
  // The seam goes all the way round the ball, so there's always somewhere out of sight to start from.
  let first = 0
  while (first < SAMPLES && inSight(first)) first++

  const shapes: number[][] = []
  let i = 1
  while (i <= SAMPLES) {
    if (!inSight(first + i)) {
      i++
      continue
    }
    const from = i
    while (i <= SAMPLES && inSight(first + i)) i++
    const shape: number[] = []
    for (let k = from; k <= i; k++) {
      const at = ((first + k) % SAMPLES) * 4
      shape.push(xy[at], xy[at + 1])
    }
    for (let k = i; k >= from; k--) {
      const at = ((first + k) % SAMPLES) * 4
      shape.push(xy[at + 2], xy[at + 3])
    }
    shapes.push(shape)
  }
  return shapes
}

/** The ribbon's outlines as an SVG path */
export function ribbonPath(turn: Turn, side: 1 | -1): string {
  'worklet'
  let d = ''
  for (const shape of ribbonShapes(turn, side)) {
    for (let i = 0; i < shape.length; i += 2) d += `${i === 0 ? 'M' : 'L'}${shape[i].toFixed(3)} ${shape[i + 1].toFixed(3)}`
    d += 'Z'
  }
  return d
}
