import { ROLL_MAX_RATE, ROLL_MAX_VOLUME, ROLL_MIN_RATE, ROLL_SILENT_SPEED, rollRate, rollVolume } from '../marble/loudness'

const SPEED_CAP = 11

describe('the roll', () => {
  it('is silent at rest and just under the silent speed', () => {
    expect(rollVolume(0, SPEED_CAP)).toBe(0)
    expect(rollVolume(ROLL_SILENT_SPEED - 0.01, SPEED_CAP)).toBe(0)
    expect(rollVolume(Number.NaN, SPEED_CAP)).toBe(0)
  })

  it('gets louder with speed, up to its maximum at the speed cap and no further', () => {
    const slow = rollVolume(2, SPEED_CAP)
    const fast = rollVolume(8, SPEED_CAP)
    expect(slow).toBeGreaterThan(0)
    expect(fast).toBeGreaterThan(slow)
    expect(rollVolume(SPEED_CAP, SPEED_CAP)).toBeCloseTo(ROLL_MAX_VOLUME)
    expect(rollVolume(SPEED_CAP * 2, SPEED_CAP)).toBeCloseTo(ROLL_MAX_VOLUME)
  })

  it('rises in pitch from its slowest rate to its fastest, under iOS cap of 2', () => {
    expect(rollRate(0, SPEED_CAP)).toBe(ROLL_MIN_RATE)
    expect(rollRate(SPEED_CAP / 2, SPEED_CAP)).toBeCloseTo((ROLL_MIN_RATE + ROLL_MAX_RATE) / 2)
    expect(rollRate(SPEED_CAP * 3, SPEED_CAP)).toBe(ROLL_MAX_RATE)
    expect(ROLL_MAX_RATE).toBeLessThanOrEqual(2)
  })
})
