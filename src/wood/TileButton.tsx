import { useAutoPaperTheme } from '@rific/auto-paper'
import type { ComponentRef, Ref } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button, type ButtonProps } from 'react-native-paper'

import { BARE_TILE } from './fittings'
import { GrainStrip } from './GrainStrip'
import { useGrain } from './woodSlice'

// Buttons for a pack's `buttons` (@tastic/shell), in place of Paper's: a wooden tile, painted in the button's own color, or bare
// wood for the one that only gets out of the way (Paper's outlined: Cancel, Quit, Back). The label, its color, the taps and
// what a screen reader hears are all Paper's. A text button is words and stays them, and one that can't be pressed is Paper's.

// Paper takes animated styles too; nothing here has one.
type TileButtonProps = Omit<ButtonProps, 'style'> & { style?: StyleProp<ViewStyle>; ref?: Ref<ComponentRef<typeof View>> }

export function TileButton({ mode = 'text', buttonColor, textColor, style, ref, ...props }: TileButtonProps) {
  const { colors, dark } = useAutoPaperTheme()
  const [grain] = useGrain()
  const painted = mode === 'contained'
  if (props.disabled || !(painted || mode === 'outlined')) return <Button {...props} ref={ref} mode={mode} buttonColor={buttonColor} textColor={textColor} style={[mode !== 'text' && styles.corners, style]} />
  const color = painted ? (buttonColor ?? colors.primary) : dark ? BARE_TILE.dark : BARE_TILE.light
  return (
    <View ref={ref} style={[styles.corners, styles.shadow, style]}>
      <View style={[StyleSheet.absoluteFill, styles.corners, styles.tile, { backgroundColor: color }]} pointerEvents='none'>
        {/* Paint fills most of the grain. */}
        <GrainStrip grain={grain} style={[StyleSheet.absoluteFill, painted && styles.painted]} />
        <View style={[StyleSheet.absoluteFill, styles.corners, styles.edge]} />
      </View>
      <Button {...props} mode='text' textColor={textColor ?? (painted ? colors.onPrimary : colors.onSurface)} style={styles.corners} />
    </View>
  )
}

const styles = StyleSheet.create({
  corners: { borderRadius: 9 },
  // Sanded round: light along the top, the tile's own thickness along the bottom.
  edge: { boxShadow: 'inset 0 1.5px 0.5px rgba(255, 255, 255, 0.4), inset 0 -3px 0.5px rgba(0, 0, 0, 0.28)' },
  painted: { opacity: 0.45 },
  shadow: { boxShadow: '0.5px 2px 3px rgba(0, 0, 0, 0.4)' },
  tile: { overflow: 'hidden' }
})
