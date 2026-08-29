// Catálogo de muebles, portado de CatalogBar.jsx.
import { useMemo, useState } from 'react'
import { View, Text, Pressable, FlatList, StyleSheet, useWindowDimensions } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useStore } from '../store/useStore'
import { useAuth } from '../context/AuthContext'
import { useAppTheme } from '../context/SettingsContext'
import { CATALOG, CATEGORIES, storeFor } from '../catalog'
import { formatPrice } from '../lib/format'
import { promptAuthRequired } from '../lib/authGate'
import Sheet from './ui/Sheet'
import Chip from './ui/Chip'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

// Tarjetas de ~110px de ancho como referencia: en un celular angosto da 3
// columnas (como antes); en pantallas más anchas (celulares grandes,
// tablets) suma columnas en vez de estirar cada tarjeta hasta verse enorme.
const CARD_TARGET = 110

export default function CatalogSheet({ open, onClose }) {
  const addFurniture = useStore((s) => s.addFurniture)
  const { isAuthenticated } = useAuth()
  const navigation = useNavigation()
  const { colors, type, radius, shadow, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])
  const [cat, setCat] = useState('Todos')
  const items = cat === 'Todos' ? CATALOG : CATALOG.filter((i) => i.cat === cat)
  const { width } = useWindowDimensions()
  const sheetWidth = Math.min(width, 480) // ver theme/ui/Sheet.js: capado a 480 en tablets
  const numColumns = Math.max(3, Math.floor(sheetWidth / CARD_TARGET))

  return (
    <Sheet visible={open} onClose={onClose} icon="🛋️" title="Catálogo" subtitle="Elegí un objeto para añadirlo a la escena">
      <FlatList
        horizontal
        data={['Todos', ...CATEGORIES]}
        keyExtractor={(c) => c}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        renderItem={({ item: c }) => <Chip label={c} active={cat === c} onPress={() => setCat(c)} />}
      />

      <FlatList
        data={items}
        key={`${cat}-${numColumns}`}
        keyExtractor={(i) => i.type}
        numColumns={numColumns}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() => {
              addFurniture(item.type)
              onClose()
            }}
          >
            <View style={styles.cardEmojiWrap}>
              <Text style={styles.cardEmoji}>{item.emoji}</Text>
            </View>
            <Text style={styles.cardStore} numberOfLines={1}>
              {storeFor(item.type)}
            </Text>
            <Text style={styles.cardName} numberOfLines={1}>
              {item.name}
            </Text>
            {isAuthenticated ? (
              <Text style={styles.cardPrice} numberOfLines={1}>
                {formatPrice(item.price)}
              </Text>
            ) : (
              <Pressable
                hitSlop={6}
                onPress={() =>
                  promptAuthRequired(navigation, { message: 'Para ver el precio de los muebles necesitás iniciar sesión o crear una cuenta gratis.' })
                }
              >
                <Text style={styles.cardPriceLocked} numberOfLines={1}>
                  🔒 Ver precio
                </Text>
              </Pressable>
            )}
          </Pressable>
        )}
      />
    </Sheet>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    chips: { paddingHorizontal: spacing(5), gap: spacing(2), paddingVertical: spacing(3) },
    grid: { paddingHorizontal: spacing(4), paddingBottom: spacing(8), gap: spacing(3) },
    row: { gap: spacing(3) },
    card: {
      flex: 1,
      minHeight: 118,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing(1.5),
      paddingVertical: spacing(3),
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      ...shadow.sm,
    },
    cardPressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
    cardEmojiWrap: {
      width: scale(44),
      height: scale(44),
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardEmoji: { fontSize: moderateScale(22) },
    cardStore: { fontSize: moderateScale(9), fontFamily: fonts.semiBold, color: colors.textFaint, textTransform: 'uppercase', letterSpacing: 0.3 },
    cardName: { ...type.caption, color: colors.text, textAlign: 'center', paddingHorizontal: 4 },
    cardPrice: { fontSize: moderateScale(11), fontFamily: fonts.bold, color: colors.primaryDark ?? colors.primary },
    cardPriceLocked: { fontSize: moderateScale(10.5), color: colors.textFaint },
  })
