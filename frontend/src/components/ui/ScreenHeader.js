// Header simple (volver + título) para las pantallas que cuelgan de
// Configuración (Settings/Terms/Help/Reports) — todas theme-aware, por eso
// toma los colores de useAppTheme() en vez de la paleta estática.
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useAppTheme } from '../../context/SettingsContext'
import { spacing } from '../../theme/theme'
import { moderateScale, scale } from '../../theme/responsive'
import { haptics } from '../../lib/haptics'

export default function ScreenHeader({ title, onBack }) {
  const { colors, type } = useAppTheme()
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }}>
      <View style={styles.row}>
        <Pressable
          onPress={() => {
            haptics.tap()
            onBack()
          }}
          hitSlop={8}
          style={[styles.back, { backgroundColor: colors.surfaceAlt }]}
        >
          <Ionicons name="chevron-back" size={moderateScale(20)} color={colors.text} />
        </Pressable>
        <Text style={[type.title, { fontSize: moderateScale(17), color: colors.text, flex: 1 }]} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.spacer} />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing(5),
    paddingTop: spacing(3),
    paddingBottom: spacing(3),
  },
  back: { width: scale(36), height: scale(36), borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  spacer: { width: scale(36) },
})
