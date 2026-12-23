import { grainOf, registerGrains } from '../wood/grains'
import { selectGrain, woodActions, woodReducer } from '../wood/woodSlice'
import { GRAINS } from './woods'

describe('before any wood is registered', () => {
  it('says what to do', () => {
    expect(() => grainOf('weathered')).toThrow(/registerGrains/)
    expect(() => registerGrains(GRAINS, 'marble')).toThrow(/marble/)
  })
})

// The wood picked in Settings (woodSlice.ts).
describe('the wood', () => {
  beforeAll(() => registerGrains(GRAINS, 'weathered'))

  it("starts on the app's default, and takes any of its woods", () => {
    expect(selectGrain({ wood: woodReducer(undefined, { type: 'init' }) })).toBe('weathered')
    for (const { id } of GRAINS) expect(selectGrain({ wood: woodReducer(undefined, woodActions.setGrain(id)) })).toBe(id)
  })

  it("reads a save it doesn't know as the default", () => {
    expect(selectGrain({})).toBe('weathered')
    expect(selectGrain({ wood: { grain: 'marble' } })).toBe('weathered')
    expect(grainOf('marble').id).toBe('weathered')
  })
})
