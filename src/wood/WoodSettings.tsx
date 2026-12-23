import { useAutoPaperTheme } from '@rific/auto-paper'
import { TouchableRipple } from '@rific/feedback-press'
import { StyleSheet, View } from 'react-native'
import { Text } from 'react-native-paper'

import { allGrains } from './grains'
import { stainFor } from './stain'
import { StainedWood } from './StainedWood'
import { useGrain } from './woodSlice'

// A Settings row for a pack's `SettingsSections` (@tastic/shell), in every Settings dialog: which wood the games are made
// of, each sample in player 1's stain. It applies at once, in the middle of a board too: only the look changes.
export function WoodSettings() {
  const { colors, dark } = useAutoPaperTheme()
  const [picked, pick] = useGrain()
  const stain = stainFor(colors.primary, dark)
  return (
    <View style={styles.section}>
      <Text variant='labelMedium' style={[styles.label, { color: colors.onSurfaceVariant }]}>
        WOOD
      </Text>
      <View style={styles.row} accessibilityRole='radiogroup' accessibilityLabel='Wood'>
        {allGrains().map(({ id, label }) => {
          const chosen = id === picked
          return (
            <TouchableRipple key={id} style={styles.choice} onPress={() => pick(id)} accessibilityRole='radio' aria-checked={chosen} accessibilityLabel={label}>
              <View style={styles.content}>
                <View style={[styles.ring, chosen && { borderColor: colors.primary }]}>
                  <StainedWood color={stain} grain={id} style={styles.sample} />
                </View>
                <Text variant='labelSmall' numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2} style={[styles.name, { color: chosen ? colors.primary : colors.onSurfaceVariant }]}>
                  {label}
                </Text>
              </View>
            </TouchableRipple>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  choice: {
    borderRadius: 14,
    flex: 1
  },
  content: {
    alignItems: 'center',
    gap: 4,
    paddingBottom: 4
  },
  label: {
    letterSpacing: 2
  },
  name: {
    letterSpacing: 0,
    textAlign: 'center'
  },
  ring: {
    alignSelf: 'stretch',
    aspectRatio: 1,
    borderColor: 'transparent',
    borderRadius: 14,
    borderWidth: 2,
    padding: 3
  },
  row: {
    flexDirection: 'row',
    gap: 4
  },
  sample: {
    borderRadius: 9,
    flex: 1
  },
  section: {
    gap: 12
  }
})
