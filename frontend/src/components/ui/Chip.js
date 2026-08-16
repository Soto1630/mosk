import { Text, Pressable, StyleSheet } from 'react-native'
import { colors, radius, spacing, type } from '../../theme/theme'

export default function Chip({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}
    >
      <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing(3.5),
    paddingVertical: spacing(2),
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipActive: { backgroundColor: colors.primary },
  pressed: { opacity: 0.75 },
  text: { ...type.caption, color: colors.textMuted },
  textActive: { color: colors.onPrimary },
})
