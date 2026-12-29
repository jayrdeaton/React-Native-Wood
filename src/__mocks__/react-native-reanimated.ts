import { type ComponentType, createElement } from 'react'

// Values read once, on this thread: what a frame draws, without the frames. Skia tells a shared value by this flag.
const shared = <T>(value: T) => ({ value, get: () => value, set: () => undefined, _isReanimatedSharedValue: true })

export const useSharedValue = shared
export const useDerivedValue = <T>(worklet: () => T) => shared(worklet())
export const useAnimatedProps = <T>(worklet: () => T) => worklet()
export const withTiming = <T>(value: T) => value
export const Easing = { linear: (t: number) => t }
export const isSharedValue = (value: unknown) => Boolean((value as { _isReanimatedSharedValue?: boolean } | null)?._isReanimatedSharedValue)

export default {
  createAnimatedComponent:
    (component: ComponentType<object>) =>
    ({ animatedProps, ...props }: { animatedProps?: object }) =>
      createElement(component, { ...props, ...animatedProps })
}
