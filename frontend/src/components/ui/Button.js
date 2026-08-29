// Botón consistente para toda la app, con variantes. Reemplaza los
// Pressable "a mano" que había repetidos en cada pantalla.
import { Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native'
import { colors, radius, spacing, shadow, type } from '../../theme/theme'
import { moderateScale } from '../../theme/responsive'
import { haptics } from '../../lib/haptics'

const VARIANTS = {
  primary: { bg: colors.primary, fg: colors.onPrimary, shadow: shadow.glow },
  secondary: { bg: colors.surfaceAlt, fg: colors.text, shadow: null },
  danger: { bg: colors.dangerSoft, fg: colors.danger, shadow: null },
  // texto suelto sobre fondo claro: colors.primary es demasiado pálido para
  // leerse acá, usa la variante más saturada (ver theme/theme.js).
  ghost: { bg: 'transparent', fg: colors.primaryDark, shadow: null },
}

export default function Button({
  label,
  icon,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  fullWidth,
  size = 'md',
  style,
}) {
  const v = VARIANTS[variant] ?? VARIANTS.primary
  const padV = size === 'sm' ? spacing(2) : spacing(3.5)
  const padH = size === 'sm' ? spacing(3) : spacing(5)

  return (
    <Pressable
      onPress={(e) => {
        haptics.tap()
        onPress?.(e)
      }}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: v.bg, paddingVertical: padV, paddingHorizontal: padH },
        fullWidth && { alignSelf: 'stretch' },
        v.shadow,
        (disabled || loading) && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} size="small" />
      ) : (
        <>
          {!!icon && <Text style={[styles.icon, { color: v.fg }]}>{icon}</Text>}
          <Text style={[styles.label, size === 'sm' && styles.labelSm, { color: v.fg }]}>{label}</Text>
        </>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing(2),
    borderRadius: radius.md,
  },
  label: { ...type.subtitle, fontSize: moderateScale(15) },
  labelSm: { fontSize: moderateScale(13) },
  icon: { fontSize: moderateScale(15) },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
})
