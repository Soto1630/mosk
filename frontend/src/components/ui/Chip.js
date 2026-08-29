import { useMemo } from 'react'
import { Text, Pressable, StyleSheet } from 'react-native'
import { useAppTheme } from '../../context/SettingsContext'
import { spacing } from '../../theme/theme'

export default function Chip({ label, active, onPress }) {
  const { colors, type, radius } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius), [colors, type, radius])
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}
    >
      <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
    </Pressable>
  )
}

const makeStyles = (colors, type, radius) =>
  StyleSheet.create({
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
