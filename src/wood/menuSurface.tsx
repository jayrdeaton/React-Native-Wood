import type { MenuSurface, MenuSurfaceProps } from '@tastic/hud/chrome'
import { StyleSheet, View } from 'react-native'
import { MD3LightTheme } from 'react-native-paper'

import { CARD_SHADOW, FRAME, MENU_FRAME_WIDTH } from './fittings'
import { WOOD_SURFACES } from './surfaces'
import { WoodenFrame } from './WoodenFrame'

// Every popover menu, for a pack's `menuSurface` (@tastic/shell; Jay, 2026-12-23: hud's black and white ones suit the arcade
// games): the dialogs' paper in a thin slip of the same wood, too thin for screws, with a line round it in the paint of whoever's
// menu it is.
function FramedMenu({ radius, color, dark }: MenuSurfaceProps) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.shadow, { borderRadius: radius }]}>
      <WoodenFrame radius={radius} width={MENU_FRAME_WIDTH} paper={(dark ? WOOD_SURFACES.dark : WOOD_SURFACES.light).surface} line={color} dark={dark} />
    </View>
  )
}

const colorsFor = (mode: 'light' | 'dark') => {
  const { surface, onSurface, onSurfaceVariant } = WOOD_SURFACES[mode]
  return { background: surface, text: onSurface, muted: onSurfaceVariant, edge: FRAME[mode] }
}

export const MENU_SURFACE: MenuSurface = {
  Surface: FramedMenu,
  edgeWidth: MENU_FRAME_WIDTH,
  // Paper's own, as everything but a title is in, where hud's menus are in the arcade's monospace.
  fontFamily: MD3LightTheme.fonts.bodyLarge.fontFamily,
  light: colorsFor('light'),
  dark: colorsFor('dark')
}

const styles = StyleSheet.create({ shadow: { boxShadow: CARD_SHADOW } })
