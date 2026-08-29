// Barra superior del editor, con blur real sobre el canvas 3D. El logo/
// wordmark "Mosk" se sacó de acá (vivía como ícono+texto fijo ocupando la
// esquina) — la marca ahora vive en Configuración, y este espacio quedó
// libre para el título que de verdad importa mientras editás: el nombre del
// proyecto, más grande y en negrita (mismo tratamiento de "título de
// pantalla" que usa Tiendas — ver ShopScreen.js), con el estado de guardado
// como subtítulo chico debajo.
//
// El switch 2D/3D y el botón de menú (☰) también se rehicieron: el switch
// ahora tiene una píldora blanca animada (Animated, spring) que se desliza
// entre las dos opciones en vez de un cambio de fondo seco, y el botón de
// menú creció un poco y quedó con el gradiente de marca — mismo lenguaje
// visual que el dock de pestañas (ver MainTabs.js).
import { useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, Pressable, StyleSheet, Platform, Animated } from 'react-native'
import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'
import Ionicons from '@expo/vector-icons/Ionicons'
import IconButton from './ui/IconButton'
import { useAppTheme } from '../context/SettingsContext'
import { haptics } from '../lib/haptics'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

const SWITCH_PAD = 3

export default function TopBar({ projectName, guest, onBack, view2d, onToggleView, onOpenMenu, dirty }) {
  const { colors, type, radius, shadow, fonts, scheme } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])

  const [switchWidth, setSwitchWidth] = useState(0)
  const itemWidth = switchWidth > 0 ? (switchWidth - SWITCH_PAD * 2) / 2 : 0
  const indicator = useRef(new Animated.Value(view2d ? 0 : 1)).current

  useEffect(() => {
    Animated.spring(indicator, { toValue: view2d ? 0 : 1, useNativeDriver: true, friction: 9, tension: 80 }).start()
  }, [view2d, indicator])

  const toggle = (to2d) => {
    haptics.tap()
    onToggleView(to2d)
  }

  return (
    <BlurView intensity={Platform.OS === 'ios' ? 55 : 90} tint={scheme === 'dark' ? 'dark' : 'light'} style={styles.blur}>
      <View style={styles.wrap}>
        {guest && <IconButton name="arrow-back" onPress={onBack} size={34} />}

        <View style={styles.title}>
          <View style={styles.titleRow}>
            <Text style={styles.titleText} numberOfLines={1}>
              {projectName || 'Nuevo diseño'}
            </Text>
            {guest && (
              <View style={styles.guestBadge}>
                <Text style={styles.guestBadgeText}>👤 Invitado</Text>
              </View>
            )}
          </View>
          <View style={styles.statusRow}>
            <View style={[styles.dot, dirty ? styles.dotDirty : styles.dotClean]} />
            <Text style={styles.subtitle} numberOfLines={1}>
              {guest ? 'Guardado solo en este celular' : dirty ? 'Cambios sin guardar' : 'Todo guardado'}
            </Text>
          </View>
        </View>

        <View style={styles.viewswitch} onLayout={(e) => setSwitchWidth(e.nativeEvent.layout.width)}>
          {itemWidth > 0 && (
            <Animated.View
              style={[
                styles.viewIndicator,
                {
                  width: itemWidth,
                  transform: [
                    {
                      translateX: indicator.interpolate({
                        inputRange: [0, 1],
                        outputRange: [SWITCH_PAD, itemWidth + SWITCH_PAD],
                      }),
                    },
                  ],
                },
              ]}
            />
          )}
          <Pressable style={styles.viewBtn} onPress={() => toggle(true)}>
            <Text style={[styles.viewBtnText, view2d && styles.viewBtnTextActive]}>2D</Text>
          </Pressable>
          <Pressable style={styles.viewBtn} onPress={() => toggle(false)}>
            <Text style={[styles.viewBtnText, !view2d && styles.viewBtnTextActive]}>3D</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            haptics.tap()
            onOpenMenu()
          }}
          style={({ pressed }) => [pressed && styles.pressed]}
        >
          <LinearGradient colors={[colors.primary, colors.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.menuBtn}>
            <Ionicons name="menu" size={moderateScale(19)} color={colors.onPrimary} />
          </LinearGradient>
        </Pressable>
      </View>
    </BlurView>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    blur: {
      alignSelf: 'center',
      width: '100%',
      maxWidth: 640,
      overflow: 'hidden',
      borderBottomLeftRadius: radius.lg,
      borderBottomRightRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      borderTopWidth: 0,
      backgroundColor: colors.surfaceGlass,
      ...shadow.sm,
    },
    wrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing(2.5),
      paddingHorizontal: spacing(4),
      paddingTop: spacing(2),
      paddingBottom: spacing(2.5),
    },
    title: { flex: 1, gap: 2 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(2) },
    titleText: { ...type.title, fontSize: moderateScale(18), color: colors.text },
    guestBadge: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: spacing(2), paddingVertical: 2 },
    guestBadgeText: { fontSize: moderateScale(10.5), fontFamily: fonts.bold, color: colors.primaryDark },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) },
    dot: { width: scale(6), height: scale(6), borderRadius: radius.pill },
    dotDirty: { backgroundColor: '#f59e0b' },
    dotClean: { backgroundColor: colors.success },
    subtitle: { fontSize: moderateScale(11), color: colors.textMuted, fontFamily: fonts.medium, maxWidth: 160 },
    viewswitch: {
      flexDirection: 'row',
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.pill,
      padding: SWITCH_PAD,
    },
    viewIndicator: {
      position: 'absolute',
      top: SWITCH_PAD,
      bottom: SWITCH_PAD,
      left: 0,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
    },
    viewBtn: { paddingHorizontal: spacing(3), paddingVertical: spacing(1.5), borderRadius: radius.pill },
    viewBtnText: { fontSize: moderateScale(11.5), fontFamily: fonts.bold, color: colors.textMuted },
    viewBtnTextActive: { color: colors.onPrimary },
    menuBtn: {
      width: scale(38),
      height: scale(38),
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      ...shadow.glow,
    },
    pressed: { opacity: 0.8 },
  })
