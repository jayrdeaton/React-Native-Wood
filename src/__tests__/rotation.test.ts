import { between, cross, dot, RAD, rotate, sizeOf, turnedBy, unit, unrotate, UNTURNED, type Vec3 } from '../rotation'

const near = (actual: readonly number[], expected: readonly number[]) => actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 9))

describe('turning in three dimensions', () => {
  it('turns by the right hand: x to y about z, y to z about x, z to x about y', () => {
    near(rotate(turnedBy(UNTURNED, [0, 0, 90 * RAD]), [1, 0, 0]), [0, 1, 0])
    near(rotate(turnedBy(UNTURNED, [90 * RAD, 0, 0]), [0, 1, 0]), [0, 0, 1])
    near(rotate(turnedBy(UNTURNED, [0, 90 * RAD, 0]), [0, 0, 1]), [1, 0, 0])
  })

  it('turns about lines that stay put, one turn after another', () => {
    const tippedThenTurned = turnedBy(turnedBy(UNTURNED, [90 * RAD, 0, 0]), [0, 0, 90 * RAD])
    near(rotate(tippedThenTurned, [0, 1, 0]), [0, 0, 1])
    near(rotate(tippedThenTurned, [1, 0, 0]), [0, 1, 0])
  })

  it('undoes itself, and never stretches anything', () => {
    let rotation = UNTURNED
    for (let i = 0; i < 5000; i++) rotation = turnedBy(rotation, [Math.sin(i), Math.cos(i * 1.3), Math.sin(i * 0.7)])
    const v: Vec3 = [0.3, -1.2, 2]
    near(unrotate(rotation, rotate(rotation, v)), v)
    expect(sizeOf(rotate(rotation, v))).toBeCloseTo(sizeOf(v), 9)
  })

  it('goes part of the way by the short way round', () => {
    const quarter = turnedBy(UNTURNED, [0, 0, 90 * RAD])
    near(rotate(between(UNTURNED, quarter, 0.5), [1, 0, 0]), [Math.SQRT1_2, Math.SQRT1_2, 0])
    near(rotate(between(UNTURNED, [-quarter[0], -quarter[1], -quarter[2], -quarter[3]], 0.5), [1, 0, 0]), [Math.SQRT1_2, Math.SQRT1_2, 0])
  })

  it('crosses at right angles', () => {
    const [a, b] = [unit([1, 2, 3]), unit([-2, 1, 0.5])]
    expect(dot(cross(a, b), a)).toBeCloseTo(0, 9)
    expect(dot(cross(a, b), b)).toBeCloseTo(0, 9)
  })
})
