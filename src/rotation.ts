// Turning things in three dimensions, for the marble's ribbon (marble/roll.ts) and anything else a game turns. A Rotation is a unit quaternion: x, y, z, w. Angles are radians, a vector's length the angle it turns
// by and its direction the line it turns about. All of it runs on the UI thread too.

export type Vec3 = readonly [number, number, number]
export type Rotation = readonly [number, number, number, number]

/** Not turned at all */
export const UNTURNED: Rotation = [0, 0, 0, 1]

export const RAD = Math.PI / 180

export function dot(a: Vec3, b: Vec3): number {
  'worklet'
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  'worklet'
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

export function scaled(v: Vec3, by: number): Vec3 {
  'worklet'
  return [v[0] * by, v[1] * by, v[2] * by]
}

export function sum(a: Vec3, b: Vec3): Vec3 {
  'worklet'
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

export function sizeOf(v: Vec3): number {
  'worklet'
  return Math.sqrt(dot(v, v))
}

/** `v` a unit long */
export function unit(v: Vec3): Vec3 {
  'worklet'
  return scaled(v, 1 / sizeOf(v))
}

// Kept a unit long, or rounding would slowly squash what's turned over a long run.
export function unitRotation(x: number, y: number, z: number, w: number): Rotation {
  'worklet'
  const size = Math.sqrt(x * x + y * y + z * z + w * w)
  return [x / size, y / size, z / size, w / size]
}

/** `rotation`, then turned by `by` about a line that stays put */
export function turnedBy(rotation: Rotation, by: Vec3): Rotation {
  'worklet'
  const angle = sizeOf(by)
  if (angle === 0) return rotation
  const s = Math.sin(angle / 2) / angle
  const [ax, ay, az] = scaled(by, s)
  const aw = Math.cos(angle / 2)
  const [bx, by_, bz, bw] = rotation
  return unitRotation(aw * bx + ax * bw + ay * bz - az * by_, aw * by_ - ax * bz + ay * bw + az * bx, aw * bz + ax * by_ - ay * bx + az * bw, aw * bw - ax * bx - ay * by_ - az * bz)
}

/** Where `v` points once it's turned */
export function rotate(rotation: Rotation, v: Vec3): Vec3 {
  'worklet'
  const q: Vec3 = [rotation[0], rotation[1], rotation[2]]
  const t = scaled(cross(q, v), 2)
  return sum(sum(v, scaled(t, rotation[3])), cross(q, t))
}

/** The other way: what turning takes to `v` */
export function unrotate(rotation: Rotation, v: Vec3): Vec3 {
  'worklet'
  return rotate([-rotation[0], -rotation[1], -rotation[2], rotation[3]], v)
}

/** Part of the way from one to the other, by the short way round */
export function between(from: Rotation, to: Rotation, share: number): Rotation {
  'worklet'
  const near = from[0] * to[0] + from[1] * to[1] + from[2] * to[2] + from[3] * to[3] < 0 ? -1 : 1
  const at = (i: 0 | 1 | 2 | 3) => from[i] * (1 - share) + to[i] * near * share
  return unitRotation(at(0), at(1), at(2), at(3))
}
