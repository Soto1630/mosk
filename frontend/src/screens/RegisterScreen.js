import { useState } from 'react'
import { View, Text, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { useAuth } from '../context/AuthContext'
import { markPendingGuestImport } from '../lib/guestStorage'
import Field from '../components/ui/Field'
import Button from '../components/ui/Button'
import { colors, gradients, radius, spacing, shadow, type, fonts } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    setError('')
    setLoading(true)
    try {
      await register(name.trim(), email.trim().toLowerCase(), password)
      // Si venía de "Diseñar sin cuenta" y armó algo, ProjectsScreen le va a
      // ofrecer guardarlo como proyecto apenas entre.
      markPendingGuestImport()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <LinearGradient colors={gradients.hero} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.hero}>
              <View style={styles.logo}>
                <Text style={styles.logoIcon}>✨</Text>
              </View>
              <Text style={styles.brand}>Crear cuenta</Text>
              <Text style={styles.tagline}>Tus diseños quedan guardados en la nube</Text>
            </View>

            <View style={styles.card}>
              <Field label="Nombre" icon="🙂" value={name} onChangeText={setName} placeholder="Tu nombre" />
              <Field
                label="Email"
                icon="✉️"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="vos@email.com"
              />
              <Field label="Contraseña" icon="🔒" value={password} onChangeText={setPassword} secureTextEntry placeholder="Mínimo 6 caracteres" />

              {!!error && <Text style={styles.error}>⚠️ {error}</Text>}

              <Button label="Crear cuenta" onPress={submit} loading={loading} disabled={!name || !email || !password} fullWidth style={styles.submit} />

              <Pressable onPress={() => navigation.navigate('Login')} style={styles.linkWrap} hitSlop={8}>
                <Text style={styles.link}>Ya tengo cuenta — <Text style={styles.linkStrong}>iniciar sesión</Text></Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing(6), paddingVertical: spacing(10) },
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
  brand: { ...type.title, fontSize: moderateScale(24), color: colors.text },
  tagline: { ...type.body, color: colors.textMuted, marginTop: spacing(1), textAlign: 'center' },
  card: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing(6),
    gap: spacing(4),
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.md,
  },
  error: { color: colors.danger, fontSize: moderateScale(13), fontFamily: fonts.semiBold },
  submit: { marginTop: spacing(2) },
  linkWrap: { alignItems: 'center', marginTop: spacing(1) },
  link: { color: colors.textMuted, fontSize: moderateScale(13.5), fontFamily: fonts.regular },
  linkStrong: { color: colors.primaryDark, fontFamily: fonts.bold },
})
