import { Image, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type GrainId, grainOf } from './grains'

// The see-through grain at one size whatever it's laid on, so it's as fine on a button as on a dialog's frame, where
// StainedWood's stretches to fit. Longer than any piece it's laid on, and cut from its middle.
const PHOTO = { long: 1400, deep: 260 }

/** A strip of a grain's light and dark, over whatever color is under it: along the strip, or up it when `upright` */
export function GrainStrip({ grain, upright = false, style }: { grain: GrainId; upright?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.strip, style]} pointerEvents='none'>
      <Image source={grainOf(grain).overlay} resizeMode='stretch' fadeDuration={0} style={[styles.photo, upright && styles.upright]} accessible={false} />
    </View>
  )
}

const styles = StyleSheet.create({
  photo: {
    height: PHOTO.deep,
    left: '50%',
    marginLeft: -PHOTO.long / 2,
    marginTop: -PHOTO.deep / 2,
    position: 'absolute',
    top: '50%',
    width: PHOTO.long
  },
  strip: { overflow: 'hidden' },
  upright: { transform: [{ rotate: '90deg' }] }
})
