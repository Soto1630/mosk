// Pantalla de bienvenida, antes de pedir login. Es la puerta de entrada real
// de la app: la mayoría de la gente va a probar el editor acá mismo, sin
// cuenta, y recién se le pide iniciar sesión / registrarse cuando quiere
// guardar su diseño o ver el costo de los muebles (ver authGate.js).
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import Button from '../components/ui/Button'
import { colors, gradients, radius, spacing, shadow, type, fonts } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

export default function WelcomeScreen({ navigation }) {
  return (
    <LinearGradient colors={gradients.hero} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.wrap}>
          <View style={styles.hero}>
            <View style={styles.logo}>
              <Text style={styles.logoIcon}>📐</Text>
            </View>
            <Text style={styles.brand}>Mosk</Text>
            <Text style={styles.tagline}>Diseñá tu espacio en 3D, totalmente gratis</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Armá tu cuarto ahora mismo</Text>
            <Text style={styles.cardText}>
              Elegí muebles, acomodalos en 3D y probá cómo queda — sin crear cuenta. Cuando quieras guardar tu
              diseño o ver el precio de cada mueble, te la pedimos.
            </Text>

            <Button
              label="Diseñar sin cuenta"
              icon="🏠"
              onPress={() => navigation.navigate('GuestEditor')}
              fullWidth
              style={styles.guestBtn}
            />

            <View style={styles.sep}>
              <View style={styles.sepLine} />
              <Text style={styles.sepText}>o</Text>
              <View style={styles.sepLine} />
            </View>

            <Button label="Iniciar sesión" variant="secondary" onPress={() => navigation.navigate('Login')} fullWidth />

            <Pressable onPress={() => navigation.navigate('Register')} style={styles.linkWrap} hitSlop={8}>
              <Text style={styles.link}>¿No tenés cuenta? <Text style={styles.linkStrong}>Registrate</Text></Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing(6), paddingVertical: spacing(10) },
  hero: { alignItems: 'center', marginBottom: spacing(8) },
  logo: {
    width: scale(64),
    height: scale(64),
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing(4),
    ...shadow.glow,
  },
  logoIcon: { fontSize: moderateScale(30) },
  brand: { ...type.display, color: colors.text },
  tagline: { ...type.body, color: colors.textMuted, marginTop: spacing(1), textAlign: 'center' },
  card: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing(6),
    gap: spacing(3.5),
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.md,
  },
  cardTitle: { ...type.title, fontSize: moderateScale(17), color: colors.text },
  cardText: { fontSize: moderateScale(13.5), color: colors.textMuted, fontFamily: fonts.regular, lineHeight: moderateScale(19) },
  guestBtn: { marginTop: spacing(1) },
  sep: { flexDirection: 'row', alignItems: 'center', gap: spacing(2.5) },
  sepLine: { flex: 1, height: 1, backgroundColor: colors.border },
  sepText: { ...type.caption, color: colors.textFaint },
  linkWrap: { alignItems: 'center', marginTop: spacing(1) },
  link: { color: colors.textMuted, fontSize: moderateScale(13.5), fontFamily: fonts.regular },
  linkStrong: { color: colors.primary, fontFamily: fonts.bold },
})
