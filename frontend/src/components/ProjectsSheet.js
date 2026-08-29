// "Mis proyectos" — antes era la pestaña Inicio (HomeScreen), ahora es un
// panel que se abre desde el menú del editor (igual que ProjectsPanel.jsx
// del proyecto de referencia): elegís un proyecto y se carga en el editor,
// sin salir de la pestaña. Solo tiene sentido logueado (con backend); no se
// monta en modo invitado.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { View, Text, FlatList, Pressable, Alert, ActivityIndicator, StyleSheet } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { projectsApi } from '../api/client'
import { useStore } from '../store/useStore'
import { useToast } from '../context/ToastContext'
import { useAppTheme } from '../context/SettingsContext'
import { haptics } from '../lib/haptics'
import Sheet from './ui/Sheet'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return ''
  }
}

export default function ProjectsSheet({ open, onClose }) {
  const currentId = useStore((s) => s.projectId)
  const loadProject = useStore((s) => s.loadProject)
  const toast = useToast()
  const { colors, type, radius, shadow, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchProjects = useCallback(async () => {
    try {
      const list = await projectsApi.list()
      setProjects(list)
    } catch (e) {
      Alert.alert('No se pudo cargar', e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (open) {
      setLoading(true)
      fetchProjects()
    }
  }, [open, fetchProjects])

  const openProject = async (p) => {
    try {
      const data = await projectsApi.get(p.id)
      loadProject(data)
      haptics.success()
      toast.show(`«${p.name}» abierto`, 'success')
      onClose()
    } catch (e) {
      Alert.alert('No se pudo abrir el proyecto', e.message)
    }
  }

  const deleteProject = (p) => {
    haptics.warning()
    Alert.alert('Eliminar proyecto', `¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await projectsApi.remove(p.id)
            setProjects((prev) => prev.filter((x) => x.id !== p.id))
            if (p.id === currentId) useStore.getState().resetToBlank()
            toast.show('Proyecto eliminado', 'info')
          } catch (e) {
            Alert.alert('No se pudo eliminar', e.message)
          }
        },
      },
    ])
  }

  return (
    <Sheet visible={open} onClose={onClose} icon="📂" title="Mis proyectos">
      {loading ? (
        <ActivityIndicator style={{ marginVertical: spacing(10) }} color={colors.primaryDark} />
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.hint}>Todavía no guardaste ningún proyecto. Usá "Guardar como…" en el menú.</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.row, item.id === currentId && styles.rowActive, pressed && styles.pressed]}
              onPress={() => openProject(item)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.rowName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.rowMeta}>
                  {item.roomCount} cuarto{item.roomCount === 1 ? '' : 's'} · {formatDate(item.updatedAt)}
                </Text>
              </View>
              <Pressable onPress={() => deleteProject(item)} hitSlop={10} style={styles.deleteBtn}>
                <Feather name="trash-2" size={moderateScale(16)} color={colors.textFaint} />
              </Pressable>
            </Pressable>
          )}
        />
      )}
    </Sheet>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    list: { paddingHorizontal: spacing(5), paddingBottom: spacing(8), gap: spacing(2.5) },
    hint: { ...type.caption, color: colors.textFaint, textAlign: 'center', paddingVertical: spacing(8) },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing(3),
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      padding: spacing(3.5),
      borderWidth: 1,
      borderColor: colors.border,
      ...shadow.sm,
    },
    rowActive: { backgroundColor: colors.primarySoft },
    pressed: { opacity: 0.85 },
    rowName: { fontSize: moderateScale(15), fontFamily: fonts.bold, color: colors.text },
    rowMeta: { fontSize: moderateScale(12), color: colors.textMuted, marginTop: 2, fontFamily: fonts.regular },
    deleteBtn: { padding: spacing(1) },
  })
