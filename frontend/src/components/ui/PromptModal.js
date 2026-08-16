// Diálogo centrado para pedir un dato de texto corto (ej. nombre de un
// proyecto nuevo). React Native no tiene un Alert.prompt multiplataforma
// (Alert.prompt es solo iOS), así que este es el reemplazo propio, con la
// misma piel oscura que el resto de la app.
import { useEffect, useState } from 'react'
import { Modal, View, Text, Pressable, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native'
import Field from './Field'
import Button from './Button'
import { colors, radius, spacing, shadow, type } from '../../theme/theme'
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

          <Field
            label={label}
            value={value}
            onChangeText={setValue}
            placeholder={placeholder}
            autoFocus
            maxLength={60}
            returnKeyType="done"
            onSubmitEditing={submit}
            style={styles.field}
          />

          <View style={styles.btnRow}>
            <Button label="Cancelar" variant="secondary" onPress={onCancel} style={styles.flex1} />
            <Button label={confirmLabel} onPress={submit} loading={loading} disabled={!value.trim()} style={styles.flex1} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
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
  field: { marginTop: spacing(1) },
  btnRow: { flexDirection: 'row', gap: spacing(2.5) },
  flex1: { flex: 1 },
})
