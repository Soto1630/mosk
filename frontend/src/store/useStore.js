// Estado global del editor. Es el mismo diseño que store.js del proyecto
// original (3Db/editor-3d): un store de zustand con cuartos + muebles y la
// geometría auxiliar para "pegar" puertas/ventanas a la pared más cercana.
//
// Lo nuevo acá (versión con backend):
//  - `projectId` / `projectName` / `dirty` / `syncing` para saber qué proyecto
//    se está editando y si hay cambios sin guardar en el servidor.
//  - `loadProject(data)` hidrata el store con lo que devuelve GET /projects/:id.
//  - `toSyncPayload()` arma exactamente el body que espera PUT /projects/:id/sync.
import { create } from 'zustand'
import { getDef } from '../catalog'

const uid = (p = 'm') => `${p}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`

const makeRoom = (over = {}) => ({
  id: uid('r'),
  name: 'Cuarto',
  x: 0,
  z: 0,
  width: 6,
  length: 5,
  height: 2.7,
  wallColor: '#eef2f7',
  floorColor: '#cdb89a',
  ...over,
})

// Caja envolvente de todos los cuartos (para encuadrar cámara y limitar muebles).
export const roomsBounds = (rooms) => {
  if (!rooms || !rooms.length) {
    return { minX: -3, maxX: 3, minZ: -2.5, maxZ: 2.5, cx: 0, cz: 0 }
  }
  let minX = Infinity
  let maxX = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity
  for (const r of rooms) {
    minX = Math.min(minX, r.x - r.width / 2)
    maxX = Math.max(maxX, r.x + r.width / 2)
    minZ = Math.min(minZ, r.z - r.length / 2)
    maxZ = Math.max(maxZ, r.z + r.length / 2)
  }
  return { minX, maxX, minZ, maxZ, cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2 }
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

// Cuarto más cercano a un punto (x, z): el que lo contiene, o si no hay
// ninguno, el más cercano por distancia de centros.
export const nearestRoom = (rooms, x, z) => {
  if (!rooms || !rooms.length) return null

  const contains = rooms.find(
    (r) =>
      x >= r.x - r.width / 2 - 1 &&
      x <= r.x + r.width / 2 + 1 &&
      z >= r.z - r.length / 2 - 1 &&
      z <= r.z + r.length / 2 + 1
  )
  if (contains) return contains

  return (
    rooms.reduce((closest, r) => {
      const d = (r.x - x) ** 2 + (r.z - z) ** 2
      return !closest || d < closest.d ? { r, d } : closest
    }, null)?.r ?? null
  )
}

// Dado un punto (x, z), busca el cuarto más cercano y la pared de ese cuarto
// más cercana al punto. Se usa para "pegar" puertas/ventanas a la pared
// correcta con la rotación correspondiente.
export const nearestWall = (rooms, x, z) => {
  const room = nearestRoom(rooms, x, z)
  if (!room) return null

  const halfW = room.width / 2
  const halfL = room.length / 2
  const walls = [
    { axis: 'z', coord: room.z - halfL, rotationY: 0, from: room.x - halfW, to: room.x + halfW },
    { axis: 'z', coord: room.z + halfL, rotationY: Math.PI, from: room.x - halfW, to: room.x + halfW },
    { axis: 'x', coord: room.x - halfW, rotationY: Math.PI / 2, from: room.z - halfL, to: room.z + halfL },
    { axis: 'x', coord: room.x + halfW, rotationY: -Math.PI / 2, from: room.z - halfL, to: room.z + halfL },
  ]

  let wall = walls[0]
  let bestDist = Infinity
  for (const w of walls) {
    const dist = Math.abs((w.axis === 'z' ? z : x) - w.coord)
    if (dist < bestDist) {
      bestDist = dist
      wall = w
    }
  }
  return { room, wall }
}

// Posición + rotación "pegadas" a la pared más cercana a (x, z), respetando
// el ancho del objeto para que no se salga por las esquinas del cuarto.
export const snapToWall = (rooms, x, z, width) => {
  const hit = nearestWall(rooms, x, z)
  if (!hit) return null
  const { room, wall } = hit
  const halfSpan = width / 2
  const along = clamp(wall.axis === 'z' ? x : z, wall.from + halfSpan, wall.to - halfSpan)
  return {
    room,
    wall,
    position: {
      x: wall.axis === 'z' ? along : wall.coord,
      z: wall.axis === 'z' ? wall.coord : along,
    },
    rotationY: wall.rotationY,
  }
}

const initialRoom = makeRoom({ name: 'Sala' })

export const useStore = create((set, get) => ({
  projectId: null,
  projectName: 'Nuevo diseño',
  dirty: false,

  rooms: [initialRoom],
  selectedRoomId: initialRoom.id,
  furniture: [],
  selectedId: null,
  orbitEnabled: true,

  // Zoom continuo: Scene3D registra esta función apenas monta (y de nuevo
  // cada vez que cambia la cámara activa, al pasar de 2D a 3D). Recibe un
  // factor (>1 acerca, <1 aleja) en vez de ser dos pasos fijos — así sirve
  // tanto para los botones +/- (factor fijo por toque) como para el
  // pellizco de 2 dedos (factor incremental por cuadro, ver EditorScreen),
  // que se maneja con react-native-gesture-handler en vez de dejárselo al
  // manejo táctil de OrbitControls (el "teletransporte" al hacer zoom era
  // ese puente táctil de react-three-fiber en nativo, no algo arreglable
  // solo con zoomSpeed/damping).
  zoomByFactor: null,
  setZoomHandler: (zoomByFactor) => set({ zoomByFactor }),

  // Rotación continua (orbitar con 1 dedo): igual patrón que zoomByFactor,
  // pero manejada 100% a mano con react-native-gesture-handler en vez de
  // dejarle el gesto de 1 dedo a `OrbitControls.enableRotate` nativo (ver
  // orbita.md) — el bug era que, al mezclar el pellizco de RNGH con el
  // "Responder System" que usa react-three-fiber para alimentarle toques a
  // OrbitControls, después de pellizcar el reconocedor nativo se quedaba con
  // punteros fantasma y el 1er dedo dejaba de orbitar. Solución: que RNGH
  // maneje TODOS los gestos de cámara (pan de 1 dedo + pinch de 2), y que
  // OrbitControls no escuche touches nunca (enableRotate/enablePan/
  // enableZoom en false) — solo lo usamos como "motor" (target, clamps de
  // distancia/ángulo, damping) al que le seteamos camera.position a mano.
  rotateByDelta: null,
  setRotateHandler: (rotateByDelta) => set({ rotateByDelta }),

  // Id del mueble que se está arrastrando en este instante (o null). Es
  // puramente de UI, no se persiste: mientras el usuario arrastra un mueble
  // por la escena, EditorScreen usa esto para ocultar el panel de
  // propiedades (no molesta la vista mientras mueve el objeto), y lo vuelve
  // a mostrar apenas suelta. Un toque simple (sin arrastre) nunca la activa.
  movingFurnitureId: null,
  setMovingFurniture: (movingFurnitureId) => set({ movingFurnitureId }),

  setOrbit: (orbitEnabled) => set({ orbitEnabled }),

  // ----- Cuartos -----
  addRoom: () =>
    set((s) => {
      const b = roomsBounds(s.rooms)
      const width = 4
      const length = 4
      const room = makeRoom({
        name: `Cuarto ${s.rooms.length + 1}`,
        width,
        length,
        x: b.maxX + width / 2, // se coloca pegado a la derecha
        z: b.cz,
      })
      return { rooms: [...s.rooms, room], selectedRoomId: room.id, dirty: true }
    }),

  updateRoom: (id, patch) =>
    set((s) => ({
      rooms: s.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      dirty: true,
    })),

  removeRoom: (id) =>
    set((s) => {
      if (s.rooms.length <= 1) return s
      const rooms = s.rooms.filter((r) => r.id !== id)
      const furniture = s.furniture.filter((f) => f.roomId !== id)
      return {
        rooms,
        furniture,
        selectedId: furniture.some((f) => f.id === s.selectedId) ? s.selectedId : null,
        selectedRoomId: s.selectedRoomId === id ? rooms[0].id : s.selectedRoomId,
        dirty: true,
      }
    }),

  furnitureCountForRoom: (roomId) => get().furniture.filter((f) => f.roomId === roomId).length,

  selectRoom: (selectedRoomId) => set({ selectedRoomId }),

  // ----- Muebles -----
  addFurniture: (type) => {
    const st = get()
    const def = getDef(type)
    const room = st.rooms.find((r) => r.id === st.selectedRoomId) ?? st.rooms[0]
    const spread = (st.furniture.length % 5) * 0.3
    const id = uid('m')

    let position = { x: (room?.x ?? 0) + spread, y: 0, z: (room?.z ?? 0) + spread }
    let rotationY = 0

    if ((type === 'ventana' || type === 'puerta') && room) {
      const guessX = room.x + spread
      const guessZ = room.z - room.length / 2
      const [fw, fh] = def.footprint
      const snap = snapToWall(st.rooms, guessX, guessZ, fw)
      if (snap) {
        const y = type === 'puerta' ? 0 : Math.min(1.0, Math.max(0.3, snap.room.height - fh - 0.2))
        position = { ...snap.position, y }
        rotationY = snap.rotationY
      }
    }

    set((s) => ({
      furniture: [
        ...s.furniture,
        { id, type, roomId: room?.id ?? null, color: def.color, position, rotationY, scale: 1 },
      ],
      selectedId: id,
      dirty: true,
    }))
    return id
  },

  updateFurniture: (id, patch) =>
    set((s) => ({
      furniture: s.furniture.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      dirty: true,
    })),

  // Mueve un mueble por un delta en el plano, respetando límites y (si es
  // puerta/ventana) volviendo a pegarlo a la pared más cercana. Reemplaza al
  // arrastre táctil libre del original: en móvil se usan botones de flecha
  // en el panel de propiedades en vez de arrastrar con el dedo (evita el
  // conflicto de gestos con la órbita de cámara).
  nudgeFurniture: (id, dx, dz) => {
    const s = get()
    const item = s.furniture.find((f) => f.id === id)
    if (!item) return
    const def = getDef(item.type)
    const [fw, , fd] = def.footprint
    const isWallMounted = item.type === 'ventana' || item.type === 'puerta'

    if (isWallMounted) {
      const snap = snapToWall(s.rooms, item.position.x + dx, item.position.z + dz, fw * item.scale)
      if (!snap) return
      s.updateFurniture(id, {
        position: { ...snap.position, y: item.type === 'ventana' ? item.position.y : 0 },
        rotationY: snap.rotationY,
        roomId: snap.room.id,
      })
      return
    }

    const b = roomsBounds(s.rooms)
    const mx = (fw * item.scale) / 2
    const mz = (fd * item.scale) / 2
    const x = clamp(item.position.x + dx, b.minX + mx, b.maxX - mx)
    const z = clamp(item.position.z + dz, b.minZ + mz, b.maxZ - mz)
    const owner = nearestRoom(s.rooms, x, z)
    s.updateFurniture(id, { position: { x, y: 0, z }, roomId: owner?.id ?? item.roomId })
  },

  removeFurniture: (id) =>
    set((s) => ({
      furniture: s.furniture.filter((f) => f.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
      dirty: true,
    })),

  duplicate: (id) => {
    const f = get().furniture.find((x) => x.id === id)
    if (!f) return
    const nid = uid('m')
    set((s) => ({
      furniture: [
        ...s.furniture,
        { ...f, id: nid, position: { ...f.position, x: f.position.x + 0.5, z: f.position.z + 0.5 } },
      ],
      selectedId: nid,
      dirty: true,
    }))
  },

  setSelectedId: (selectedId) => set({ selectedId }),
  select: (selectedId) => get().setSelectedId(selectedId),

  clearAll: () => set({ furniture: [], selectedId: null, dirty: true }),

  // ----- Integración con el backend -----

  // Hidrata el store con lo que devuelve GET /api/projects/:id.
  loadProject: (data) =>
    set(() => {
      let rooms = Array.isArray(data?.rooms) ? data.rooms : null
      if (!rooms || !rooms.length) rooms = [makeRoom({ name: 'Sala' })]
      rooms = rooms.map((r) => makeRoom(r))

      const roomIds = new Set(rooms.map((r) => r.id))
      const furniture = (Array.isArray(data?.furniture) ? data.furniture : []).map((f) => {
        if (f.roomId && roomIds.has(f.roomId)) return f
        return { ...f, roomId: nearestRoom(rooms, f.position?.x ?? 0, f.position?.z ?? 0)?.id ?? rooms[0].id }
      })

      return {
        projectId: data?.id ?? null,
        projectName: data?.name ?? 'Nuevo diseño',
        rooms,
        selectedRoomId: rooms[0].id,
        furniture,
        selectedId: null,
        dirty: false,
      }
    }),

  setProjectName: (projectName) => set({ projectName, dirty: true }),

  // Actualiza projectId/projectName sin tocar cuartos/muebles — lo usa el
  // menú del editor después de "Guardar como…" (crea el proyecto en el
  // backend y acá solo anota el id/nombre que devolvió la API) y "Nuevo
  // proyecto" (vuelve a null/null antes de resetear el resto).
  setProjectMeta: (projectId, projectName) => set({ projectId, projectName }),

  markSynced: () => set({ dirty: false }),

  // Arma el body exacto que espera PUT /api/projects/:id/sync.
  toSyncPayload: () => {
    const { rooms, furniture } = get()
    return { rooms, furniture }
  },

  resetToBlank: () => {
    // Un cuarto con id generado de nuevo cada vez (no uno fijo como
    // 'room-1'): así "Nuevo proyecto" siempre arranca con una identidad
    // limpia, igual que crear un cuarto con addRoom().
    const room = makeRoom({ name: 'Sala' })
    set({
      projectId: null,
      projectName: 'Nuevo diseño',
      rooms: [room],
      selectedRoomId: room.id,
      furniture: [],
      selectedId: null,
      movingFurnitureId: null,
      dirty: false,
    })
  },
}))
