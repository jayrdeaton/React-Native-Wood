import { blend, toOklab } from '../color'

// A glass marble in the player's color with a pale ribbon round it (Jay, 2026-12-22: on real wood the
// flat one with its outline looked out of place), described once for the two ways it's drawn, a board's canvas (Skia)
// and plain screens (SVG). Everything is in marble radii, its middle at 0, 0. The light comes from the top left, as it
// does on the walls: glass is dark on the side it comes in by and glows on the far side, with a bright reflection where
// it lands. The light never moves; the ribbon (roll.ts) is what rolls.

export interface Glow {
  x: number
  y: number
  r: number
  colors: string[]
  stops: number[]
}

export interface MarbleLook {
  // On the wood under it, soft-edged
  shadow: Glow
  body: Glow
  // The ribbon on the near side, and what shows of it through the glass from the far side
  ribbon: { color: string; opacity: number; behind: number }
  // Over the ribbon, darkening it toward the edge as the ball curves away
  curve: Glow
  // Light caught along the edge, in place of an outline: what keeps a dark marble off a dark stain
  rim: { r: number; width: number; color: string }
  shine: Glow
  // The light coming back out on the far side
  bounce: Glow
}

const SEE_THROUGH = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/

/**
 * A glow's color as an SVG gradient's stop. On phones react-native-svg drops a stop's own transparency and reads only
 * `stopOpacity`, so a soft shadow written as rgba() came out solid black there, and right on the web.
 */
export function stopOf(color: string): { stopColor: string; stopOpacity: number } {
  const parts = SEE_THROUGH.exec(color)
  return parts ? { stopColor: `rgb(${parts[1]}, ${parts[2]}, ${parts[3]})`, stopOpacity: Number(parts[4]) } : { stopColor: color, stopOpacity: 1 }
}

// A color this light (yellow, lime, amber) has a dark ribbon: a pale one wouldn't show.
const PALE = 0.76

export function marbleLook(color: string): MarbleLook {
  const pale = (toOklab(color)?.[0] ?? 0) > PALE
  return {
    shadow: { x: 0.3, y: 0.4, r: 1.25, colors: ['rgba(0, 0, 0, 0.7)', 'rgba(0, 0, 0, 0.55)', 'rgba(0, 0, 0, 0)'], stops: [0, 0.55, 1] },
    body: { x: 0.3, y: 0.36, r: 1.45, colors: [blend(color, '#ffffff', 0.34), blend(color, '#ffffff', 0.06), blend(color, '#000000', 0.2), blend(color, '#000000', 0.55)], stops: [0, 0.35, 0.68, 1] },
    ribbon: { color: pale ? blend(color, '#000000', 0.62) : blend(color, '#ffffff', 0.86), opacity: 0.88, behind: 0.2 },
    curve: { x: 0.16, y: 0.2, r: 1.26, colors: ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.1)', 'rgba(0, 0, 0, 0.55)'], stops: [0, 0.6, 1] },
    rim: { r: 0.965, width: 0.07, color: 'rgba(255, 255, 255, 0.3)' },
    shine: { x: -0.36, y: -0.42, r: 0.36, colors: ['rgba(255, 255, 255, 1)', 'rgba(255, 255, 255, 0.85)', 'rgba(255, 255, 255, 0)'], stops: [0, 0.4, 1] },
    bounce: { x: 0.44, y: 0.5, r: 0.4, colors: ['rgba(255, 255, 255, 0.34)', 'rgba(255, 255, 255, 0)'], stops: [0, 1] }
  }
}
