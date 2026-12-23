// How a rolling marble's speed becomes sound, for any game with one. Pure, so the mapping is tested apart from the players.

// Below this speed (cells/s) the roll is silent: a marble at rest makes no sound.
export const ROLL_SILENT_SPEED = 0.15
// The roll at the speed cap, so the knocks and the bumper stay on top of it.
export const ROLL_MAX_VOLUME = 0.75
// The roll's playback rate from rest to the speed cap: faster rolling is a faster, higher rumble. Under
// iOS's 2.0 cap.
export const ROLL_MIN_RATE = 0.8
export const ROLL_MAX_RATE = 1.6

const unit = (v: number) => Math.min(1, Math.max(0, v))

export function rollVolume(speed: number, speedCap: number): number {
  if (!(speed >= ROLL_SILENT_SPEED)) return 0
  return ROLL_MAX_VOLUME * unit(speed / speedCap) ** 0.7
}

export function rollRate(speed: number, speedCap: number): number {
  return ROLL_MIN_RATE + (ROLL_MAX_RATE - ROLL_MIN_RATE) * unit(speed / speedCap)
}
