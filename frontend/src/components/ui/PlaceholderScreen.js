// Pantalla "todavía no hay nada acá" — la usan Help y Reports mientras no
// tengan contenido real (ver SettingsScreen.js).
import { View, Text, StyleSheet } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { useAppTheme } from '../../context/SettingsContext'
import ScreenHeader from './ScreenHeader'
import { spacing } from '../../theme/theme'
import { scale, moderateScale } from '../../theme/responsive'

export default function PlaceholderScreen({ navigation, title, icon, text }) {
  const { colors, type } = useAppTheme()
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader title={title} onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <View style={[styles.iconWrap, { backgroundColor: colors.surfaceAlt }]}>
          <Feather name={icon} size={moderateScale(28)} color={colors.textFaint} />
        </View>
        <Text style={[type.subtitle, { color: colors.text, fontSize: moderateScale(15) }]}>Todavía no hay nada acá</Text>
        <Text style={[type.body, { color: colors.textMuted, textAlign: 'center' }]}>{text}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing(3), paddingHorizontal: spacing(10) },
  iconWrap: { width: scale(64), height: scale(64), borderRadius: 999, alignItems: 'center', justifyContent: 'center', marginBottom: spacing(1) },
})
