// Tab bar inferior para usuarios logueados — 3 secciones (basado en
// mosc.space): Tiendas (izquierda), Editor/Cuarto (centro, arranca acá) y
// Perfil (derecha).
//
// Rediseño: "dock" opaco en el gradiente verde de marca (colors.primary →
// colors.primaryDark, el mismo tono en claro y oscuro — ver theme/
// palettes.js) en vez del panel glass neutro que tenía antes. Los íconos
// van blancos por default; la pestaña activa vive dentro de una píldora
// blanca que se desliza con spring entre las 3 posiciones (Animated, sin
// dependencias nuevas), y el ícono/label adentro de esa píldora pasa a
// negro — así el contraste es siempre alto sin depender del tema. Cada
// toque además da un rebote de escala breve (presioná → 0.86 → spring de
// vuelta a 1) para que se sienta con más "peso" que un simple cambio de
// color.
import { useEffect, useMemo, useRef, useState } from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { View, Image, Pressable, Text, StyleSheet, Animated } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Feather from '@expo/vector-icons/Feather'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import ShopScreen from '../screens/ShopScreen'
import EditorScreen from '../screens/EditorScreen'
import ProfileScreen from '../screens/ProfileScreen'
import { useAuth } from '../context/AuthContext'
import { useAppTheme } from '../context/SettingsContext'
import { resolveMediaUrl } from '../api/client'
import { haptics } from '../lib/haptics'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

const Tab = createBottomTabNavigator()

const TAB_ORDER = ['Shop', 'Editor', 'Profile']
const TAB_LABEL = { Shop: 'Tiendas', Editor: 'Cuarto', Profile: 'Perfil' }
const TAB_ICON = {
  Shop: (color) => <Feather name="shopping-bag" size={moderateScale(19)} color={color} />,
  Editor: (color) => <MaterialCommunityIcons name="sofa-outline" size={moderateScale(21)} color={color} />,
}

// Fijos a propósito (no colors.text/onPrimary): el dock es una superficie de
// MARCA, siempre en el mismo verde — no una superficie más del tema — así
// que el contraste blanco/negro encima tampoco depende de claro u oscuro.
const ICON_OFF = '#FFFFFF'
const ICON_ON = '#12261C'

function CustomTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const { colors, radius, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, radius, fonts), [colors, radius, fonts])
  const avatarUri = resolveMediaUrl(user?.avatarUrl)
  const focusedName = state.routes[state.index].name
  const routeFor = (name) => state.routes.find((r) => r.name === name)
  const activeIndex = Math.max(0, TAB_ORDER.indexOf(focusedName))

  // Ancho de un ítem, medido en runtime (la barra es 82% de pantalla con un
  // máximo — no hay un valor fijo en píxeles) para poder animar la píldora
  // a una posición exacta en vez de un porcentaje aproximado.
  const [itemWidth, setItemWidth] = useState(0)
  const indicator = useRef(new Animated.Value(activeIndex)).current
  const pressScale = useRef(TAB_ORDER.map(() => new Animated.Value(1))).current

  useEffect(() => {
    Animated.spring(indicator, {
      toValue: activeIndex,
      useNativeDriver: true,
      friction: 9,
      tension: 70,
    }).start()
  }, [activeIndex, indicator])

  const bounce = (index) => {
    Animated.sequence([
      Animated.timing(pressScale[index], { toValue: 0.86, duration: 80, useNativeDriver: true }),
      Animated.spring(pressScale[index], { toValue: 1, useNativeDriver: true, friction: 5, tension: 140 }),
    ]).start()
  }

  const go = (name, index) => {
    haptics.tap()
    bounce(index)
    const route = routeFor(name)
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
    if (focusedName !== name && !event.defaultPrevented) navigation.navigate(name)
  }

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, spacing(2)) }]} pointerEvents="box-none">
      <LinearGradient colors={[colors.primary, colors.primaryDark]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={styles.bar}>
        <View style={styles.row} onLayout={(e) => setItemWidth(e.nativeEvent.layout.width / TAB_ORDER.length)}>
          {itemWidth > 0 && (
            <Animated.View
              style={[
                styles.indicator,
                {
                  width: itemWidth - spacing(2),
                  transform: [
                    {
                      translateX: indicator.interpolate({
                        inputRange: [0, 1, 2],
                        outputRange: [spacing(1), itemWidth + spacing(1), itemWidth * 2 + spacing(1)],
                      }),
                    },
                  ],
                },
              ]}
            />
          )}

          {TAB_ORDER.map((name, index) => {
            const active = focusedName === name
            const iconColor = active ? ICON_ON : ICON_OFF
            return (
              <Pressable key={name} onPress={() => go(name, index)} hitSlop={8} style={styles.item}>
                <Animated.View style={[styles.itemInner, { transform: [{ scale: pressScale[index] }] }]}>
                  {name === 'Profile' ? (
                    avatarUri ? (
                      <Image source={{ uri: avatarUri }} style={[styles.avatarIcon, { borderColor: iconColor }]} />
                    ) : (
                      <Feather name="user" size={moderateScale(19)} color={iconColor} />
                    )
                  ) : (
                    TAB_ICON[name](iconColor)
                  )}
                  <Text style={[styles.label, { color: iconColor }, active && styles.labelActive]}>{TAB_LABEL[name]}</Text>
                </Animated.View>
              </Pressable>
            )
          })}
        </View>
      </LinearGradient>
    </View>
  )
}

export default function MainTabs() {
  return (
    <Tab.Navigator initialRouteName="Editor" screenOptions={{ headerShown: false }} tabBar={(props) => <CustomTabBar {...props} />}>
      <Tab.Screen name="Shop" component={ShopScreen} />
      <Tab.Screen name="Editor" component={EditorScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

const makeStyles = (colors, radius, fonts) =>
  StyleSheet.create({
    wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
    bar: {
      width: '82%',
      maxWidth: 360,
      borderRadius: radius.pill,
      paddingVertical: spacing(2.5),
      paddingHorizontal: spacing(2),
      shadowColor: colors.primaryDark,
      shadowOpacity: 0.4,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
      elevation: 12,
    },
    row: { flexDirection: 'row', alignItems: 'center' },
    indicator: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      borderRadius: radius.pill,
      backgroundColor: '#FFFFFF',
    },
    item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    itemInner: { alignItems: 'center', gap: 3, paddingVertical: spacing(1.5) },
    avatarIcon: { width: scale(19), height: scale(19), borderRadius: radius.pill, borderWidth: 1.5 },
    label: { fontSize: moderateScale(10), fontFamily: fonts.semiBold },
    labelActive: { fontFamily: fonts.bold },
  })
