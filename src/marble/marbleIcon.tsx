import { Image, type ImageSourcePropType, StyleSheet, View } from 'react-native'

import { Marble } from './Marble'

// Where a marble lies on an icon: its middle and its size, as shares of the icon.
export interface IconMarble {
  x: number
  y: number
  size: number
}

// What @tastic/shell gives a game's icon (its GameIconProps), as much of it as this needs.
interface IconProps {
  size: number
  p1Color: string
  dark: boolean
}

/** A game's icon on Home: its toy as a picture, with player 1's glass marbles laid on it */
export function marbleIcon(pictures: { light: ImageSourcePropType; dark: ImageSourcePropType }, marbles: readonly IconMarble[]) {
  return function GameIcon({ size, p1Color, dark }: IconProps) {
    return (
      <View style={{ width: size, height: size }}>
        <Image source={dark ? pictures.dark : pictures.light} style={{ width: size, height: size }} fadeDuration={0} accessibilityIgnoresInvertColors />
        {marbles.map((at, i) => (
          <View key={i} style={[styles.marble, { left: size * (at.x - at.size / 2), top: size * (at.y - at.size / 2) }]}>
            <Marble size={size * at.size} color={p1Color} />
          </View>
        ))}
      </View>
    )
  }
}

const styles = StyleSheet.create({
  marble: { position: 'absolute' }
})
