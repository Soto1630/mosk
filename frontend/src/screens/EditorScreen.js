// Pantalla del editor 3D. Junta el Canvas (Scene3D) con la barra superior y
// los paneles. Para usuarios logueados ahora es una pestaña más de
// MainTabs (antes era una pantalla del Stack que tapaba el tab bar) — el
// menú "☰" (EditorMenuSheet) reemplaza al botón "Guardar" y a la fila de
// botones que tenía la barra superior, con acciones portadas de TopBar.jsx
// del proyecto de referencia (Nuevo proyecto, Guardar, Guardar como, Mis
// proyectos, Vaciar espacio, más los dos placeholders de exportar).
//
// Modo invitado (route.params.guest): sigue siendo una pantalla del Stack
// (empujada desde Bienvenida), sin las 3 pestañas — ver App.js. El diseño
// se hidrata/persiste en AsyncStorage (guestStorage) para no perderlo si el
// usuario cierra la app, y "Guardar" muestra el aviso de iniciar sesión /
// crear cuenta (authGate) en vez de pegarle a la API.
//
// El fondo/niebla del Canvas (canvasBg) usa la paleta estática de
// theme.js a propósito: es el "cielo" del cuarto 3D, parte del diseño del
// espacio, no del tema claro/oscuro de la app — igual que las paredes/piso/
// pasto de Scene3D.js, que tampoco cambian con el tema.
import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert, BackHandler } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { Canvas } from '@react-three/fiber'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { useStore } from '../store/useStore'
import { projectsApi } from '../api/client'
import { useToast } from '../context/ToastContext'
import { useAppTheme } from '../context/SettingsContext'
import { haptics } from '../lib/haptics'
import { guestStorage } from '../lib/guestStorage'
import { promptAuthRequired } from '../lib/authGate'
import Scene3D from '../components/scene/Scene3D'
import TopBar from '../components/TopBar'
import RoomPanel from '../components/RoomPanel'
import PaintSheet from '../components/PaintSheet'
import EditorMenuSheet from '../components/EditorMenuSheet'
import ProjectsSheet from '../components/ProjectsSheet'
import PropertiesPanel from '../components/PropertiesPanel'
import CatalogSheet from '../components/CatalogSheet'
import FurnitureHint from '../components/FurnitureHint'
import PromptModal from '../components/ui/PromptModal'
import { colors as staticColors, spacing } from '../theme/theme'
import { moderateScale, scale } from '../theme/responsive'

const GUEST_SAVE_DEBOUNCE_MS = 700

export default function EditorScreen({ route, navigation }) {
  const { projectId } = route.params ?? {}
  // La ruta "GuestEditor" (ver App.js) es intencionalmente un nombre
  // distinto a "Editor": permite detectar el modo invitado sin depender de
  // un param, y evita que React Navigation confunda esta pantalla con la
  // del editor autenticado cuando cambia el árbol de rutas al loguearse.
  const guest = route.name === 'GuestEditor'
  // El invitado no tiene tab bar (es una pantalla completa del Stack), pero
  // los usuarios logueados sí — el editor ahora vive adentro de MainTabs, y
  // la barra flotante de pestañas se dibuja encima de todo. Sin este
  // margen, el FAB "Agregar mueble" y el popup de mueble seleccionado
  // quedan tapados (o directo debajo, sin poder tocarlos) por la barra.
  const insets = useSafeAreaInsets()
  const tabBarClearance = guest ? 0 : scale(78) + Math.max(insets.bottom, spacing(2))

  const { colors, radius, shadow, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, radius, shadow, fonts), [colors, radius, shadow, fonts])

  const loadProject = useStore((s) => s.loadProject)
  const resetToBlank = useStore((s) => s.resetToBlank)
  const select = useStore((s) => s.select)
  const selectedId = useStore((s) => s.selectedId)
  const movingFurnitureId = useStore((s) => s.movingFurnitureId)
  const storeProjectId = useStore((s) => s.projectId)
  const projectName = useStore((s) => s.projectName)
  const dirty = useStore((s) => s.dirty)
  const toSyncPayload = useStore((s) => s.toSyncPayload)
  const markSynced = useStore((s) => s.markSynced)
  const setProjectMeta = useStore((s) => s.setProjectMeta)
  const clearAll = useStore((s) => s.clearAll)

  const rooms = useStore((s) => s.rooms)
  const furniture = useStore((s) => s.furniture)
  const toast = useToast()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [roomOpen, setRoomOpen] = useState(false)
  const [paintOpen, setPaintOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [projectsOpen, setProjectsOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [saveAsOpen, setSaveAsOpen] = useState(false)
  // 2D primero: se ve el plano completo apenas se entra, y desde ahí se
  // pasa a 3D con el toggle de la barra superior.
  const [view2d, setView2d] = useState(true)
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
      if (!projectId) {
        // Recién entró a la pestaña Editor y todavía no guardó nada — no
        // hay nada que pedirle a la API, arranca con el cuarto en blanco
        // que ya trae useStore por defecto.
        resetToBlank()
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

  const syncToBackend = useCallback(
    async (id, name) => {
      setSaving(true)
      try {
        await projectsApi.sync(id, toSyncPayload())
        setProjectMeta(id, name)
        markSynced()
        haptics.success()
        toast.show('Diseño guardado', 'success')
      } catch (e) {
        haptics.error()
        Alert.alert('No se pudo guardar', e.message)
      } finally {
        setSaving(false)
      }
    },
    [toSyncPayload, setProjectMeta, markSynced, toast]
  )

  const saveAs = useCallback(
    async (rawName) => {
      setSaveAsOpen(false)
      const name = rawName.trim()
      try {
        if (storeProjectId) {
          // Ya existe como proyecto guardado — "Guardar como…" actualiza
          // ESE mismo proyecto (renombrándolo si el nombre cambió) en vez
          // de crear un duplicado. Recién crea uno nuevo cuando todavía no
          // hay ninguno (ej. después de "Nuevo proyecto").
          if (name !== projectName) await projectsApi.rename(storeProjectId, name)
          await syncToBackend(storeProjectId, name)
        } else {
          const project = await projectsApi.create(name)
          await syncToBackend(project.id, name)
        }
      } catch (e) {
        haptics.error()
        Alert.alert('No se pudo guardar', e.message)
      }
    },
    [storeProjectId, projectName, syncToBackend]
  )

  const save = useCallback(() => {
    if (guest) {
      promptAuthRequired(navigation, {
        message:
          'Tu diseño ya se guarda en este celular, pero para tenerlo en tu cuenta (y no perderlo si cambiás de teléfono) necesitás iniciar sesión o crear una cuenta gratis.',
      })
      return
    }
    // Todavía no existe como proyecto guardado — "Guardar" a secas es lo
    // mismo que "Guardar como…" la primera vez.
    if (!storeProjectId) {
      setSaveAsOpen(true)
      return
    }
    syncToBackend(storeProjectId, projectName)
  }, [guest, navigation, storeProjectId, projectName, syncToBackend])

  const newProject = useCallback(() => {
    const go = () => {
      resetToBlank()
      toast.show('Proyecto nuevo', 'info')
    }
    if (dirtyRef.current) {
      Alert.alert('Empezar un proyecto nuevo', 'Tenés cambios sin guardar. Si continuás, se van a perder.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Empezar de cero', style: 'destructive', onPress: go },
      ])
      return
    }
    go()
  }, [resetToBlank, toast])

  const emptySpace = useCallback(() => {
    Alert.alert('Vaciar espacio', '¿Borrar todos los muebles del proyecto actual? Los cuartos no se tocan.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Vaciar', style: 'destructive', onPress: () => clearAll() },
    ])
  }, [clearAll])

  const comingSoon = useCallback(() => toast.show('Próximamente', 'info'), [toast])

  // Gestos de cámara: pellizco (2 dedos, zoom) + pan (1 dedo, orbitar), los
  // dos manejados a mano con react-native-gesture-handler en vez de
  // dejárselos al touch nativo de OrbitControls (ver Scene3D.js:
  // enableRotate/enablePan/enableZoom en false ahí, todo pasa por acá).
  //
  // El pellizco es la versión que confirmaste que andaba bien ("muy bien ni
  // lo toques") — el zoom táctil nativo de OrbitControls "teletransportaba"
  // la cámara. `e.scale` de RNGH es ACUMULATIVO desde que empezó el
  // pellizco, así que se compara contra el último valor visto para sacar el
  // factor incremental de este cuadro.
  const pinchLastScale = useRef(1)
  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      pinchLastScale.current = 1
    })
    .onUpdate((e) => {
      const factor = e.scale / pinchLastScale.current
      pinchLastScale.current = e.scale
      if (Number.isFinite(factor) && factor > 0) useStore.getState().zoomByFactor?.(factor)
    })

  // El pan (antes: `touches.ONE = TOUCH.ROTATE` nativo de OrbitControls) es
  // el que se rompía después de pellizcar — dos reconocedores de gestos
  // nativos separados (RNGH para el pellizco, el "Responder System" de RN
  // que usa react-three-fiber para OrbitControls) compitiendo por los
  // mismos dedos dejaba punteros fantasma. Ahora ambos gestos los maneja
  // RNGH exclusivamente: `minPointers/maxPointers(1)` asegura que este pan
  // se desactive apenas toca un 2do dedo (ahí gana el pellizco), y
  // `Gesture.Simultaneous` de abajo permite que RNGH reconozca los dos a la
  // vez sin que se bloqueen entre sí. `translationX/Y` de RNGH también es
  // acumulativo desde que arrancó el gesto, mismo patrón que `e.scale`.
  const panLastTranslation = useRef({ x: 0, y: 0 })
  const panGesture = Gesture.Pan()
    .minPointers(1)
    .maxPointers(1)
    .onStart(() => {
      panLastTranslation.current = { x: 0, y: 0 }
    })
    .onUpdate((e) => {
      const dx = e.translationX - panLastTranslation.current.x
      const dy = e.translationY - panLastTranslation.current.y
      panLastTranslation.current = { x: e.translationX, y: e.translationY }
      // orbitEnabled se apaga mientras se arrastra un mueble (ver
      // Furniture3D.js: setOrbit(false)/setOrbit(true) en su
      // onPointerDown/endDrag) — antes eso apagaba el `enabled` nativo de
      // OrbitControls; ahora que este pan reemplaza esa ruta, hay que
      // respetar el mismo flag acá, si no arrastrar un mueble con 1 dedo
      // también giraría la cámara al mismo tiempo.
      if (!useStore.getState().orbitEnabled) return
      useStore.getState().rotateByDelta?.(dx, dy)
    })

  const cameraGesture = Gesture.Simultaneous(pinchGesture, panGesture)

  const goBack = useCallback(() => {
    // El diseño de invitado ya queda a salvo en el celular por el
    // autoguardado de arriba, así que no hace falta el chequeo de "cambios
    // sin guardar" que sí tiene sentido para proyectos contra el backend.
    navigation.goBack()
  }, [navigation])

  // El botón físico "atrás" de Android solo tiene un destino real para el
  // invitado (Bienvenida, vía Stack); para usuarios logueados el editor es
  // una pestaña fija, así que se deja el comportamiento default (cambia de
  // pestaña / sale de la app), sin interceptarlo acá.
  useEffect(() => {
    if (!guest) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack()
      return true
    })
    return () => sub.remove()
  }, [guest, goBack])

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator color={colors.primaryDark} size="large" />
      </SafeAreaView>
    )
  }

  return (
    <View style={styles.stage}>
      <GestureDetector gesture={cameraGesture}>
        <Canvas
          shadows
          camera={{ position: [7, 6, 7], fov: 45 }}
          onPointerMissed={() => select(null)}
          style={styles.canvas}
        >
          <color attach="background" args={[staticColors.canvasBg]} />
          <fog attach="fog" args={[staticColors.canvasBg, 22, 58]} />
          <Scene3D view2d={view2d} />
        </Canvas>
      </GestureDetector>

      <SafeAreaView edges={['top']} style={styles.overlayTop} pointerEvents="box-none">
        <TopBar
          projectName={projectName}
          guest={guest}
          onBack={goBack}
          view2d={view2d}
          onToggleView={setView2d}
          onOpenMenu={() => setMenuOpen(true)}
          dirty={dirty}
        />
      </SafeAreaView>

      {!selectedId && !roomOpen && !catalogOpen && (
        <>
          {furniture.length === 0 && <FurnitureHint bottomOffset={tabBarClearance} />}
          <Pressable
            style={({ pressed }) => [styles.fab, { bottom: spacing(8) + tabBarClearance }, pressed && styles.fabPressed]}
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
      <PaintSheet open={paintOpen} onClose={() => setPaintOpen(false)} />
      <CatalogSheet open={catalogOpen} onClose={() => setCatalogOpen(false)} />
      {!guest && <ProjectsSheet open={projectsOpen} onClose={() => setProjectsOpen(false)} />}

      <EditorMenuSheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        guest={guest}
        onOpenRoom={() => setRoomOpen(true)}
        onOpenPaint={() => setPaintOpen(true)}
        onNewProject={newProject}
        onSave={save}
        onSaveAs={() => setSaveAsOpen(true)}
        onOpenProjects={() => setProjectsOpen(true)}
        onExportImage={comingSoon}
        onExportFile={comingSoon}
        onEmptySpace={emptySpace}
      />

      <PromptModal
        visible={saveAsOpen}
        title="Guardar como…"
        subtitle="Elegí un nombre para tu proyecto"
        label="Nombre del proyecto"
        placeholder="Ej: Casa de la playa"
        initialValue={projectName === 'Nuevo diseño' ? '' : projectName}
        confirmLabel="Guardar"
        onCancel={() => setSaveAsOpen(false)}
        onSubmit={saveAs}
      />

      {saving && (
        <View style={styles.savingOverlay} pointerEvents="none">
          <ActivityIndicator color={colors.primaryDark} />
        </View>
      )}

      {/* Mientras se arrastra un mueble (movingFurnitureId) el panel se
          esconde para no taparte la vista; reaparece apenas soltás. */}
      {selectedId && movingFurnitureId !== selectedId && <PropertiesPanel bottomOffset={tabBarClearance} />}
    </View>
  )
}

const makeStyles = (colors, radius, shadow, fonts) =>
  StyleSheet.create({
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
    stage: { flex: 1, backgroundColor: colors.bg },
    canvas: { flex: 1 },
    // El SafeAreaView solo agrega padding-top (para no meterse debajo del
    // notch/batería) — sin fondo propio, esa franja dejaba ver el "cielo"
    // del canvas de atrás (staticColors.canvasBg) en vez del color de la
    // app. Con este backgroundColor, esa franja combina con el tema
    // claro/oscuro en vez de con el canvas.
    overlayTop: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: colors.bg },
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
    fabIcon: { color: colors.onPrimary, fontSize: moderateScale(18), fontFamily: fonts.extraBold },
    fabLabel: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: moderateScale(14) },
    savingOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.08)',
      alignItems: 'center',
      justifyContent: 'center',
    },
  })
