// Pestaña "Perfil" del tab bar. Antes esto era ProfileSheet, una hoja que se
// abría al tocar el avatar en "Mis proyectos" — ahora es su propia sección
// (pedido explícito: una pantalla dedicada solo para ver/editar el perfil),
// con la misma lógica de siempre (foto, copiar email, cerrar sesión), más el
// acceso a Configuración (ícono de sliders, arriba a la derecha).
import { useState, useCallback, useMemo } from 'react'
import { View, Text, Image, Pressable, Alert, ActivityIndicator, ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import * as ImagePicker from 'expo-image-picker'
import * as Clipboard from 'expo-clipboard'
import Ionicons from '@expo/vector-icons/Ionicons'
import Feather from '@expo/vector-icons/Feather'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useAppTheme } from '../context/SettingsContext'
import { authApi, resolveMediaUrl, projectsApi } from '../api/client'
import { haptics } from '../lib/haptics'
import Button from '../components/ui/Button'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

function formatMemberSince(iso) {
  if (!iso) return null
  try {
    return new Date(iso).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
  } catch {
    return null
  }
}

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuth()
  const toast = useToast()
  const navigation = useNavigation()
  const { colors, type, radius, shadow, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])
  const [uploading, setUploading] = useState(false)
  const [projectCount, setProjectCount] = useState(0)

  useFocusEffect(
    useCallback(() => {
      let active = true
      projectsApi
        .list()
        .then((list) => active && setProjectCount(list.length))
        .catch(() => {})
      return () => {
        active = false
      }
    }, [])
  )

  const initial = (user?.name || '?').trim().charAt(0).toUpperCase()
  const memberSince = formatMemberSince(user?.createdAt)
  const avatarUri = resolveMediaUrl(user?.avatarUrl)

  const pickPhoto = async () => {
    haptics.tap()
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert(
        'Necesitamos acceso a tus fotos',
        'Para elegir una foto de perfil, habilitá el permiso de galería en los ajustes del celular.'
      )
      return
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    })
    if (result.canceled || !result.assets?.[0]) return

    setUploading(true)
    try {
      const { user: updated } = await authApi.uploadAvatar(result.assets[0])
      updateUser(updated)
      haptics.success()
      toast.show('Foto de perfil actualizada', 'success')
    } catch (e) {
      haptics.error()
      Alert.alert('No se pudo subir la foto', e.message)
    } finally {
      setUploading(false)
    }
  }

  const confirmLogout = () => {
    haptics.tap()
    Alert.alert('Cerrar sesión', `¿Seguro que querés salir, ${user?.name?.split(' ')[0]}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: () => logout() },
    ])
  }

  const copyEmail = async () => {
    haptics.tap()
    if (!user?.email) return
    await Clipboard.setStringAsync(user.email)
    toast.show('Email copiado al portapapeles', 'info')
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.headerRow}>
          <Text style={styles.screenTitle}>Perfil</Text>
          <Pressable
            onPress={() => {
              haptics.tap()
              navigation.navigate('Settings')
            }}
            hitSlop={8}
            style={styles.settingsBtn}
          >
            <Feather name="sliders" size={moderateScale(19)} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Pressable onPress={pickPhoto} disabled={uploading} style={styles.avatarWrap}>
            <View style={styles.avatar}>
              {avatarUri ? <Image source={{ uri: avatarUri }} style={styles.avatarImg} /> : <Text style={styles.avatarText}>{initial}</Text>}
              {uploading && (
                <View style={styles.avatarOverlay}>
                  <ActivityIndicator color="#fff" />
                </View>
              )}
            </View>
            <Pressable onPress={pickPhoto} hitSlop={6} style={styles.editBadge}>
              <Ionicons name="camera" size={moderateScale(13)} color={colors.onPrimary} />
            </Pressable>
          </Pressable>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email} onPress={copyEmail} suppressHighlighting>
            {user?.email} · <Text style={styles.copyHint}>copiar</Text>
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{projectCount}</Text>
            <Text style={styles.statLabel}>Proyecto{projectCount === 1 ? '' : 's'}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>🔒</Text>
            <Text style={styles.statLabel}>Cuenta segura</Text>
          </View>
        </View>

        {!!memberSince && <Text style={styles.since}>Miembro desde {memberSince}</Text>}

        <Button label="Cerrar sesión" icon="🚪" variant="danger" onPress={confirmLogout} fullWidth style={styles.logoutBtn} />
      </ScrollView>
    </SafeAreaView>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    body: {
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
      paddingHorizontal: spacing(5),
      paddingTop: spacing(3),
      paddingBottom: spacing(26),
      gap: spacing(5),
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    screenTitle: { ...type.title, fontSize: moderateScale(18), color: colors.text },
    settingsBtn: {
      width: scale(38),
      height: scale(38),
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    hero: { alignItems: 'center', gap: spacing(1.5), paddingVertical: spacing(2) },
    avatarWrap: { marginBottom: spacing(2) },
    avatar: {
      width: scale(84),
      height: scale(84),
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      ...shadow.glow,
    },
    avatarImg: { width: '100%', height: '100%' },
    avatarText: { color: colors.onPrimary, fontSize: moderateScale(32), fontFamily: fonts.extraBold },
    avatarOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
    editBadge: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: scale(28),
      height: scale(28),
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.surface,
      ...shadow.sm,
    },
    name: { ...type.title, fontSize: moderateScale(19), color: colors.text },
    email: { ...type.body, color: colors.textMuted },
    copyHint: { color: colors.primaryDark, fontFamily: fonts.bold },
    statsRow: { flexDirection: 'row', gap: spacing(3) },
    statCard: {
      flex: 1,
      alignItems: 'center',
      gap: spacing(1),
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.md,
      paddingVertical: spacing(4),
      borderWidth: 1,
      borderColor: colors.border,
    },
    statValue: { fontSize: moderateScale(20), fontFamily: fonts.extraBold, color: colors.primaryDark },
    statLabel: { ...type.caption, color: colors.textMuted },
    since: { ...type.caption, color: colors.textFaint, textAlign: 'center' },
    logoutBtn: { marginTop: spacing(1) },
  })
