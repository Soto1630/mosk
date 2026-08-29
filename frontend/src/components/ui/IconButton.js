// Botón circular con ícono vectorial (Ionicons) — más nítido y consistente
// entre dispositivos que los glifos de texto/emoji para elementos de
// "chrome" (cerrar, volver, etc.)
import { useMemo } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useAppTheme } from '../../context/SettingsContext'
import { scale } from '../../theme/responsive'
import { haptics } from '../../lib/haptics'

export default function IconButton({ name, onPress, active, size = 36, tone = 'default', style }) {
  const { colors } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors), [colors])
  // `size` se escala acá adentro (no en cada lugar que lo usa) para que
  // todos los botones circulares de ícono crezcan igual en pantallas grandes.
  const s = scale(size)
  return (
    <Pressable
      onPress={(e) => {
        haptics.tap()
        onPress?.(e)
      }}
      hitSlop={8}
      style={({ pressed }) => [
        styles.base,
        { width: s, height: s, borderRadius: s / 2 },
        tone === 'primary' && styles.primary,
        active && styles.active,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Ionicons name={name} size={s * 0.46} color={tone === 'primary' ? colors.onPrimary : colors.text} />
    </Pressable>
  )
}

const makeStyles = (colors) =>
  StyleSheet.create({
    base: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceAlt },
    primary: { backgroundColor: colors.primary },
    active: { backgroundColor: colors.primarySoft },
    pressed: { opacity: 0.7 },
  })
