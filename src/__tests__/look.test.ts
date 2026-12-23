import { toOklab } from '../color'
import { marbleLook, stopOf } from '../marble/look'

const lightness = (color: string) => toOklab(color)?.[0] ?? Number.NaN

// The marble's look in a player's color (look.ts).
describe('marbleLook', () => {
  it('has a ribbon that shows on every color: pale on most, dark on the pale ones', () => {
    for (const color of ['#2196f3', '#f44336', '#795548', '#9c27b0', '#009688', '#3f51b5', '#ffeb3b', '#cddc39', '#ffc107']) {
      expect([color, Math.abs(lightness(marbleLook(color).ribbon.color) - lightness(color)) > 0.22]).toEqual([color, true])
    }
    expect(lightness(marbleLook('#2196f3').ribbon.color)).toBeGreaterThan(lightness('#2196f3'))
    expect(lightness(marbleLook('#ffeb3b').ribbon.color)).toBeLessThan(lightness('#ffeb3b'))
  })

  it('gives every glow a stop for each color', () => {
    const look = marbleLook('#2196f3')
    for (const glow of [look.shadow, look.body, look.curve, look.shine, look.bounce]) expect(glow.stops).toHaveLength(glow.colors.length)
  })

  // Phones drop the transparency of a gradient's own colors, which made the marble black there (2026-12-22).
  it('never leaves transparency in a gradient stop, where a phone would lose it', () => {
    expect(stopOf('rgba(0, 0, 0, 0.55)')).toEqual({ stopColor: 'rgb(0, 0, 0)', stopOpacity: 0.55 })
    expect(stopOf('#2196f3')).toEqual({ stopColor: '#2196f3', stopOpacity: 1 })
    const look = marbleLook('#2196f3')
    for (const glow of [look.shadow, look.body, look.curve, look.shine, look.bounce]) for (const color of glow.colors) expect(stopOf(color).stopColor).not.toContain('rgba')
  })
})
