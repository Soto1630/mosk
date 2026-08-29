// Configuración: tema y tamaño de letra (persistidos y aplicados en vivo vía
// useAppTheme — ver SettingsContext.js), más accesos a Términos y
// condiciones, Soporte y ayuda, y Reportes y recomendaciones.
//
// El color de selección ya no es elegible: en claro es el celeste de
// siempre, en oscuro es el gris neutro (ex "Completo" de daltonismo) — ver
// theme/palettes.js.
import { View, Text, Image, Pressable, ScrollView, StyleSheet } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import Feather from '@expo/vector-icons/Feather'
import { useAppTheme, THEME_MODES, FONT_SIZES } from '../context/SettingsContext'
import { haptics } from '../lib/haptics'
import ScreenHeader from '../components/ui/ScreenHeader'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

const THEME_PREVIEW = { system: ['#F8FBFA', '#232323'], light: ['#F8FBFA'], dark: ['#232323'] }

function SectionCard({ colors, type, title, subtitle, children }) {
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[type.subtitle, { color: colors.text }]}>{title}</Text>
      {!!subtitle && <Text style={[type.caption, { color: colors.textMuted, marginTop: 2 }]}>{subtitle}</Text>}
      <View style={{ marginTop: spacing(3.5), gap: spacing(2.5) }}>{children}</View>
    </View>
  )
}

function RadioRow({ colors, type, label, selected, onPress, right }) {
  return (
    <Pressable
      onPress={() => {
        haptics.tap()
        onPress()
      }}
      style={[styles.radioRow, { borderColor: colors.border, backgroundColor: selected ? colors.primarySoft : 'transparent' }]}
    >
      <Ionicons
        name={selected ? 'radio-button-on' : 'radio-button-off'}
        size={moderateScale(19)}
        color={selected ? colors.primaryDark : colors.textFaint}
      />
      <Text style={[type.body, { color: colors.text, flex: 1 }]}>{label}</Text>
      {right}
    </Pressable>
  )
}

function LinkRow({ colors, type, icon, label, onPress }) {
  return (
    <Pressable
      onPress={() => {
        haptics.tap()
        onPress()
      }}
      style={[styles.linkRow, { borderColor: colors.border, backgroundColor: colors.surface }]}
    >
      <View style={[styles.linkIcon, { backgroundColor: colors.primarySoft }]}>
        <Feather name={icon} size={moderateScale(16)} color={colors.primaryDark} />
      </View>
      <Text style={[type.body, { color: colors.text, flex: 1 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={moderateScale(18)} color={colors.textFaint} />
    </Pressable>
  )
}

export default function SettingsScreen({ navigation }) {
  const { colors, type, themeMode, fontSize, setThemeMode, setFontSize } = useAppTheme()

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader title="Configuración" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.brandRow}>
          <Image source={require('../../assets/mosk-logo.png')} style={styles.brandLogo} resizeMode="cover" />
          <View style={{ flex: 1 }}>
            <Text style={[type.title, { fontSize: moderateScale(19), color: colors.text }]}>Mosk</Text>
            <Text style={[type.caption, { color: colors.textMuted, marginTop: 2 }]}>Editor de interiores en 3D</Text>
          </View>
        </View>

        <SectionCard colors={colors} type={type} title="Tema" subtitle="Automático sigue el modo claro/oscuro de tu celular">
          {THEME_MODES.map((m) => (
            <RadioRow
              key={m.value}
              colors={colors}
              type={type}
              label={m.label}
              selected={themeMode === m.value}
              onPress={() => setThemeMode(m.value)}
              right={
                <View style={styles.swatchRow}>
                  {THEME_PREVIEW[m.value].map((c, i) => (
                    <View key={i} style={[styles.swatch, { backgroundColor: c, borderColor: colors.border }]} />
                  ))}
                </View>
              }
            />
          ))}
        </SectionCard>

        <SectionCard colors={colors} type={type} title="Tamaño de letra">
          <View style={styles.segmentRow}>
            {FONT_SIZES.map((f) => {
              const selected = fontSize === f.value
              return (
                <Pressable
                  key={f.value}
                  onPress={() => {
                    haptics.tap()
                    setFontSize(f.value)
                  }}
                  style={[styles.segment, { borderColor: colors.border, backgroundColor: selected ? colors.primarySoft : colors.surfaceAlt }]}
                >
                  <Text style={{ fontSize: moderateScale(14) * f.scale, fontFamily: type.title.fontFamily, color: selected ? colors.primaryDark : colors.text }}>
                    Aa
                  </Text>
                  <Text style={[type.caption, { color: selected ? colors.primaryDark : colors.textMuted, marginTop: 4 }]}>{f.label}</Text>
                </Pressable>
              )
            })}
          </View>
        </SectionCard>

        <View style={{ gap: spacing(2.5) }}>
          <LinkRow colors={colors} type={type} icon="file-text" label="Términos y condiciones" onPress={() => navigation.navigate('Terms')} />
          <LinkRow colors={colors} type={type} icon="help-circle" label="Soporte y ayuda" onPress={() => navigation.navigate('Help')} />
          <LinkRow colors={colors} type={type} icon="flag" label="Reportes y recomendaciones" onPress={() => navigation.navigate('Reports')} />
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: spacing(5), paddingBottom: spacing(14), gap: spacing(4) },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3), marginBottom: spacing(1) },
  brandLogo: { width: scale(44), height: scale(44), borderRadius: 14 },
  card: { borderRadius: 20, borderWidth: 1, padding: spacing(4.5) },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(2.5), borderWidth: 1.5, borderRadius: 14, padding: spacing(3) },
  swatchRow: { flexDirection: 'row', gap: 6 },
  swatch: { width: scale(16), height: scale(16), borderRadius: 999, borderWidth: 1 },
  segmentRow: { flexDirection: 'row', gap: spacing(2.5) },
  segment: { flex: 1, alignItems: 'center', borderWidth: 1.5, borderRadius: 14, paddingVertical: spacing(3.5) },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3), borderWidth: 1, borderRadius: 16, padding: spacing(3.5) },
  linkIcon: { width: scale(32), height: scale(32), borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
})
