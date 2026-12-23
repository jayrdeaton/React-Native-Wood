import { blend } from '../color'

// The marble's shading (color.ts): a colour blended toward another.
describe('blend', () => {
  it('blends #rrggbb and #rgb toward another colour', () => {
    expect(blend('#2196f3', '#ffffff', 0)).toBe('#2196f3')
    expect(blend('#2196f3', '#ffffff', 1)).toBe('#ffffff')
    expect(blend('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(blend('#f00', '#000', 0.5)).toBe('#800000')
    expect(blend('#2196F3', '#000000', 2)).toBe('#000000')
  })

  it('leaves a colour it cannot read as it is', () => {
    expect(blend('rgb(1, 2, 3)', '#ffffff', 0.5)).toBe('rgb(1, 2, 3)')
    expect(blend('#2196f3', 'white', 0.5)).toBe('#2196f3')
  })
})
