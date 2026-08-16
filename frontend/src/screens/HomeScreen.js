// Pestaña "Inicio" del tab bar (ver MainTabs.js): lista de proyectos del
// usuario logueado. Reemplaza a la vieja ProjectsScreen — la diferencia es
// que crear un diseño y ver el perfil ahora son pestañas propias (Crear /
// Perfil), así que acá ya no hay botón flotante "+" ni avatar en el header.
import { useCallback, useMemo, useState } from 'react'
import { View, Text, FlatList, Pressable, StyleSheet, Alert, ActivityIndicator, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import Feather from '@expo/vector-icons/Feather'
import { projectsApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useAppTheme } from '../context/SettingsContext'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return ''
  }
}

const ACCENTS = ['#0E7A9B', '#55C0DE', '#2F9C74', '#7ED9B8', '#3B82A6']
const accentFor = (id) => ACCENTS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % ACCENTS.length]

export default function HomeScreen({ navigation }) {
  const { user } = useAuth()
  const toast = useToast()
  const { colors, type, radius, shadow, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchProjects = useCallback(async () => {
    try {
      const list = await projectsApi.list()
      setProjects(list)
    } catch (e) {
      Alert.alert('No se pudo cargar', e.message)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      let active = true
      setLoading(true)
      fetchProjects().finally(() => active && setLoading(false))
      return () => {
        active = false
      }
    }, [fetchProjects])
  )

  const onRefresh = async () => {
    setRefreshing(true)
    await fetchProjects()
    setRefreshing(false)
  }

  const deleteProject = (project) => {
    Alert.alert('Eliminar proyecto', `¿Eliminar "${project.name}"? Esta acción no se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await projectsApi.remove(project.id)
            setProjects((prev) => prev.filter((p) => p.id !== project.id))
            toast.show('Proyecto eliminado', 'info')
          } catch (e) {
            Alert.alert('No se pudo eliminar', e.message)
          }
        },
      },
    ])
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brandIcon}>
            <Text style={styles.brandIconText}>📐</Text>
          </View>
          <View>
            <Text style={styles.title}>Mosk</Text>
            <Text style={styles.subtitle}>Hola, {user?.name?.split(' ')[0]}</Text>
          </View>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: spacing(14) }} color={colors.primary} />
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          ListHeaderComponent={
            projects.length > 0 ? <Text style={styles.sectionLabel}>{projects.length} diseño{projects.length === 1 ? '' : 's'}</Text> : null
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🏠</Text>
              <Text style={styles.emptyTitle}>Todavía no tenés proyectos</Text>
              <Text style={styles.emptyText}>Tocá "Crear" abajo para armar tu primer diseño</Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() => navigation.navigate('Editor', { projectId: item.id })}
              onLongPress={() => deleteProject(item)}
            >
              <View style={[styles.cardIcon, { backgroundColor: accentFor(item.id) + '1c' }]}>
                <Text style={{ fontSize: moderateScale(20) }}>📐</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.cardMeta}>
                  {item.roomCount} cuarto{item.roomCount === 1 ? '' : 's'} · {formatDate(item.updatedAt)}
                </Text>
              </View>
              <Pressable onPress={() => deleteProject(item)} hitSlop={10} style={styles.cardDelete}>
                <Feather name="trash-2" size={moderateScale(17)} color={colors.textFaint} />
              </Pressable>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing(5),
    paddingTop: spacing(3),
    paddingBottom: spacing(4),
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  brandIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.glow,
  },
  brandIconText: { fontSize: moderateScale(18) },
  title: { ...type.title, fontSize: moderateScale(18), color: colors.text },
  subtitle: { fontSize: moderateScale(12.5), color: colors.textMuted, marginTop: 1, fontFamily: fonts.regular },
  sectionLabel: { ...type.label, color: colors.textFaint, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: spacing(2) },
  list: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: spacing(5), paddingBottom: spacing(26), gap: spacing(2.5) },
  empty: { paddingTop: spacing(16), alignItems: 'center', gap: spacing(1) },
  emptyEmoji: { fontSize: moderateScale(40), marginBottom: spacing(2) },
  emptyTitle: { ...type.subtitle, fontSize: moderateScale(15), color: colors.text },
  emptyText: { fontSize: moderateScale(13), color: colors.textMuted, fontFamily: fonts.regular },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3.5),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing(3.5),
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.sm,
  },
  cardPressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  cardIcon: { width: scale(44), height: scale(44), borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: moderateScale(15), fontFamily: fonts.bold, color: colors.text },
  cardMeta: { fontSize: moderateScale(12), color: colors.textMuted, marginTop: 2, fontFamily: fonts.regular },
  cardDelete: { padding: spacing(1) },
})
