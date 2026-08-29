// Pestaña "Tiendas" — adaptada de StoreView.jsx del proyecto de referencia:
// buscador + chips de categoría + grilla de producto (2 columnas). Como esta
// pestaña es solo para usuarios logueados (ver MainTabs.js), el precio se
// muestra siempre — el gating de precio para invitados sigue viviendo en
// CatalogSheet, que es la única vía de catálogo que ve un invitado.
//
// La tarjeta ya no tiene el botón "Agregar al cuarto": tocar la tarjeta
// ENTERA abre la ficha del producto (ProductDetailScreen — fotos, color,
// especificaciones y, ahí sí, el botón real de agregar). Antes tocar la
// tarjeta agregaba el mueble Y mandaba directo al editor; ahora es solo
// navegación, con un pop de escala al tocar (el "priority feedback"
// pedido, para que se sienta que el producto responde a tu dedo antes de
// soltar). El corazón de favoritos vive aparte, en la esquina de la foto,
// con su propio área de toque para no disparar la apertura de la ficha.
import { useMemo, useRef, useState } from 'react'
import { View, Text, TextInput, Pressable, FlatList, Animated, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useAppTheme } from '../context/SettingsContext'
import { haptics } from '../lib/haptics'
import { CATALOG, CATEGORIES, storeFor } from '../catalog'
import { formatPrice } from '../lib/format'
import Chip from '../components/ui/Chip'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

function ProductCard({ styles, item, favorite, onToggleFavorite, onOpen }) {
  const store = storeFor(item.type)
  const scaleAnim = useRef(new Animated.Value(1)).current

  const pressIn = () => Animated.spring(scaleAnim, { toValue: 1.05, useNativeDriver: true, friction: 7, tension: 220 }).start()
  const pressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 7, tension: 220 }).start()

  return (
    <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable style={styles.cardTouchable} onPress={() => onOpen(item)} onPressIn={pressIn} onPressOut={pressOut}>
        <View style={styles.photo}>
          <Text style={styles.photoEmoji}>{item.emoji}</Text>
          <Pressable
            hitSlop={10}
            onPress={() => {
              haptics.tap()
              onToggleFavorite(item.type)
            }}
            style={({ pressed }) => [styles.favBtn, pressed && styles.favBtnPressed]}
          >
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={moderateScale(15)} color={favorite ? '#FF5A6E' : '#FFFFFF'} />
          </Pressable>
        </View>

        <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
          {item.name}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.price}>{formatPrice(item.price)}</Text>
          <Text style={styles.store} numberOfLines={1} ellipsizeMode="tail">
            {store}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  )
}

export default function ShopScreen() {
  const navigation = useNavigation()
  const { colors, type, radius, shadow, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])
  const [cat, setCat] = useState('Todos')
  const [query, setQuery] = useState('')
  // Solo en memoria por ahora (no sobrevive a cerrar la app) — si después
  // querés que persista o tenga su propia pestaña de "Favoritos", se puede
  // sumar sin tocar esta parte.
  const [favorites, setFavorites] = useState(() => new Set())

  const toggleFavorite = (productType) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(productType)) next.delete(productType)
      else next.add(productType)
      return next
    })
  }

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CATALOG.filter((i) => {
      if (cat !== 'Todos' && i.cat !== cat) return false
      if (!q) return true
      const store = storeFor(i.type)
      return i.name.toLowerCase().includes(q) || i.cat.toLowerCase().includes(q) || store.toLowerCase().includes(q)
    })
  }, [cat, query])

  const openDetail = (item) => navigation.navigate('ProductDetail', { type: item.type })

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Tiendas</Text>
        <Text style={styles.subtitle}>Buscá y compará muebles, agregalos directo a tu cuarto. Precios de referencia.</Text>

        <View style={styles.search}>
          <Ionicons name="search" size={moderateScale(16)} color={colors.textFaint} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por mueble, categoría o tienda…"
            placeholderTextColor={colors.textFaint}
            value={query}
            onChangeText={setQuery}
          />
          {!!query && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={moderateScale(16)} color={colors.textFaint} />
            </Pressable>
          )}
        </View>

        <FlatList
          horizontal
          data={['Todos', ...CATEGORIES]}
          keyExtractor={(c) => c}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          renderItem={({ item: c }) => <Chip label={c} active={cat === c} onPress={() => setCat(c)} />}
        />
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i.type}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        ListEmptyComponent={<Text style={styles.empty}>Sin resultados para «{query}».</Text>}
        renderItem={({ item }) => (
          <ProductCard styles={styles} item={item} favorite={favorites.has(item.type)} onToggleFavorite={toggleFavorite} onOpen={openDetail} />
        )}
      />
    </SafeAreaView>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    header: {
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
      paddingHorizontal: spacing(5),
      paddingTop: spacing(3),
      paddingBottom: spacing(2),
      gap: spacing(3),
    },
    title: { ...type.title, fontSize: moderateScale(27), letterSpacing: -0.6, color: colors.text },
    subtitle: { fontSize: moderateScale(12.5), color: colors.textMuted, fontFamily: fonts.regular, marginTop: -spacing(1) },
    search: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing(2),
      backgroundColor: colors.bgTop,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.pill,
      paddingHorizontal: spacing(4),
      paddingVertical: spacing(2.75),
    },
    searchInput: { flex: 1, fontSize: moderateScale(13.5), color: colors.text, fontFamily: fonts.regular, padding: 0 },
    chips: { gap: spacing(2), paddingVertical: spacing(1) },
    grid: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: spacing(5), paddingBottom: spacing(26), gap: spacing(3.5) },
    row: { gap: spacing(3.5) },
    empty: { ...type.caption, color: colors.textFaint, textAlign: 'center', paddingVertical: spacing(10), width: '100%' },
    card: {
      flex: 1,
      backgroundColor: colors.bgTop,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      ...shadow.sm,
    },
    cardTouchable: { padding: spacing(3), gap: spacing(1) },
    photo: {
      height: scale(96),
      borderRadius: radius.sm,
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing(1.5),
    },
    photoEmoji: { fontSize: moderateScale(38) },
    favBtn: {
      position: 'absolute',
      top: spacing(1.5),
      right: spacing(1.5),
      width: scale(26),
      height: scale(26),
      borderRadius: radius.pill,
      backgroundColor: 'rgba(18,22,20,0.4)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    favBtnPressed: { opacity: 0.7 },
    name: { fontSize: moderateScale(13), fontFamily: fonts.bold, color: colors.text },
    metaRow: { gap: 1, marginTop: 1 },
    price: { fontSize: moderateScale(13.5), fontFamily: fonts.extraBold, color: colors.primaryDark },
    store: { fontSize: moderateScale(8.5), fontFamily: fonts.bold, color: colors.textFaint, letterSpacing: 0.3, textTransform: 'uppercase' },
  })
