import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import { Icon, IconButton, type IconButtonProps } from 'react-native-paper'
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Stop } from 'react-native-svg'

import { KNOB } from './fittings'
import { BRASS, INK } from './palette'

// Round buttons for a pack's `buttons` (@tastic/shell), in place of Paper's: the ones in the corners of a screen (back,
// Settings, Pause, the trophy) are turned from wood with a thin brass rim, their icons pale in both themes, so they read on
// the table and on any board's floor, where the shell's gray circles looked borrowed (Jay, 2026-12-23: "and the icon buttons
// too"). Everything in a corner is drawn at 24. The little ones among a panel's rows are smaller and stay Paper's, as does one
// that can't be pressed.
export const CORNER_SIZE = 24
// What Paper leaves round an icon.
const PAD = 8

function Knob({ size }: { size: number }) {
  // Gradients are found by id, page-wide on the web.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <Svg width={size} height={size} viewBox='-1 -1 2 2'>
      <Defs>
        <RadialGradient id={`${id}wood`} gradientUnits='userSpaceOnUse' cx={-0.4} cy={-0.5} r={1.7}>
          <Stop offset={0} stopColor={KNOB.lit} />
          <Stop offset={0.5} stopColor={KNOB.middle} />
          <Stop offset={1} stopColor={KNOB.shade} />
        </RadialGradient>
        <LinearGradient id={`${id}rim`} gradientUnits='userSpaceOnUse' x1={-0.7} y1={-0.7} x2={0.7} y2={0.7}>
          <Stop offset={0} stopColor={BRASS.brassShine} />
          <Stop offset={0.3} stopColor={BRASS.brassLight} />
          <Stop offset={0.65} stopColor={BRASS.brass} />
          <Stop offset={1} stopColor={BRASS.brassDark} />
        </LinearGradient>
      </Defs>
      <Circle r={1} fill={`url(#${id}wood)`} />
      {/* The lathe's marks, each with the light on its far lip */}
      {[0.44, 0.6, 0.74].map((r) => (
        <Circle key={r} r={r} fill='none' stroke='#1E1006' strokeOpacity={0.3} strokeWidth={0.035} />
      ))}
      <Circle cx={0.02} cy={0.025} r={0.77} fill='none' stroke='#FFD9A8' strokeOpacity={0.22} strokeWidth={0.03} />
      <Circle r={0.86} fill='none' stroke='#1E1006' strokeOpacity={0.55} strokeWidth={0.07} />
      <Circle r={0.93} fill='none' stroke={`url(#${id}rim)`} strokeWidth={0.1} />
    </Svg>
  )
}

export function KnobButton({ icon, size = CORNER_SIZE, mode, style, ...props }: IconButtonProps) {
  if (size < CORNER_SIZE || mode || props.disabled) return <IconButton {...props} icon={icon} size={size} mode={mode} style={style} />
  return (
    <IconButton
      {...props}
      size={size}
      iconColor={INK}
      containerColor={KNOB.middle}
      rippleColor='rgba(255, 248, 236, 0.24)'
      style={[style, styles.shadow]}
      icon={({ color }) => (
        <View style={styles.icon}>
          <View style={[styles.knob, { height: size + PAD * 2, left: -PAD, top: -PAD, width: size + PAD * 2 }]}>
            <Knob size={size + PAD * 2} />
          </View>
          <Icon source={icon} size={size} color={color} />
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({
  icon: { pointerEvents: 'none' },
  knob: { position: 'absolute' },
  shadow: { boxShadow: '0.5px 2px 4px rgba(0, 0, 0, 0.55)' }
})
