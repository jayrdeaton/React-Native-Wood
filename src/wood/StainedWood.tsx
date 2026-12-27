import { Image, StyleSheet, View, type ViewProps } from 'react-native'

import { type GrainId, grainOf } from './grains'

export interface StainedWoodProps extends ViewProps {
  color: string
  grain: GrainId
}

// A piece of stained wood out of plain Views, for screens that don't draw with Skia: the stain's color with the grain's
// light and dark laid over it. It fills whatever its style gives it.
export function StainedWood({ color, grain, style, children, ...props }: StainedWoodProps) {
  return (
    <View {...props} style={[styles.wood, { backgroundColor: color }, style]}>
      <Image source={grainOf(grain).overlay} resizeMode='cover' fadeDuration={0} style={styles.grain} accessible={false} />
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  // Sized as well as pinned: on the web an image pinned by its edges alone keeps its own size.
  grain: {
    ...StyleSheet.absoluteFill,
    height: '100%',
    width: '100%'
  },
  wood: {
    overflow: 'hidden'
  }
})
