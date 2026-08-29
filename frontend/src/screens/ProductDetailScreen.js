// Ficha de producto — se abre al tocar una tarjeta en Tiendas (ver
// ShopScreen.js). Antes, tocar la tarjeta agregaba el mueble Y te mandaba
// directo al editor; ahora el toque solo abre esta ficha, así podés ver
// fotos/color/especificaciones antes de decidir. "Agregar al cuarto" vive
// acá abajo, en la mini tarjeta de contacto — esa es la única acción que
// agrega el mueble y te lleva al editor.
//
// Fotos, especificaciones "de verdad" y los datos de contacto del proveedor
// todavía no existen como tales — van a venir del backoffice de cada tienda
// (fuera del alcance de esta sesión, se integra después). Por ahora esta
// pantalla muestra la estructura final con placeholders: cuadros que
// simulan fotos, specs calculadas del catálogo actual (medidas/categoría) y
// datos de contacto de ejemplo, todo listo para enchufarle datos reales sin
// rediseñar nada.
import { useMemo, useState } from 'react'
import { View, Text, Pressable, ScrollView, StyleSheet, Dimensions, Platform } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { BlurView } from 'expo-blur'
import Ionicons from '@expo/vector-icons/Ionicons'
import Feather from '@expo/vector-icons/Feather'
import { useStore } from '../store/useStore'
import { useToast } from '../context/ToastContext'
import { useAppTheme } from '../context/SettingsContext'
import { haptics } from '../lib/haptics'
import { getDef, storeFor } from '../catalog'
import { formatPrice } from '../lib/format'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

const SWATCHES = ['#6b7280', '#1f2937', '#8b5a2b', '#7c8aa8', '#3f7d4f', '#b5651d', '#e5e7eb']
const PHOTO_PLACEHOLDERS = 4
const PREVIEW_HEIGHT = Math.round(Dimensions.get('window').height * 0.4)

function SpecRow({ styles, label, value, last }) {
  return (
    <View style={[styles.specRow, !last && styles.specRowBorder]}>
      <Text style={styles.specLabel}>{label}</Text>
      <Text style={styles.specValue}>{value}</Text>
    </View>
  )
}

export default function ProductDetailScreen({ route, navigation }) {
  const { type } = route.params ?? {}
  const item = useMemo(() => getDef(type), [type])
  const store = storeFor(item.type)
  const addFurniture = useStore((s) => s.addFurniture)
  const toast = useToast()
  const insets = useSafeAreaInsets()
  const { colors, type: fontType, radius, shadow, fonts, scheme } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, fontType, radius, shadow, fonts), [colors, fontType, radius, shadow, fonts])
  const [favorite, setFavorite] = useState(false)
  const [color, setColor] = useState(item.color)

  const [w, h, d] = item.footprint

  const handleAdd = () => {
    haptics.success()
    addFurniture(item.type)
    toast.show(`${item.name} agregado al cuarto`, 'success')
    navigation.navigate('MainTabs', { screen: 'Editor' })
  }

  return (
    <View style={styles.screen}>
      {/* Vista previa — reemplaza el "te mando directo al cuarto" de antes:
          por ahora es un panel de marca con el mueble destacado, no el
          cuarto real en vivo (evita levantar un segundo motor 3D encima del
          que ya vive en la pestaña Editor). Si más adelante lo querés como
          preview en vivo del cuarto del usuario, se puede reemplazar sin
          tocar el resto de la pantalla. */}
      <View style={[styles.preview, { height: PREVIEW_HEIGHT }]}>
        <LinearGradient colors={[colors.primary, colors.primaryDark]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={['top']} style={styles.previewChrome}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.chromeBtn}>
            <Ionicons name="chevron-back" size={moderateScale(20)} color="#FFFFFF" />
          </Pressable>
          <Pressable
            onPress={() => {
              haptics.tap()
              setFavorite((f) => !f)
            }}
            hitSlop={10}
            style={styles.chromeBtn}
          >
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={moderateScale(19)} color={favorite ? '#FF5A6E' : '#FFFFFF'} />
          </Pressable>
        </SafeAreaView>

        <View style={styles.previewBody} pointerEvents="none">
          <Text style={styles.previewEmoji}>{item.emoji}</Text>
          <View style={styles.previewBadge}>
            <Ionicons name="checkmark-circle" size={moderateScale(12)} color="#FFFFFF" />
            <Text style={styles.previewBadgeText}>Seleccionado para tu cuarto</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: scale(150) + insets.bottom }]} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.category}>{item.cat}</Text>
          </View>
          <Text style={styles.price}>{formatPrice(item.price)}</Text>
        </View>

        <Text style={styles.sectionLabel}>Fotos</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoRow}>
          {Array.from({ length: PHOTO_PLACEHOLDERS }).map((_, i) => (
            <View key={i} style={styles.photoBox}>
              <Feather name="image" size={moderateScale(22)} color={colors.textFaint} />
            </View>
          ))}
        </ScrollView>
        <Text style={styles.hint}>Fotos reales del producto: próximamente, desde el backoffice de la tienda.</Text>

        <Text style={styles.sectionLabel}>Color</Text>
        <View style={styles.swatchRow}>
          {SWATCHES.map((c) => (
            <Pressable
              key={c}
              onPress={() => {
                haptics.tap()
                setColor(c)
              }}
              style={[styles.swatch, { backgroundColor: c }, color === c && styles.swatchActive]}
            />
          ))}
        </View>

        <Text style={styles.sectionLabel}>Especificaciones</Text>
        <View style={styles.specCard}>
          <SpecRow styles={styles} label="Ancho" value={`${w.toFixed(2)} m`} />
          <SpecRow styles={styles} label="Alto" value={`${h.toFixed(2)} m`} />
          <SpecRow styles={styles} label="Profundidad" value={`${d.toFixed(2)} m`} />
          <SpecRow styles={styles} label="Categoría" value={item.cat} last />
        </View>
      </ScrollView>

      {/* Mini tarjeta de contacto — flotante, siempre visible. El resto de
          la ficha (fotos/color/specs) es informativo; ACÁ es donde se
          decide: contactar a la tienda o agregar el mueble al cuarto. */}
      <BlurView
        intensity={Platform.OS === 'ios' ? 60 : 90}
        tint={scheme === 'dark' ? 'dark' : 'light'}
        style={[styles.contactCard, { marginBottom: Math.max(insets.bottom, spacing(3)) }]}
      >
        <View style={styles.contactRow}>
          <View style={styles.contactAvatar}>
            <Text style={styles.contactAvatarText}>{store[0]}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.contactStore} numberOfLines={1}>
              {store}
            </Text>
            <Text style={styles.contactHint} numberOfLines={1}>
              Contacto de referencia — llega vía backoffice
            </Text>
          </View>
          <Pressable style={styles.iconBtn}>
            <Feather name="phone" size={moderateScale(14)} color={colors.primaryDark} />
          </Pressable>
          <Pressable style={styles.iconBtn}>
            <Feather name="message-circle" size={moderateScale(14)} color={colors.primaryDark} />
          </Pressable>
        </View>

        <Pressable style={({ pressed }) => [styles.addBtn, pressed && styles.addBtnPressed]} onPress={handleAdd}>
          <Feather name="plus" size={moderateScale(16)} color={colors.onPrimary} />
          <Text style={styles.addBtnText}>Agregar al cuarto</Text>
        </Pressable>
      </BlurView>
    </View>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    preview: { width: '100%' },
    previewChrome: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: spacing(4),
      paddingTop: spacing(1),
    },
    chromeBtn: {
      width: scale(34),
      height: scale(34),
      borderRadius: radius.pill,
      backgroundColor: 'rgba(0,0,0,0.22)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    previewBody: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing(3), marginTop: -spacing(6) },
    previewEmoji: { fontSize: moderateScale(72) },
    previewBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing(1.5),
      backgroundColor: 'rgba(0,0,0,0.22)',
      borderRadius: radius.pill,
      paddingHorizontal: spacing(3),
      paddingVertical: spacing(1.25),
    },
    previewBadgeText: { color: '#FFFFFF', fontSize: moderateScale(11), fontFamily: fonts.bold },
    body: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: spacing(5), paddingTop: spacing(4), gap: spacing(2) },
    titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing(3), marginBottom: spacing(2) },
    name: { ...type.title, fontSize: moderateScale(21), color: colors.text },
    category: { fontSize: moderateScale(12), color: colors.textMuted, fontFamily: fonts.medium, marginTop: 2 },
    price: { ...type.title, fontSize: moderateScale(19), color: colors.primaryDark },
    sectionLabel: { fontSize: moderateScale(12.5), fontFamily: fonts.bold, color: colors.text, marginTop: spacing(3), marginBottom: spacing(0.5) },
    photoRow: { gap: spacing(2.5), paddingVertical: spacing(1) },
    photoBox: {
      width: scale(90),
      height: scale(90),
      borderRadius: radius.md,
      backgroundColor: colors.bgTop,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    hint: { fontSize: moderateScale(10.5), color: colors.textFaint, fontFamily: fonts.regular, marginTop: spacing(1) },
    swatchRow: { flexDirection: 'row', gap: spacing(2.5), paddingVertical: spacing(1) },
    swatch: { width: scale(30), height: scale(30), borderRadius: radius.pill, borderWidth: 2, borderColor: 'transparent' },
    swatchActive: { borderColor: colors.primaryDark },
    specCard: {
      backgroundColor: colors.bgTop,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing(4),
      marginTop: spacing(1),
    },
    specRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing(3) },
    specRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
    specLabel: { fontSize: moderateScale(12.5), color: colors.textMuted, fontFamily: fonts.medium },
    specValue: { fontSize: moderateScale(12.5), color: colors.text, fontFamily: fonts.bold },
    contactCard: {
      position: 'absolute',
      left: spacing(4),
      right: spacing(4),
      bottom: 0,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceGlass,
      overflow: 'hidden',
      padding: spacing(3.5),
      gap: spacing(3),
      ...shadow.lg,
    },
    contactRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(2.5) },
    contactAvatar: {
      width: scale(36),
      height: scale(36),
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    contactAvatarText: { fontFamily: fonts.extraBold, color: colors.primaryDark, fontSize: moderateScale(15) },
    contactStore: { fontSize: moderateScale(13), fontFamily: fonts.bold, color: colors.text },
    contactHint: { fontSize: moderateScale(10), color: colors.textFaint, fontFamily: fonts.regular, marginTop: 1 },
    iconBtn: {
      width: scale(32),
      height: scale(32),
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing(2),
      backgroundColor: colors.primary,
      borderRadius: radius.pill,
      paddingVertical: spacing(3),
      ...shadow.glow,
    },
    addBtnPressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
    addBtnText: { fontSize: moderateScale(14), fontFamily: fonts.bold, color: colors.onPrimary },
  })
