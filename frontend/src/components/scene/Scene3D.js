// Escena 3D: luces, grilla, cuartos y muebles. Portado de Scene.jsx del
// original — @react-three/drei expone OrbitControls/Grid/OrthographicCamera
// también para nativo (campo "react-native" en su package.json), así que
// esto es casi un calco del original.
import { useMemo } from 'react'
import { OrbitControls, Grid, OrthographicCamera, Sky } from '@react-three/drei'
import { useStore, roomsBounds } from '../../store/useStore'
import RoomMesh3D from './RoomMesh3D'
import Furniture3D from './Furniture3D'
import { colors } from '../../theme/theme'
import { createGroundOnBeforeCompile } from './groundShader'

export default function Scene3D({ view2d }) {
  const rooms = useStore((s) => s.rooms)
  const furniture = useStore((s) => s.furniture)
  const orbitEnabled = useStore((s) => s.orbitEnabled)
  const selectedRoomId = useStore((s) => s.selectedRoomId)
  const selectRoom = useStore((s) => s.selectRoom)
  const select = useStore((s) => s.select)

  const b = roomsBounds(rooms)
  const span = Math.max(b.maxX - b.minX, b.maxZ - b.minZ)
  const gridSize = span + 10
  // El disco de piso va bastante más allá de la grilla y del `far` de la
  // niebla (ver EditorScreen) para que el borde se disuelva en el fondo en
  // vez de cortar en seco.
  const groundRadius = Math.max(gridSize, 60)

  // Variación del pasto con ruido real (ver groundShader.js) en vez de los
  // parches dibujados a mano de antes — se ve orgánico en vez de manchas
  // geométricas, y al ser un solo material no hay superposición de mallas
  // transparentes que parpadee al mover la cámara.
  const groundOnBeforeCompile = useMemo(
    () =>
      createGroundOnBeforeCompile({
        colorLow: colors.canvasGroundDark,
        colorHigh: colors.canvasGroundLight,
        colorFleck: colors.canvasGroundFleck,
        scale: 0.35,
      }),
    []
  )

  const target = useMemo(() => {
    const bb = roomsBounds(rooms)
    return [bb.cx, view2d ? 0 : 0.5, bb.cz]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rooms.length, view2d])

  return (
    <>
      <ambientLight intensity={0.65} />
      <hemisphereLight intensity={0.4} groundColor={colors.canvasGround} />
      <directionalLight
        position={[b.cx + 6, 13, b.cz + 5]}
        intensity={1.15}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      >
        <orthographicCamera attach="shadow-camera" args={[-25, 25, 25, -25, 0.1, 80]} />
      </directionalLight>

      {view2d && (
        <OrthographicCamera makeDefault position={[b.cx, 40, b.cz + 0.001]} zoom={46} near={0.1} far={200} />
      )}

      {/* Cielo procedural (solo en 3D — en el plano 2D la cámara mira
          derecho hacia abajo y nunca se vería). Queda bastante más acá que
          el `far` de la cámara (1000 por defecto) para no cortarse. */}
      {!view2d && (
        <Sky
          distance={450}
          turbidity={8}
          rayleigh={1.2}
          mieCoefficient={0.004}
          mieDirectionalG={0.8}
          inclination={0.55}
          azimuth={0.25}
        />
      )}

      {/* Piso exterior: pasto/terreno con variación de color por ruido real
          (ver groundShader.js) en vez de la grilla técnica flotando en el
          vacío que había antes. Recibe sombra de cuartos/muebles y se funde
          con el fondo hacia el borde gracias a la niebla. */}
      <mesh position={[b.cx, -0.004, b.cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[groundRadius, 96]} />
        <meshStandardMaterial
          color={colors.canvasGround}
          roughness={1}
          onBeforeCompile={groundOnBeforeCompile}
        />
      </mesh>

      {rooms.map((room) => (
        <RoomMesh3D
          key={room.id}
          room={room}
          selected={room.id === selectedRoomId}
          view2d={view2d}
          onSelect={() => {
            selectRoom(room.id)
            select(null)
          }}
        />
      ))}

      {/* La grilla técnica solo ayuda en el plano 2D (medir/alinear desde
          arriba); en 3D ahora hay pasto real, y superponerle una grilla se
          veía como una cancha de fútbol dibujada encima del jardín. */}
      {view2d && (
        <Grid
          args={[gridSize, gridSize]}
          position={[b.cx, 0.002, b.cz]}
          cellSize={0.5}
          cellThickness={0.6}
          cellColor={colors.canvasGridLine}
          sectionSize={1}
          sectionThickness={1}
          sectionColor={colors.canvasGridSection}
          fadeDistance={50}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid
        />
      )}

      {furniture.map((item) => (
        <Furniture3D key={item.id} item={item} />
      ))}

      <OrbitControls
        key={view2d ? '2d' : '3d'}
        makeDefault
        enabled={orbitEnabled}
        enablePan
        enableRotate={!view2d}
        target={target}
        maxPolarAngle={view2d ? Math.PI : Math.PI / 2.05}
        minDistance={2}
        maxDistance={60}
        minZoom={15}
        maxZoom={140}
      />
    </>
  )
}
