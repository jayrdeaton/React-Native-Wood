import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { FRAME } from './fittings'
import { GrainStrip } from './GrainStrip'
import { useGrain } from './woodSlice'

export interface WoodenFrameProps {
  // The outer corners' radius
  radius: number
  width: number
  paper: string
  // A painted line round the paper, inside the wood
  line?: string
  dark: boolean
  // On top of the wood: a dialog's screws
  children?: ReactNode
}

/**
 * Plain paper in a wooden frame, filling whatever it's in: a rail across the top and the bottom with their ends rounded off and
 * a side between them, the grain running along each. A dialog's (FramedPaper) and a menu's (menuSurface). Plain Views, since Home
 * doesn't load Skia on the web.
 */
export function WoodenFrame({ radius, width, paper, line, dark, children }: WoodenFrameProps) {
  const [grain] = useGrain()
  return (
    <View style={[StyleSheet.absoluteFill, styles.wood, { backgroundColor: dark ? FRAME.dark : FRAME.light, borderRadius: radius }]}>
      <GrainStrip grain={grain} style={[styles.rail, styles.top, { height: radius }]} />
      <GrainStrip grain={grain} style={[styles.rail, styles.bottom, styles.turnedOver, { height: radius }]} />
      <GrainStrip grain={grain} upright style={[styles.side, styles.left, { bottom: radius, top: radius, width }]} />
      <GrainStrip grain={grain} upright style={[styles.side, styles.right, styles.turnedOver, { bottom: radius, top: radius, width }]} />
      <View style={[StyleSheet.absoluteFill, styles.edge, { borderRadius: radius }]} />
      <View style={[styles.paper, { backgroundColor: paper, borderRadius: Math.max(0, radius - width), bottom: width, left: width, right: width, top: width }, line ? [styles.line, { borderColor: line }] : null]} />
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  bottom: { bottom: 0 },
  // The board's rounded-over edge: the light along its top and left, shade along the other two.
  edge: { boxShadow: 'inset 1px 1.5px 0.5px rgba(255, 224, 176, 0.55), inset -1px -2px 1.5px rgba(0, 0, 0, 0.45)' },
  left: { left: 0 },
  line: { borderWidth: 1.5 },
  // Let into the wood: shaded by the edge nearest the light, whose far side catches it.
  paper: { boxShadow: 'inset 1px 1.5px 3px rgba(0, 0, 0, 0.4), 0.5px 1px 0.5px rgba(255, 224, 176, 0.5)', position: 'absolute' },
  rail: { left: 0, position: 'absolute', right: 0 },
  right: { right: 0 },
  // A dark line where it meets the rails.
  side: { borderBottomWidth: 1, borderColor: 'rgba(30, 16, 6, 0.6)', borderTopWidth: 1, position: 'absolute' },
  top: { top: 0 },
  // The same photo end for end, so opposite sides don't match.
  turnedOver: { transform: [{ rotate: '180deg' }] },
  wood: { overflow: 'hidden' }
})
