import { useAutoPaperTheme } from '@rific/auto-paper'
import type { DialogSurfaceProps } from '@tastic/hud/chrome'
import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Defs, Line, RadialGradient, Stop } from 'react-native-svg'

import { FRAME_WIDTH, SCREW_SIZE, screwInset } from './fittings'
import { BRASS } from './palette'
import { WoodenFrame } from './WoodenFrame'

// Every dialog, for a pack's `DialogSurface` (@tastic/shell; Jay, 2026-12-23: "suit the wooden and natural esthetic better"): plain
// paper in a wooden frame (WoodenFrame), screwed together at the corners. The words stay on plain paper: over grain the small print
// couldn't be read, so Jay passed on whole wooden cards the day before. Plain Views and a little SVG, since Home doesn't
// load Skia on the web. Lit from the top left, as everything is.

// Each screw as whoever put it in left it.
const SCREWS = [
  { corner: { top: 0, left: 0 }, turned: 24 },
  { corner: { top: 0, right: 0 }, turned: 118 },
  { corner: { bottom: 0, right: 0 }, turned: 62 },
  { corner: { bottom: 0, left: 0 }, turned: 161 }
] as const

function Screw({ turned }: { turned: number }) {
  // Gradients are found by id, page-wide on the web.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <Svg width={SCREW_SIZE + 2} height={SCREW_SIZE + 2} viewBox='-1.25 -1.25 2.5 2.5'>
      <Defs>
        <RadialGradient id={id} gradientUnits='userSpaceOnUse' cx={-0.35} cy={-0.4} r={1.5}>
          <Stop offset={0} stopColor={BRASS.brassShine} />
          <Stop offset={0.3} stopColor={BRASS.brassLight} />
          <Stop offset={0.65} stopColor={BRASS.brass} />
          <Stop offset={1} stopColor={BRASS.brassDark} />
        </RadialGradient>
      </Defs>
      <Circle cx={0.12} cy={0.18} r={1.07} fill='#000000' fillOpacity={0.5} />
      <Circle r={1} fill={`url(#${id})`} />
      <Line x1={-0.8} x2={0.8} y1={0} y2={0} stroke='#4A2E08' strokeWidth={0.3} transform={`rotate(${turned})`} />
    </Svg>
  )
}

export function FramedPaper({ radius }: DialogSurfaceProps) {
  const { colors, dark } = useAutoPaperTheme()
  const inset = screwInset(radius) - SCREW_SIZE / 2 - 1
  return (
    <WoodenFrame radius={radius} width={FRAME_WIDTH} paper={colors.surface} dark={dark}>
      {SCREWS.map(({ corner, turned }) => (
        <View key={turned} style={[styles.screw, corner, { margin: inset }]}>
          <Screw turned={turned} />
        </View>
      ))}
    </WoodenFrame>
  )
}

const styles = StyleSheet.create({
  screw: { position: 'absolute' }
})
