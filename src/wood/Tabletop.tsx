import { useAutoPaperTheme } from '@rific/auto-paper'
import { useId, useMemo } from 'react'
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native'
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg'

import { grainOf } from './grains'
import { tableBoards, tableCoat } from './table'
import { useGrain } from './woodSlice'

// The wooden table behind the whole app (for a pack's `Backdrop`, @tastic/shell): the shell draws it once, under every screen, and makes
// the screens see-through. A toy that's an object sits on it, so its play screen paints no background either; one that's
// a board all over covers it with its own floor. Its wood is the one picked in Settings,
// its stain player 1's.
export function Tabletop() {
  const { colors, dark } = useAutoPaperTheme()
  const [grain] = useGrain()
  const { width, height } = useWindowDimensions()
  const wood = grainOf(grain)
  const boards = useMemo(() => tableBoards(width, height), [width, height])
  const { color, coat, under } = useMemo(() => tableCoat(wood, colors.primary, dark), [wood, colors.primary, dark])
  const vignette = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <View style={[styles.table, { backgroundColor: color }]} pointerEvents='none' accessible={false} aria-hidden>
      {boards.map(({ left, width: across, photo, shade }) => (
        <View key={left} style={[styles.board, { left, width: across, backgroundColor: under }]}>
          <Image source={wood.photo} resizeMode='stretch' fadeDuration={0} accessible={false} style={[styles.photo, { left: photo.left, width: photo.width, height: photo.height, transform: [{ scaleX: photo.flipX ? -1 : 1 }, { scaleY: photo.flipY ? -1 : 1 }] }]} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: coat }]} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0, 0, 0, ${shade})` }]} />
          <View style={styles.gap} />
          <View style={styles.lit} />
        </View>
      ))}
      {/* Keyed on the window: react-native-svg keeps painting at the old size after a resize on iOS (CardTastic's felt). */}
      <Svg key={`${width}x${height}`} style={StyleSheet.absoluteFill} width='100%' height='100%'>
        <Defs>
          <RadialGradient id={vignette} cx='50%' cy='46%' rx='78%' ry='72%'>
            <Stop offset='45%' stopColor='#000000' stopOpacity={0} />
            <Stop offset='100%' stopColor='#000000' stopOpacity={0.42} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width='100%' height='100%' fill={`url(#${vignette})`} />
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  board: { bottom: 0, overflow: 'hidden', position: 'absolute', top: 0 },
  // The gap between two boards, and the light on the edge past it
  gap: { backgroundColor: 'rgba(0, 0, 0, 0.6)', bottom: 0, left: 0, position: 'absolute', top: 0, width: 1.5 },
  lit: { backgroundColor: 'rgba(255, 255, 255, 0.07)', bottom: 0, left: 1.5, position: 'absolute', top: 0, width: 1 },
  photo: { position: 'absolute', top: 0 },
  table: { ...StyleSheet.absoluteFill, overflow: 'hidden' }
})
