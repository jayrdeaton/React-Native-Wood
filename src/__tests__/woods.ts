import type { Grain } from '../wood/grains'

// The five woods TiltTastic uses, their measured levels real and their photos stand-ins.
export const GRAINS: readonly Grain[] = [
  { id: 'weathered', label: 'Weathered', photo: 1, overlay: 11, middle: 0.3896, spread: 0.1857 },
  { id: 'old', label: 'Old', photo: 2, overlay: 12, middle: 0.437, spread: 0.1513 },
  { id: 'antique', label: 'Antique', photo: 3, overlay: 13, middle: 0.4144, spread: 0.1422 },
  { id: 'clean', label: 'Clean', photo: 4, overlay: 14, middle: 0.6428, spread: 0.0554 },
  { id: 'mossy', label: 'Mossy', photo: 5, overlay: 15, middle: 0.293, spread: 0.3065 }
]
