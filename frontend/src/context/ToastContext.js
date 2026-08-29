// Toast global no intrusivo — equivalente al `notify()` del original
// (App.jsx), que mostraba mensajes como "Diseño guardado" arriba de la
// pantalla sin interrumpir. Cualquier pantalla puede llamar useToast().show(...).
import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors, radius, spacing, shadow, type } from '../theme/theme'
import { moderateScale } from '../theme/responsive'

const ToastContext = createContext(null)

const ICONS = { success: '✓', error: '⚠️', info: 'ℹ️' }
const TONES = {
  success: { bg: colors.successSoft, fg: colors.success },
  error: { bg: colors.dangerSoft, fg: colors.danger },
  info: { bg: colors.primarySoft, fg: colors.primaryDark },
}

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const opacity = useRef(new Animated.Value(0)).current
  const translateY = useRef(new Animated.Value(-8)).current
  const hideTimer = useRef(null)

  const show = useCallback(
    (message, type = 'info') => {
      clearTimeout(hideTimer.current)
      setToast({ message, type })
      opacity.setValue(0)
      translateY.setValue(-8)
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, speed: 18, bounciness: 6 }),
      ]).start()

      hideTimer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => setToast(null))
      }, 2200)
    },
    [opacity, translateY]
  )

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {!!toast && (
        <SafeAreaView pointerEvents="none" style={styles.wrap}>
          <Animated.View
            style={[
              styles.toast,
              { backgroundColor: TONES[toast.type]?.bg ?? TONES.info.bg, opacity, transform: [{ translateY }] },
            ]}
          >
            <Text style={styles.icon}>{ICONS[toast.type] ?? ICONS.info}</Text>
            <Text style={[styles.text, { color: TONES[toast.type]?.fg ?? TONES.info.fg }]}>{toast.message}</Text>
          </Animated.View>
        </SafeAreaView>
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>')
  return ctx
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, top: 0, alignItems: 'center', paddingTop: spacing(2) },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    maxWidth: '90%',
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(2.5),
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.md,
  },
  icon: { fontSize: moderateScale(13) },
  text: { ...type.caption, fontSize: moderateScale(12.5) },
})
