// The color math the wood and the marbles are worked out with (the marble's shading, the wood's stains), from whatever color a
// player picked. Takes #rgb and #rrggbb.

export type Triple = [number, number, number]

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

const toHex = (rgb: number[]) =>
  `#${rgb
    .map((v) =>
      Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`

/** A color's red, green and blue, 0 to 1, or null for one it can't read */
export function toRgb(color: string): Triple | null {
  const match = HEX.exec(color.trim())
  if (!match) return null
  const hex = match[1].length === 3 ? [...match[1]].map((c) => c + c).join('') : match[1]
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Triple
}

/** A color part of the way to another; one it can't read comes back as it is */
export function blend(color: string, toward: string, amount: number): string {
  const from = toRgb(color)
  const to = toRgb(toward)
  if (!from || !to) return color
  const t = Math.min(1, Math.max(0, amount))
  return toHex(from.map((c, i) => c + (to[i] - c) * t))
}

// OKLab, where equal steps look equally big: for colors that have to be as light as each other
// (https://bottosson.github.io/posts/oklab/).
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const fromLinear = (v: number) => (v <= 0.0031308 ? 12.92 * Math.max(0, v) : 1.055 * v ** (1 / 2.4) - 0.055)

/** A color as OKLab's lightness, green to red and blue to yellow, or null for one it can't read */
export function toOklab(color: string): Triple | null {
  const rgb = toRgb(color)
  if (!rgb) return null
  const [r, g, b] = rgb.map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}

/** The nearest #rrggbb to an OKLab color */
export function fromOklab([lightness, a, b]: Triple): string {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
  return toHex(rgb.map(fromLinear))
}
