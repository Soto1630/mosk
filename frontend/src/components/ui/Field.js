// Input de texto con label, usado en login/registro. Muestra un borde
// violeta al enfocar para dar feedback claro, y si es de contraseña suma un
// botón para mostrar/ocultar el texto.
import { useState } from 'react'
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors, radius, spacing, type, fonts } from '../../theme/theme'
import { moderateScale } from '../../theme/responsive'

export default function Field({ label, icon, style, secureTextEntry, ...inputProps }) {
  const [focused, setFocused] = useState(false)
  const [reveal, setReveal] = useState(false)
  const isPassword = !!secureTextEntry

  return (
    <View style={[styles.wrap, style]}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, focused && styles.inputRowFocused]}>
        {!!icon && <Text style={styles.icon}>{icon}</Text>}
        <TextInput
          {...inputProps}
          secureTextEntry={isPassword && !reveal}
          onFocus={(e) => {
            setFocused(true)
            inputProps.onFocus?.(e)
          }}
          onBlur={(e) => {
            setFocused(false)
            inputProps.onBlur?.(e)
          }}
          placeholderTextColor={colors.textFaint}
          style={styles.input}
        />
        {isPassword && (
          <Pressable onPress={() => setReveal((v) => !v)} hitSlop={8}>
            <Ionicons name={reveal ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: spacing(1.5) },
  label: { ...type.label, color: colors.text },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing(4),
  },
  inputRowFocused: { borderColor: colors.text },
  icon: { fontSize: moderateScale(15) },
  input: { flex: 1, paddingVertical: spacing(3.5), fontSize: moderateScale(15), color: colors.text, fontFamily: fonts.regular },
})
