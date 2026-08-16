// Tab bar inferior para usuarios logueados — 3 secciones nada más, como se
// pidió: Inicio (izquierda), Crear (centro, reemplaza al viejo botón
// flotante "+ Nuevo diseño" de la lista) y Perfil (derecha). El editor 3D
// vive fuera de este navegador (ver App.js): es una pantalla del Stack
// padre, así que al abrir un proyecto el tab bar desaparece solo — no hace
// falta ocultarlo a mano.
import { useMemo } from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { View, Image, Pressable, Text, StyleSheet, Platform } from 'react-native'
import { BlurView } from 'expo-blur'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'
import Feather from '@expo/vector-icons/Feather'
import HomeScreen from '../screens/HomeScreen'
import CreateDesignScreen from '../screens/CreateDesignScreen'
import ProfileScreen from '../screens/ProfileScreen'
import { useAuth } from '../context/AuthContext'
import { useAppTheme } from '../context/SettingsContext'
import { resolveMediaUrl } from '../api/client'
import { haptics } from '../lib/haptics'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

const Tab = createBottomTabNavigator()

function CustomTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const { colors, radius, shadow, fonts, scheme } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, radius, shadow, fonts), [colors, radius, shadow, fonts])
  const avatarUri = resolveMediaUrl(user?.avatarUrl)
  const focusedName = state.routes[state.index].name
  const routeFor = (name) => state.routes.find((r) => r.name === name)

  const go = (name) => {
    haptics.tap()
    const route = routeFor(name)
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
    if (focusedName !== name && !event.defaultPrevented) navigation.navigate(name)
  }

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, spacing(2)) }]} pointerEvents="box-none">
      <BlurView intensity={Platform.OS === 'ios' ? 60 : 90} tint={scheme === 'dark' ? 'dark' : 'light'} style={styles.bar}>
        <Pressable onPress={() => go('Home')} hitSlop={8} style={styles.item}>
          <Feather name="home" size={moderateScale(22)} color={focusedName === 'Home' ? colors.primary : colors.textMuted} />
          <Text style={[styles.label, focusedName === 'Home' && styles.labelActive]}>Inicio</Text>
        </Pressable>

        <View style={styles.centerSpacer} />

        <Pressable onPress={() => go('Profile')} hitSlop={8} style={styles.item}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarIcon} />
          ) : (
            <Feather name="user" size={moderateScale(22)} color={focusedName === 'Profile' ? colors.primary : colors.textMuted} />
          )}
          <Text style={[styles.label, focusedName === 'Profile' && styles.labelActive]}>Perfil</Text>
        </Pressable>
      </BlurView>

      <View style={styles.createBtnWrap} pointerEvents="box-none">
        <Pressable onPress={() => go('Create')} hitSlop={10} style={({ pressed }) => [styles.createBtn, pressed && styles.createBtnPressed]}>
          <Ionicons name="add" size={moderateScale(28)} color={colors.onPrimary} />
        </Pressable>
      </View>
    </View>
  )
}

export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <CustomTabBar {...props} />}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Create" component={CreateDesignScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

const makeStyles = (colors, radius, shadow, fonts) =>
  StyleSheet.create({
    wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '86%',
      maxWidth: 380,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceGlass,
      paddingVertical: spacing(2.5),
      paddingHorizontal: spacing(4),
      overflow: 'hidden',
      ...shadow.md,
    },
    item: { flex: 1, alignItems: 'center', gap: 3 },
    centerSpacer: { width: scale(56) },
    avatarIcon: { width: scale(22), height: scale(22), borderRadius: radius.pill },
    label: { fontSize: moderateScale(10.5), fontFamily: fonts.semiBold, color: colors.textMuted },
    labelActive: { color: colors.primary, fontFamily: fonts.bold },
    createBtnWrap: { position: 'absolute', top: -scale(16), left: 0, right: 0, alignItems: 'center' },
    createBtn: {
      width: scale(56),
      height: scale(56),
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 4,
      borderColor: colors.bg,
      ...shadow.glow,
    },
    createBtnPressed: { opacity: 0.88, transform: [{ scale: 0.96 }] },
  })
