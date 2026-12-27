import { DIAL_SIZE, type DialFace, type DialFaceProps } from '@tastic/hud/chrome'
import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg'

import { DIAL, FRAME, GROOVE, grooveBright, KNOB } from './fittings'
import { INK } from './palette'

// A loadout's dials, for a pack's `dialFace` (@tastic/shell; Jay, 2026-12-23: "the dials for settings, to allow a custom version"), in place of
// hud's neon ring: a knob turned like the ones in the corners, set in a wooden plate with a groove cut in it for each option, the
// picked ones filled with the player's paint. The Players button's too, a groove a seat. In SVG, as the knobs are, so a loadout
// doesn't wait for Skia on the web. Lit from the top left, as everything is.

// Between two grooves, along their middle line: their round ends take a groove's width of it.
const GAP = 9

const point = (radius: number, degrees: number) => {
  const turned = (degrees * Math.PI) / 180
  return `${radius * Math.sin(turned)} ${-radius * Math.cos(turned)}`
}

/** Option `index`'s groove, clockwise from 6 o'clock as hud's ring goes: one alone runs all the way round */
export function groovePath(index: number, segments: number, radius: number = DIAL.groove): string {
  if (segments < 2) return `M ${point(radius, 0)} A ${radius} ${radius} 0 1 1 ${point(radius, 180)} A ${radius} ${radius} 0 1 1 ${point(radius, 360)}`
  const share = 360 / segments
  const gap = Math.min(share * 0.8, (GAP * 180) / (Math.PI * radius))
  const from = 180 + index * share + gap / 2
  const to = from + share - gap
  return `M ${point(radius, from)} A ${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${point(radius, to)}`
}

function WoodenFace({ segments, litIndices, size, accentColor }: DialFaceProps) {
  // Gradients are found by id, page-wide on the web.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const box = (2 * DIAL.plate * size) / DIAL_SIZE
  const grooves = Array.from({ length: Math.max(1, segments) }, (_, index) => groovePath(index, segments))
  const paint = grooveBright(accentColor)
  return (
    <View style={[styles.plate, { borderRadius: box / 2, height: box, width: box }]}>
      <Svg width={box} height={box} viewBox={`${-DIAL.plate} ${-DIAL.plate} ${2 * DIAL.plate} ${2 * DIAL.plate}`}>
        <Defs>
          <RadialGradient id={`${id}plate`} gradientUnits='userSpaceOnUse' cx={-11} cy={-14} r={46}>
            <Stop offset={0} stopColor='#B88654' />
            <Stop offset={0.5} stopColor={FRAME.light} />
            <Stop offset={1} stopColor='#5F3E22' />
          </RadialGradient>
          <RadialGradient id={`${id}knob`} gradientUnits='userSpaceOnUse' cx={-7} cy={-9} r={31}>
            <Stop offset={0} stopColor={KNOB.lit} />
            <Stop offset={0.5} stopColor={KNOB.middle} />
            <Stop offset={1} stopColor={KNOB.shade} />
          </RadialGradient>
        </Defs>
        <Circle r={DIAL.plate} fill={`url(#${id}plate)`} />
        <Circle r={DIAL.plate - 0.5} fill='none' stroke='#FFD9A8' strokeOpacity={0.3} strokeWidth={0.8} />
        {grooves.map((d, index) => (
          <Path key={index} d={d} fill='none' stroke={GROOVE} strokeWidth={DIAL.grooveWidth} strokeLinecap='round' />
        ))}
        {grooves.map((d, index) => (litIndices.includes(index) ? <Path key={index} d={d} fill='none' stroke={paint} strokeWidth={DIAL.paintWidth} strokeLinecap='round' /> : null))}
        {/* The knob, standing off the plate */}
        <Circle cx={0.6} cy={1.2} r={DIAL.knob + 0.6} fill='#000000' fillOpacity={0.4} />
        <Circle r={DIAL.knob} fill={`url(#${id}knob)`} />
        <Circle r={DIAL.knob - 0.5} fill='none' stroke='#FFD9A8' strokeOpacity={0.35} strokeWidth={0.8} />
        <Circle r={DIAL.knob - 3} fill='none' stroke='#1E1006' strokeOpacity={0.3} strokeWidth={0.7} />
      </Svg>
    </View>
  )
}

export const DIAL_FACE: DialFace = { Face: WoodenFace, iconColor: INK }

const styles = StyleSheet.create({
  // Never squeezed into the dial's own box, which it reaches past.
  plate: { boxShadow: '0.5px 1.5px 3px rgba(0, 0, 0, 0.45)', flexShrink: 0 }
})
