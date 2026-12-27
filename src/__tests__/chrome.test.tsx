import { configureStore } from '@reduxjs/toolkit'
import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Provider } from 'react-redux'

import { BARE_TILE, DIAL_FACE, FramedPaper, INK, KnobButton, MENU_SURFACE, registerGrains, TileButton, woodReducer } from '../index'
import { DIAL, GROOVE, grooveBright } from '../wood/fittings'
import { GRAINS } from './woods'

registerGrains(GRAINS, 'weathered')

const show = (ui: ReactNode) => render(<Provider store={configureStore({ reducer: { wood: woodReducer } })}>{ui}</Provider>).container

describe('a wooden tile', () => {
  it('is painted in its own color and still a button by its label', () => {
    const onPress = jest.fn()
    const drawn = show(
      <TileButton mode='contained' buttonColor='#123456' onPress={onPress}>
        Start
      </TileButton>
    )
    expect(drawn.innerHTML).toContain('#123456')
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('is bare wood when it only gets out of the way', () => {
    expect(show(<TileButton mode='outlined'>Quit</TileButton>).innerHTML).toContain(BARE_TILE.light)
  })

  it.each([
    ['words', { mode: 'text' as const }],
    ['a button that cannot be pressed', { mode: 'outlined' as const, disabled: true }]
  ])('leaves %s to Paper', (_, props) => {
    const drawn = show(<TileButton {...props}>Skip</TileButton>)
    expect(drawn.querySelector('img')).toBeNull()
    expect(drawn.querySelector('button')?.getAttribute('data-mode')).toBe(props.mode)
  })
})

describe('a turned knob', () => {
  it("is what a corner's button is, its icon pale, and still pressed by its name", () => {
    const onPress = jest.fn()
    const drawn = show(<KnobButton icon='pause' size={24} onPress={onPress} accessibilityLabel='Pause' />)
    expect(drawn.querySelector('svg')).not.toBeNull()
    expect(drawn.querySelector('i')?.getAttribute('data-color')).toBe(INK)
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it.each([
    ["the little buttons in a panel's rows", { size: 18 }],
    ['one that cannot be pressed', { disabled: true }]
  ])("isn't for %s", (_, props) => {
    expect(show(<KnobButton icon='restore' accessibilityLabel='Reset' {...props} />).querySelector('svg')).toBeNull()
  })
})

describe('the wooden frame', () => {
  it("screws a dialog together at its corners, in the picked wood's grain", () => {
    const drawn = show(<FramedPaper radius={28} />)
    expect(drawn.querySelectorAll('svg')).toHaveLength(4)
    expect([...drawn.querySelectorAll('img')].map((image) => image.getAttribute('data-source'))).toEqual(['11', '11', '11', '11'])
  })

  it("has no screws round a menu, and a line in the color of whoever's it is", () => {
    const { Surface } = MENU_SURFACE
    const drawn = show(<Surface radius={12} color='#f44336' dark />)
    expect(drawn.querySelectorAll('svg')).toHaveLength(0)
    expect(drawn.innerHTML).toContain('#f44336')
  })
})

describe('a wooden dial', () => {
  it('cuts a groove for every option and paints the picked ones', () => {
    const { Face, iconColor } = DIAL_FACE
    const props = { segments: 4, litIndices: [1, 2], size: 44, accentColor: '#2196f3' }
    const strokes = [...show(<Face {...(props as React.ComponentProps<typeof Face>)} />).querySelectorAll('path')].map((path) => path.getAttribute('stroke'))
    expect(strokes.filter((stroke) => stroke === GROOVE)).toHaveLength(4)
    expect(strokes.filter((stroke) => stroke === grooveBright('#2196f3'))).toHaveLength(2)
    expect(iconColor).toBe(INK)
    expect(DIAL.paintWidth).toBeLessThan(DIAL.grooveWidth)
  })
})
