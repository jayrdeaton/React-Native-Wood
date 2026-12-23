import { configureStore } from '@reduxjs/toolkit'
import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { useSharedValue } from 'react-native-reanimated'
import { Provider } from 'react-redux'

import { mockSet, mockSettings } from '../__mocks__/rific-auto-paper'
import { Marble, marbleIcon, registerGrains, REST, ribbonPath, rolled, selectGrain, stainFor, TABLE_BLUR_TINT, TableRoot, Tabletop, woodReducer, WoodSettings } from '../index'
import { GRAINS } from './woods'

registerGrains(GRAINS, 'weathered')

const styleOf = (element: Element) => JSON.parse(element.getAttribute('data-style') ?? '{}')

function renderWithWood(ui: ReactNode) {
  const store = configureStore({ reducer: { wood: woodReducer } })
  return { store, ...render(<Provider store={store}>{ui}</Provider>) }
}

describe('Marble', () => {
  it('has its own gradients, so two on a web page never share one', () => {
    const { container } = render(
      <>
        <Marble size={40} color='#2196f3' />
        <Marble size={40} color='#f44336' />
      </>
    )
    const ids = [...container.querySelectorAll('radialGradient')].map(({ id }) => id)
    expect(ids).toHaveLength(10)
    expect(new Set(ids).size).toBe(10)
    for (const filled of container.querySelectorAll('[fill^="url("]')) expect(ids).toContain(/#(.*)\)/.exec(filled.getAttribute('fill') as string)?.[1])
  })

  it('rolls when given a turn', () => {
    const turn = rolled(REST, 1, 0, 1)
    function Rolling() {
      return <Marble size={40} color='#2196f3' turn={useSharedValue(turn)} />
    }
    expect(render(<Rolling />).container.querySelectorAll('path')).toHaveLength(2)
    expect(ribbonPath(turn, 1)).not.toBe(ribbonPath(REST, 1))
  })
})

describe('marbleIcon', () => {
  it("lays player 1's marbles on the picture for the theme", () => {
    const Icon = marbleIcon({ light: 1, dark: 2 }, [{ x: 0.5, y: 0.25, size: 0.2 }])
    const { container, rerender } = render(<Icon size={100} p1Color='#2196f3' dark={false} />)
    expect(container.querySelector('img')?.getAttribute('data-source')).toBe('1')
    expect(styleOf(container.querySelector('svg')?.parentElement?.parentElement as Element)).toMatchObject({ left: 40, top: 15 })
    rerender(<Icon size={100} p1Color='#2196f3' dark />)
    expect(container.querySelector('img')?.getAttribute('data-source')).toBe('2')
  })
})

describe('the wood picker', () => {
  it("offers the app's woods in player 1's stain, and picking one changes the table", () => {
    const { store, container } = renderWithWood(
      <>
        <Tabletop />
        <WoodSettings />
      </>
    )
    const table = () => container.querySelector('img')?.getAttribute('data-source')
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('aria-label'))).toEqual(GRAINS.map(({ label }) => label))
    expect(screen.getByLabelText('Weathered').getAttribute('aria-checked')).toBe('true')
    expect(container.innerHTML).toContain(stainFor('#2196f3', false))
    expect(table()).toBe('1')

    fireEvent.click(screen.getByLabelText('Mossy'))
    expect(selectGrain(store.getState())).toBe('mossy')
    expect(screen.getByLabelText('Mossy').getAttribute('aria-checked')).toBe('true')
    expect(table()).toBe('5')
  })
})

describe('TableRoot', () => {
  it('makes cards solid enough to read over the table, once', () => {
    render(<TableRoot>hello</TableRoot>)
    expect(mockSet).toHaveBeenCalledWith({ blurTint: TABLE_BLUR_TINT })
    mockSet.mockClear()
    mockSettings.blurTint = TABLE_BLUR_TINT as number
    render(<TableRoot>again</TableRoot>)
    expect(mockSet).not.toHaveBeenCalled()
  })
})
