// Pantalla del editor 3D. Junta el Canvas (Scene3D) con la barra superior y
// los paneles, igual que App.jsx hacía en el proyecto original — la
// diferencia es que acá el proyecto se carga desde el backend al entrar, y
// "Guardar" sincroniza contra la API en vez de escribir en localStorage.
//
// Modo invitado (route.params.guest): no hay projectId de backend. El
// diseño se hidrata/persiste en AsyncStorage (guestStorage) para no
// perderlo si el usuario cierra la app, y "Guardar" — en vez de pegarle a
// la API — muestra el aviso de iniciar sesión / crear cuenta (authGate).
import { useEffect, useRef, useState, useCallback } from 'react'
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert, BackHandler } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Canvas } from '@react-three/fiber'
import { useStore } from '../store/useStore'
import { projectsApi } from '../api/client'
import { useToast } from '../context/ToastContext'
import { haptics } from '../lib/haptics'
import { guestStorage } from '../lib/guestStorage'
import { promptAuthRequired } from '../lib/authGate'
import Scene3D from '../components/scene/Scene3D'
import TopBar from '../components/TopBar'
import RoomPanel from '../components/RoomPanel'
import PropertiesPanel from '../components/PropertiesPanel'
import CatalogSheet from '../components/CatalogSheet'
import FurnitureHint from '../components/FurnitureHint'
import { colors, radius, spacing, shadow, fonts } from '../theme/theme'
import { moderateScale } from '../theme/responsive'

const GUEST_SAVE_DEBOUNCE_MS = 700

export default function EditorScreen({ route, navigation }) {
  const { projectId } = route.params ?? {}
  // La ruta "GuestEditor" (ver App.js) es intencionalmente un nombre
  // distinto a "Editor": permite detectar el modo invitado sin depender de
  // un param, y evita que React Navigation confunda esta pantalla con la
  // del editor autenticado cuando cambia el árbol de rutas al loguearse.
  const guest = route.name === 'GuestEditor'

  const loadProject = useStore((s) => s.loadProject)
  const resetToBlank = useStore((s) => s.resetToBlank)
  const select = useStore((s) => s.select)
  const selectedId = useStore((s) => s.selectedId)
  const movingFurnitureId = useStore((s) => s.movingFurnitureId)
  const projectName = useStore((s) => s.projectName)
  const dirty = useStore((s) => s.dirty)
  const toSyncPayload = useStore((s) => s.toSyncPayload)
  const markSynced = useStore((s) => s.markSynced)

  const rooms = useStore((s) => s.rooms)
  const furniture = useStore((s) => s.furniture)
  const toast = useToast()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [roomOpen, setRoomOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [view2d, setView2d] = useState(false)
  const dirtyRef = useRef(dirty)
  dirtyRef.current = dirty

  useEffect(() => {
    let active = true
    ;(async () => {
      if (guest) {
        const saved = await guestStorage.load()
        if (!active) return
        if (saved) loadProject({ id: null, name: saved.name, rooms: saved.rooms, furniture: saved.furniture })
        else resetToBlank()
        setLoading(false)
        return
      }
      try {
        const data = await projectsApi.get(projectId)
        if (active) loadProject(data)
      } catch (e) {
        Alert.alert('No se pudo abrir el proyecto', e.message, [{ text: 'Volver', onPress: () => navigation.goBack() }])
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
      resetToBlank()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, guest])

  // Autoguardado local del diseño de invitado: cada cambio a cuartos/muebles
  // dispara un guardado a AsyncStorage (con un pequeño debounce para no
  // escribir en cada frame mientras se arrastra un slider). Así, si el
  // usuario cierra la app sin haber iniciado sesión, no pierde el trabajo.
  const guestSaveTimer = useRef(null)
  useEffect(() => {
    if (!guest || loading) return
    if (guestSaveTimer.current) clearTimeout(guestSaveTimer.current)
    guestSaveTimer.current = setTimeout(() => {
      guestStorage.save({ name: projectName, rooms, furniture })
    }, GUEST_SAVE_DEBOUNCE_MS)
    return () => clearTimeout(guestSaveTimer.current)
  }, [guest, loading, rooms, furniture, projectName])

  const save = useCallback(async () => {
    if (guest) {
      promptAuthRequired(navigation, {
        message:
          'Tu diseño ya se guarda en este celular, pero para tenerlo en tu cuenta (y no perderlo si cambiás de teléfono) necesitás iniciar sesión o crear una cuenta gratis.',
      })
      return
    }
    setSaving(true)
    try {
      await projectsApi.sync(projectId, toSyncPayload())
      markSynced()
      haptics.success()
      toast.show('Diseño guardado', 'success')
    } catch (e) {
      haptics.error()
      Alert.alert('No se pudo guardar', e.message)
    } finally {
      setSaving(false)
    }
  }, [guest, navigation, projectId, toSyncPayload, markSynced, toast])

  const goBack = useCallback(() => {
    // El diseño de invitado ya queda a salvo en el celular por el
    // autoguardado de arriba, así que no hace falta el chequeo de "cambios
    // sin guardar" que sí tiene sentido para proyectos contra el backend.
    if (guest || !dirtyRef.current) return navigation.goBack()
    Alert.alert('Cambios sin guardar', 'Tenés cambios sin guardar en este proyecto. ¿Qué querés hacer?', [
      { text: 'Seguir editando', style: 'cancel' },
      { text: 'Descartar y salir', style: 'destructive', onPress: () => navigation.goBack() },
      {
        text: 'Guardar y salir',
        onPress: async () => {
          await save()
          navigation.goBack()
        },
      },
    ])
  }, [guest, navigation, save])

  // Android: el botón físico "atrás" respeta el mismo chequeo de cambios sin guardar.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack()
      return true
    })
    return () => sub.remove()
  }, [goBack])

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </SafeAreaView>
    )
  }

  return (
    <View style={styles.stage}>
      <Canvas
        shadows
        camera={{ position: [7, 6, 7], fov: 45 }}
        onPointerMissed={() => select(null)}
        style={styles.canvas}
      >
        <color attach="background" args={[colors.canvasBg]} />
        <fog attach="fog" args={[colors.canvasBg, 22, 58]} />
        <Scene3D view2d={view2d} />
      </Canvas>

      <SafeAreaView edges={['top']} style={styles.overlayTop} pointerEvents="box-none">
        <TopBar
          projectName={projectName}
          guest={guest}
          onBack={goBack}
          onAddRoom={() => {
            useStore.getState().addRoom()
            setRoomOpen(true)
          }}
          roomOpen={roomOpen}
          onToggleRoom={() => setRoomOpen((v) => !v)}
          view2d={view2d}
          onToggleView={() => setView2d((v) => !v)}
          onSave={save}
          saving={saving}
          dirty={dirty}
        />
      </SafeAreaView>

      {!selectedId && !roomOpen && !catalogOpen && (
        <>
          {furniture.length === 0 && <FurnitureHint />}
          <Pressable
            style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
            onPress={() => {
              haptics.tap()
              setCatalogOpen(true)
            }}
          >
            <Text style={styles.fabIcon}>＋</Text>
            <Text style={styles.fabLabel}>Agregar mueble</Text>
          </Pressable>
        </>
      )}

      <RoomPanel open={roomOpen} onClose={() => setRoomOpen(false)} />
      <CatalogSheet open={catalogOpen} onClose={() => setCatalogOpen(false)} />
      {/* Mientras se arrastra un mueble (movingFurnitureId) el panel se
          esconde para no taparte la vista; reaparece apenas soltás. */}
      {selectedId && movingFurnitureId !== selectedId && <PropertiesPanel />}
    </View>
  )
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  stage: { flex: 1, backgroundColor: colors.bg },
  canvas: { flex: 1 },
  overlayTop: { position: 'absolute', left: 0, right: 0, top: 0 },
  fab: {
    position: 'absolute',
    right: spacing(5),
    bottom: spacing(8),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    backgroundColor: colors.primary,
    paddingHorizontal: spacing(5),
    paddingVertical: spacing(3.5),
    borderRadius: radius.pill,
    ...shadow.glow,
  },
  fabPressed: { opacity: 0.88, transform: [{ scale: 0.97 }] },
  fabIcon: { color: '#fff', fontSize: moderateScale(18), fontFamily: fonts.extraBold },
  fabLabel: { color: '#fff', fontFamily: fonts.bold, fontSize: moderateScale(14) },
})
