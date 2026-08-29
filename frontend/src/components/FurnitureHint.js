// Globo animado que apunta al FAB "Agregar mueble" cuando el cuarto está
// vacío — restaura el "fab-hint" que tenía App.jsx en el original (el
// mensaje "Presioná aquí para agregar muebles" con el rebote sutil).
import { useEffect, useMemo, useRef } from 'react'
import { Animated, Text, StyleSheet, Easing } from 'react-native'
import { useAppTheme } from '../context/SettingsContext'
import { spacing } from '../theme/theme'
import { wp } from '../theme/responsive'

export default function FurnitureHint({ bottomOffset = 0 }) {
  const { colors, type, radius, shadow } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow), [colors, type, radius, shadow])
  const bounce = useRef(new Animated.Value(0)).current
  const enter = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 10 }).start()

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    )
    loop.start()
    return () => loop.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const translateY = bounce.interpolate({ inputRange: [0, 1], outputRange: [0, 6] })

  return (
    <Animated.View
      style={[
        styles.wrap,
        { bottom: spacing(24) + bottomOffset },
        { opacity: enter, transform: [{ translateY: Animated.add(translateY, Animated.multiply(Animated.subtract(1, enter), 8)) }] },
      ]}
      pointerEvents="none"
    >
      <Text style={styles.text}>Tocá acá para agregar muebles 👇</Text>
    </Animated.View>
  )
}

const makeStyles = (colors, type, radius, shadow) =>
  StyleSheet.create({
    wrap: {
      position: 'absolute',
      right: spacing(6),
      bottom: spacing(24),
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing(4),
      paddingVertical: spacing(2.5),
      borderRadius: radius.md,
      maxWidth: wp(58),
      ...shadow.md,
    },
    text: { ...type.caption, color: colors.text, textAlign: 'center' },
  })
