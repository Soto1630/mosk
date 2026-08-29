// Diálogo centrado para pedir un dato de texto corto (ej. nombre de un
// proyecto). React Native no tiene un Alert.prompt multiplataforma
// (Alert.prompt es solo iOS), así que este es el reemplazo propio.
//
// Autocontenido a propósito (no reusa Field/Button, que siguen con la
// paleta clara fija porque los usan Login/Registro): así puede seguir el
// tema dinámico del usuario sin afectar esas pantallas. Hoy solo lo usa
// EditorScreen ("Guardar como…").
import { useEffect, useMemo, useState } from 'react'
import { Modal, View, Text, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native'
import { useAppTheme } from '../../context/SettingsContext'
import { spacing } from '../../theme/theme'
import { moderateScale } from '../../theme/responsive'

export default function PromptModal({
  visible,
  title,
  subtitle,
  label = 'Nombre',
  placeholder,
  initialValue = '',
  confirmLabel = 'Crear',
  onCancel,
  onSubmit,
}) {
  const { colors, type, radius, shadow, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])
  const [value, setValue] = useState(initialValue)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (visible) {
      setValue(initialValue)
      setLoading(false)
    }
  }, [visible, initialValue])

  const submit = async () => {
    const name = value.trim()
    if (!name || loading) return
    setLoading(true)
    try {
      await onSubmit(name)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.center} pointerEvents="box-none">
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{label}</Text>
            <TextInput
              value={value}
              onChangeText={setValue}
              placeholder={placeholder}
              placeholderTextColor={colors.textFaint}
              autoFocus
              maxLength={60}
              returnKeyType="done"
              onSubmitEditing={submit}
              style={styles.input}
            />
          </View>

          <View style={styles.btnRow}>
            <Pressable style={({ pressed }) => [styles.btn, styles.btnSecondary, pressed && styles.pressed]} onPress={onCancel}>
              <Text style={styles.btnSecondaryText}>Cancelar</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.btn, styles.btnPrimary, (!value.trim() || loading) && styles.disabled, pressed && styles.pressed]}
              onPress={submit}
              disabled={!value.trim() || loading}
            >
              {loading ? <ActivityIndicator size="small" color={colors.onPrimary} /> : <Text style={styles.btnPrimaryText}>{confirmLabel}</Text>}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(6,7,10,0.6)' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing(6) },
    card: {
      width: '100%',
      maxWidth: 440,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing(5),
      gap: spacing(4),
      ...shadow.lg,
    },
    title: { ...type.title, fontSize: moderateScale(17), color: colors.text },
    subtitle: { ...type.body, color: colors.textMuted, marginTop: -spacing(2) },
    field: { gap: spacing(1.5) },
    fieldLabel: { ...type.label, color: colors.text },
    input: {
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.md,
      paddingHorizontal: spacing(4),
      paddingVertical: spacing(3),
      fontSize: moderateScale(14.5),
      fontFamily: fonts.regular,
      color: colors.text,
    },
    btnRow: { flexDirection: 'row', gap: spacing(2.5) },
    btn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing(3.5), borderRadius: radius.md },
    btnSecondary: { backgroundColor: colors.surfaceAlt },
    btnSecondaryText: { ...type.subtitle, fontSize: moderateScale(14), color: colors.text },
    btnPrimary: { backgroundColor: colors.primary, ...shadow.glow },
    btnPrimaryText: { ...type.subtitle, fontSize: moderateScale(14), color: colors.onPrimary },
    disabled: { opacity: 0.5 },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  })
