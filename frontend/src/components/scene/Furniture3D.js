// Geometría de cada mueble, portada casi literal desde Furniture.jsx del
// proyecto original: son primitivas de three.js (cajas/cilindros/esferas)
// armadas con JSX de @react-three/fiber, que funciona igual en web y en
// nativo (Metro resuelve @react-three/fiber al build "native/..." por el
// campo "react-native" del package.json de la librería).
//
// Lo que SÍ cambia respecto al original: en vez de arrastre libre con el
// dedo (que en un canvas 3D nativo choca con el gesto de orbitar la cámara),
// acá el mueble solo se selecciona al tocarlo; moverlo, rotarlo y
// escalarlo se hace con los controles del panel de propiedades.
import { useRef } from 'react'
import { Plane, Vector3 } from 'three'
import { useStore, roomsBounds, nearestRoom, snapToWall } from '../../store/useStore'
import { getDef } from '../../catalog'

const GRID = 0.1 // snap de 10 cm al mover, igual que en el original
const snapGrid = (v) => Math.round(v / GRID) * GRID
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

function shade(hex, factor) {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = clamp(Math.round(((n >> 16) & 255) * factor), 0, 255)
  const g = clamp(Math.round(((n >> 8) & 255) * factor), 0, 255)
  const b = clamp(Math.round((n & 255) * factor), 0, 255)
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)
}

function Bx({ p, s, c }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={0.7} />
    </mesh>
  )
}

function Cyl({ p, args, c, rot }) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <cylinderGeometry args={args} />
      <meshStandardMaterial color={c} roughness={0.6} />
    </mesh>
  )
}

function Sph({ p, r, c }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <sphereGeometry args={[r, 18, 18]} />
      <meshStandardMaterial color={c} roughness={0.8} />
    </mesh>
  )
}

const corners = (x, z) => [[-x, -z], [x, -z], [-x, z], [x, z]]

function Ventana() {
  const frameColor = '#8B6343'
  const glassColor = '#a8d8ea'

  return (
    <group>
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.08, 0.02]} />
        <meshStandardMaterial color={frameColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.08, 0.02]} />
        <meshStandardMaterial color={frameColor} roughness={0.8} />
      </mesh>
      <mesh position={[-0.56, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.8, 0.02]} />
        <meshStandardMaterial color={frameColor} roughness={0.8} />
      </mesh>
      <mesh position={[0.56, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.8, 0.02]} />
        <meshStandardMaterial color={frameColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.4, 0.001]} castShadow receiveShadow>
        <planeGeometry args={[1.08, 0.68]} />
        <meshStandardMaterial color={glassColor} opacity={0.3} transparent roughness={0.1} metalness={0} />
      </mesh>
    </group>
  )
}

function Pieces({ type, color }) {
  const dark = shade(color, 0.65)
  const light = shade(color, 1.15)

  switch (type) {
    case 'silla':
      return (
        <group>
          {corners(0.2, 0.2).map(([x, z], i) => (
            <Bx key={i} p={[x, 0.225, z]} s={[0.05, 0.45, 0.05]} c={dark} />
          ))}
          <Bx p={[0, 0.48, 0]} s={[0.5, 0.06, 0.5]} c={color} />
          <Bx p={[0, 0.7, -0.22]} s={[0.5, 0.45, 0.06]} c={color} />
        </group>
      )

    case 'mesa':
      return (
        <group>
          <Bx p={[0, 0.74, 0]} s={[1.2, 0.06, 0.8]} c={color} />
          {corners(0.55, 0.35).map(([x, z], i) => (
            <Bx key={i} p={[x, 0.37, z]} s={[0.08, 0.72, 0.08]} c={dark} />
          ))}
        </group>
      )

    case 'mesa_comedor':
      return (
        <group>
          <Bx p={[0, 0.74, 0]} s={[1.8, 0.07, 1.0]} c={color} />
          {corners(0.82, 0.42).map(([x, z], i) => (
            <Bx key={i} p={[x, 0.37, z]} s={[0.1, 0.72, 0.1]} c={dark} />
          ))}
        </group>
      )

    case 'mesa_centro':
      return (
        <group>
          <Bx p={[0, 0.38, 0]} s={[1.1, 0.06, 0.6]} c={color} />
          {corners(0.48, 0.24).map(([x, z], i) => (
            <Bx key={i} p={[x, 0.18, z]} s={[0.07, 0.36, 0.07]} c={dark} />
          ))}
        </group>
      )

    case 'sofa':
      return (
        <group>
          <Bx p={[0, 0.15, 0.05]} s={[2.0, 0.3, 0.9]} c={color} />
          <Bx p={[-0.45, 0.39, 0.1]} s={[0.85, 0.18, 0.7]} c={light} />
          <Bx p={[0.45, 0.39, 0.1]} s={[0.85, 0.18, 0.7]} c={light} />
          <Bx p={[0, 0.55, -0.35]} s={[2.0, 0.5, 0.2]} c={color} />
          <Bx p={[-0.9, 0.3, 0.05]} s={[0.2, 0.5, 0.9]} c={color} />
          <Bx p={[0.9, 0.3, 0.05]} s={[0.2, 0.5, 0.9]} c={color} />
        </group>
      )

    case 'sillon':
      return (
        <group>
          <Bx p={[0, 0.15, 0.05]} s={[1.0, 0.3, 0.9]} c={color} />
          <Bx p={[0, 0.39, 0.1]} s={[0.7, 0.18, 0.7]} c={light} />
          <Bx p={[0, 0.55, -0.35]} s={[1.0, 0.5, 0.2]} c={color} />
          <Bx p={[-0.42, 0.3, 0.05]} s={[0.16, 0.5, 0.9]} c={color} />
          <Bx p={[0.42, 0.3, 0.05]} s={[0.16, 0.5, 0.9]} c={color} />
        </group>
      )

    case 'cama':
      return (
        <group>
          <Bx p={[0, 0.15, 0]} s={[1.6, 0.3, 2.0]} c={dark} />
          <Bx p={[0, 0.39, 0.05]} s={[1.5, 0.18, 1.85]} c={light} />
          <Bx p={[-0.38, 0.53, -0.75]} s={[0.6, 0.1, 0.35]} c={'#ffffff'} />
          <Bx p={[0.38, 0.53, -0.75]} s={[0.6, 0.1, 0.35]} c={'#ffffff'} />
          <Bx p={[0, 0.55, -1.0]} s={[1.6, 0.9, 0.1]} c={color} />
        </group>
      )

    case 'mesa_noche':
      return (
        <group>
          <Bx p={[0, 0.2, 0]} s={[0.5, 0.4, 0.4]} c={color} />
          <Bx p={[0, 0.42, 0]} s={[0.54, 0.04, 0.44]} c={light} />
          <Bx p={[0, 0.28, 0.21]} s={[0.06, 0.06, 0.02]} c={dark} />
        </group>
      )

    case 'armario':
      return (
        <group>
          <Bx p={[0, 1.0, 0]} s={[1.2, 2.0, 0.6]} c={color} />
          <Bx p={[-0.3, 1.0, 0.31]} s={[0.56, 1.9, 0.02]} c={light} />
          <Bx p={[0.3, 1.0, 0.31]} s={[0.56, 1.9, 0.02]} c={light} />
          <Bx p={[-0.04, 1.0, 0.33]} s={[0.03, 0.2, 0.03]} c={dark} />
          <Bx p={[0.04, 1.0, 0.33]} s={[0.03, 0.2, 0.03]} c={dark} />
        </group>
      )

    case 'comoda':
      return (
        <group>
          <Bx p={[0, 0.43, 0]} s={[1.0, 0.86, 0.5]} c={color} />
          <Bx p={[0, 0.88, 0]} s={[1.06, 0.05, 0.54]} c={light} />
          {[0.22, 0.46, 0.7].map((y, i) => (
            <group key={i}>
              <Bx p={[0, y, 0.26]} s={[0.86, 0.2, 0.02]} c={light} />
              <Bx p={[0, y, 0.28]} s={[0.18, 0.03, 0.03]} c={dark} />
            </group>
          ))}
        </group>
      )

    case 'estanteria':
      return (
        <group>
          <Bx p={[-0.475, 0.9, 0]} s={[0.05, 1.8, 0.3]} c={color} />
          <Bx p={[0.475, 0.9, 0]} s={[0.05, 1.8, 0.3]} c={color} />
          <Bx p={[0, 0.9, -0.135]} s={[1.0, 1.8, 0.03]} c={dark} />
          {[0.05, 0.47, 0.9, 1.33, 1.75].map((y, i) => (
            <Bx key={i} p={[0, y, 0]} s={[0.95, 0.04, 0.28]} c={color} />
          ))}
        </group>
      )

    case 'taburete':
      return (
        <group>
          <Cyl p={[0, 0.58, 0]} args={[0.2, 0.2, 0.05, 24]} c={color} />
          {corners(0.13, 0.13).map(([x, z], i) => (
            <Cyl key={i} p={[x, 0.28, z]} args={[0.02, 0.02, 0.56, 12]} c={dark} />
          ))}
        </group>
      )

    case 'escritorio':
      return (
        <group>
          <Bx p={[0, 0.74, 0]} s={[1.4, 0.05, 0.7]} c={color} />
          <Bx p={[-0.65, 0.37, 0]} s={[0.05, 0.72, 0.66]} c={color} />
          <Bx p={[0.65, 0.37, 0]} s={[0.05, 0.72, 0.66]} c={color} />
          <Bx p={[0.35, 0.55, 0]} s={[0.5, 0.32, 0.6]} c={shade(color, 0.85)} />
          <Bx p={[0.35, 0.6, 0.3]} s={[0.14, 0.03, 0.03]} c={dark} />
        </group>
      )

    case 'silla_oficina':
      return (
        <group>
          <Cyl p={[0, 0.05, 0]} args={[0.32, 0.32, 0.06, 5]} c={dark} />
          <Cyl p={[0, 0.36, 0]} args={[0.04, 0.04, 0.55, 12]} c={dark} />
          <Bx p={[0, 0.64, 0]} s={[0.5, 0.1, 0.5]} c={color} />
          <Bx p={[0, 0.92, -0.22]} s={[0.5, 0.5, 0.08]} c={color} />
        </group>
      )

    case 'refrigerador':
      return (
        <group>
          <Bx p={[0, 0.9, 0]} s={[0.7, 1.8, 0.7]} c={color} />
          <Bx p={[0, 1.25, 0.36]} s={[0.6, 1.0, 0.02]} c={light} />
          <Bx p={[0, 0.5, 0.36]} s={[0.6, 0.7, 0.02]} c={light} />
          <Bx p={[0.26, 1.25, 0.38]} s={[0.04, 0.3, 0.04]} c={shade(color, 0.6)} />
          <Bx p={[0.26, 0.5, 0.38]} s={[0.04, 0.25, 0.04]} c={shade(color, 0.6)} />
        </group>
      )

    case 'estufa':
      return (
        <group>
          <Bx p={[0, 0.45, 0]} s={[0.6, 0.9, 0.6]} c={color} />
          <Bx p={[0, 0.91, 0]} s={[0.62, 0.04, 0.62]} c={shade(color, 1.4)} />
          {corners(0.13, 0.13).map(([x, z], i) => (
            <Cyl key={i} p={[x, 0.94, z]} args={[0.08, 0.08, 0.02, 16]} c={shade(color, 0.5)} />
          ))}
          <Bx p={[0, 0.5, 0.31]} s={[0.5, 0.5, 0.02]} c={shade(color, 1.7)} />
          <Bx p={[0, 0.78, 0.32]} s={[0.4, 0.04, 0.03]} c={shade(color, 0.5)} />
        </group>
      )

    case 'fregadero':
      return (
        <group>
          <Bx p={[0, 0.42, 0]} s={[1.2, 0.84, 0.58]} c={color} />
          <Bx p={[0, 0.87, 0]} s={[1.24, 0.06, 0.62]} c={shade(color, 1.4)} />
          <Bx p={[0, 0.86, 0.02]} s={[0.5, 0.1, 0.38]} c={'#c9ced4'} />
          <Cyl p={[0, 0.92, -0.2]} args={[0.02, 0.02, 0.14, 10]} c={'#9aa3ad'} />
          <Cyl p={[0, 0.99, -0.16]} args={[0.02, 0.02, 0.12, 10]} c={'#9aa3ad'} rot={[Math.PI / 2.3, 0, 0]} />
          <Bx p={[-0.3, 0.42, 0.3]} s={[0.5, 0.7, 0.02]} c={shade(color, 1.12)} />
          <Bx p={[0.3, 0.42, 0.3]} s={[0.5, 0.7, 0.02]} c={shade(color, 1.12)} />
        </group>
      )

    case 'gabinete':
      return (
        <group>
          <Bx p={[0, 0.42, 0]} s={[0.8, 0.84, 0.58]} c={color} />
          <Bx p={[0, 0.87, 0]} s={[0.84, 0.06, 0.62]} c={shade(color, 1.4)} />
          <Bx p={[-0.19, 0.42, 0.3]} s={[0.34, 0.74, 0.02]} c={shade(color, 1.12)} />
          <Bx p={[0.19, 0.42, 0.3]} s={[0.34, 0.74, 0.02]} c={shade(color, 1.12)} />
          <Bx p={[-0.02, 0.42, 0.32]} s={[0.02, 0.12, 0.02]} c={dark} />
          <Bx p={[0.02, 0.42, 0.32]} s={[0.02, 0.12, 0.02]} c={dark} />
        </group>
      )

    case 'isla_cocina':
      return (
        <group>
          <Bx p={[0, 0.42, 0]} s={[1.6, 0.84, 0.9]} c={color} />
          <Bx p={[0, 0.875, 0]} s={[1.68, 0.07, 0.98]} c={shade(color, 1.4)} />
          {[-0.5, 0, 0.5].map((x, i) => (
            <Bx key={i} p={[x, 0.42, 0.46]} s={[0.46, 0.74, 0.02]} c={shade(color, 1.12)} />
          ))}
        </group>
      )

    case 'microondas':
      return (
        <group>
          <Bx p={[0, 0.15, 0]} s={[0.5, 0.3, 0.35]} c={color} />
          <Bx p={[-0.06, 0.15, 0.18]} s={[0.32, 0.24, 0.02]} c={'#11151c'} />
          <Bx p={[0.17, 0.15, 0.18]} s={[0.12, 0.24, 0.02]} c={shade(color, 1.5)} />
        </group>
      )

    case 'lavadora':
      return (
        <group>
          <Bx p={[0, 0.425, 0]} s={[0.6, 0.85, 0.6]} c={color} />
          <Bx p={[0, 0.86, 0]} s={[0.6, 0.06, 0.6]} c={shade(color, 1.05)} />
          <Cyl p={[0, 0.45, 0.31]} args={[0.22, 0.22, 0.04, 26]} c={'#aeb6c2'} rot={[Math.PI / 2, 0, 0]} />
          <Cyl p={[0, 0.45, 0.33]} args={[0.16, 0.16, 0.02, 26]} c={'#5b6573'} rot={[Math.PI / 2, 0, 0]} />
          <Bx p={[0.18, 0.8, 0.31]} s={[0.18, 0.05, 0.02]} c={dark} />
        </group>
      )

    case 'inodoro':
      return (
        <group>
          <Bx p={[0, 0.45, -0.22]} s={[0.4, 0.5, 0.18]} c={color} />
          <Cyl p={[0, 0.22, 0.05]} args={[0.2, 0.16, 0.44, 24]} c={color} />
          <Cyl p={[0, 0.46, 0.05]} args={[0.22, 0.22, 0.06, 24]} c={light} />
        </group>
      )

    case 'banera':
      return (
        <group>
          <Bx p={[0, 0.3, 0]} s={[1.7, 0.6, 0.75]} c={color} />
          <Bx p={[0, 0.62, 0]} s={[1.5, 0.06, 0.58]} c={'#bfe3ef'} />
        </group>
      )

    case 'lavamanos':
      return (
        <group>
          <Cyl p={[0, 0.4, 0]} args={[0.12, 0.16, 0.8, 20]} c={color} />
          <Bx p={[0, 0.84, 0]} s={[0.6, 0.14, 0.45]} c={light} />
          <Bx p={[0, 0.86, 0]} s={[0.4, 0.06, 0.28]} c={'#bfe3ef'} />
          <Cyl p={[0, 0.96, -0.16]} args={[0.02, 0.02, 0.16, 10]} c={'#9aa3ad'} />
        </group>
      )

    case 'lampara':
      return (
        <group>
          <Cyl p={[0, 0.02, 0]} args={[0.18, 0.18, 0.04, 24]} c={shade(color, 0.5)} />
          <Cyl p={[0, 0.72, 0]} args={[0.025, 0.025, 1.4, 16]} c={shade(color, 0.5)} />
          <mesh position={[0, 1.48, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.22, 0.32, 24]} />
            <meshStandardMaterial color={'#f6e8b8'} emissive={'#f3d98a'} emissiveIntensity={0.6} />
          </mesh>
        </group>
      )

    case 'planta':
      return (
        <group>
          <Cyl p={[0, 0.18, 0]} args={[0.18, 0.14, 0.36, 22]} c={'#b5651d'} />
          <Sph p={[0, 0.75, 0]} r={0.34} c={shade(color, 0.9)} />
          <Sph p={[0.18, 1.0, 0.05]} r={0.26} c={color} />
          <Sph p={[-0.16, 1.05, -0.08]} r={0.24} c={shade(color, 1.1)} />
        </group>
      )

    case 'planta_pequena':
      return (
        <group>
          <Cyl p={[0, 0.12, 0]} args={[0.13, 0.1, 0.24, 18]} c={'#b5651d'} />
          <Sph p={[0, 0.42, 0]} r={0.2} c={shade(color, 0.9)} />
          <Sph p={[0.1, 0.5, 0.04]} r={0.14} c={color} />
        </group>
      )

    case 'alfombra':
      return (
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[2.0, 0.02, 1.4]} />
          <meshStandardMaterial color={color} roughness={0.95} />
        </mesh>
      )

    case 'tv':
      return (
        <group>
          <Bx p={[0, 0.2, 0]} s={[1.4, 0.4, 0.35]} c={shade(color, 1.6)} />
          <Bx p={[0, 0.43, 0]} s={[1.44, 0.04, 0.39]} c={shade(color, 2.0)} />
          <mesh position={[0, 1.05, -0.05]} castShadow>
            <boxGeometry args={[1.4, 0.8, 0.06]} />
            <meshStandardMaterial color={'#0b0f17'} emissive={'#1d4ed8'} emissiveIntensity={0.35} />
          </mesh>
          <Cyl p={[0, 0.62, -0.05]} args={[0.03, 0.03, 0.4, 12]} c={'#222'} />
        </group>
      )

    case 'puerta':
      return (
        <group>
          <Bx p={[-0.45, 1.0, 0]} s={[0.08, 2.05, 0.16]} c={dark} />
          <Bx p={[0.45, 1.0, 0]} s={[0.08, 2.05, 0.16]} c={dark} />
          <Bx p={[0, 2.0, 0]} s={[0.98, 0.1, 0.16]} c={dark} />
          <Bx p={[0, 0.98, 0]} s={[0.8, 1.9, 0.06]} c={color} />
          <Sph p={[0.3, 0.98, 0.06]} r={0.04} c={'#d4af37'} />
        </group>
      )

    case 'ventana':
      return <Ventana />

    default:
      return <Bx p={[0, 0.5, 0]} s={[1, 1, 1]} c={color} />
  }
}

// Distancia (en metros, sobre el piso) que hay que moverse desde el toque
// inicial para que cuente como arrastre y no como un toque simple.
const DRAG_THRESHOLD = 0.06

export default function Furniture3D({ item }) {
  const select = useStore((s) => s.select)
  const selectedId = useStore((s) => s.selectedId)
  const update = useStore((s) => s.updateFurniture)
  const setOrbit = useStore((s) => s.setOrbit)
  const setMovingFurniture = useStore((s) => s.setMovingFurniture)
  const rooms = useStore((s) => s.rooms)

  const def = getDef(item.type)
  const [fw, fh, fd] = def.footprint
  const selected = selectedId === item.id
  const isWindow = item.type === 'ventana'
  const isDoor = item.type === 'puerta'
  const isWallMounted = isWindow || isDoor

  // El objeto de three.js se mueve directo por acá (groupRef) mientras se
  // arrastra, SIN pasar por el store en cada frame: si cada pointermove
  // llamara a `update()`, cada toque dispararía un re-render de la lista
  // completa de muebles (Zustand crea un array nuevo en cada updateFurniture)
  // — eso satura el hilo de JS y el mueble "salta" en vez de seguir el dedo.
  // Recién al soltar (endDrag) se confirma la posición final en el store.
  const groupRef = useRef(null)

  // Igual mecanismo que el original: al tocar el mueble se captura ese
  // puntero (setPointerCapture) para que OrbitControls no reciba sus
  // eventos de movimiento — así arrastrar el objeto no pelea con el gesto
  // de orbitar la cámara. setOrbit(false) es un refuerzo extra para nativo,
  // por si el capture no alcanza a cubrir un segundo dedo.
  //
  // `moved` distingue un toque simple (selecciona y muestra el panel de
  // propiedades) de un arrastre real (mueve el objeto y esconde el panel
  // mientras dura, para no taparte la vista) — recién se marca `true` si el
  // dedo se desplaza más de DRAG_THRESHOLD desde el punto inicial.
  const drag = useRef({
    active: false,
    moved: false,
    start: new Vector3(),
    offset: new Vector3(),
    floorPlane: new Plane(new Vector3(0, 1, 0), 0),
    pending: null, // { position, rotationY?, roomId } — se confirma al soltar
  })

  const onPointerDown = (e) => {
    e.stopPropagation()
    select(item.id)
    e.target.setPointerCapture?.(e.pointerId)
    drag.current.active = true
    drag.current.moved = false
    drag.current.pending = null

    const floorHit = new Vector3()
    if (e.ray.intersectPlane(drag.current.floorPlane, floorHit)) {
      drag.current.start.copy(floorHit)
      drag.current.offset.set(floorHit.x - item.position.x, 0, floorHit.z - item.position.z)
    } else {
      drag.current.start.set(item.position.x, 0, item.position.z)
      drag.current.offset.set(0, 0, 0)
    }
    setOrbit(false)
  }

  const onPointerMove = (e) => {
    if (!drag.current.active) return
    e.stopPropagation()
    const s = item.scale
    const mx = (fw * s) / 2
    const mz = (fd * s) / 2

    const hit = new Vector3()
    if (!e.ray.intersectPlane(drag.current.floorPlane, hit)) return

    if (!drag.current.moved) {
      if (hit.distanceTo(drag.current.start) < DRAG_THRESHOLD) return
      // Recién ahora confirmamos que es un arrastre: escondemos el panel de
      // propiedades hasta que suelte.
      drag.current.moved = true
      setMovingFurniture(item.id)
    }

    // Puertas y ventanas se enganchan a la pared más cercana: se deslizan
    // pegadas a lo largo de ella y rotan para encararla.
    if (isWallMounted) {
      const snap = snapToWall(rooms, hit.x - drag.current.offset.x, hit.z - drag.current.offset.z, fw * s)
      if (!snap) return
      const position = { ...snap.position, y: isWindow ? item.position.y : 0 }
      drag.current.pending = { position, rotationY: snap.rotationY, roomId: snap.room.id }
      if (groupRef.current) {
        groupRef.current.position.set(position.x, position.y, position.z)
        groupRef.current.rotation.y = snap.rotationY
      }
      return
    }

    const b = roomsBounds(rooms)
    const x = clamp(snapGrid(hit.x - drag.current.offset.x), b.minX + mx, b.maxX - mx)
    const z = clamp(snapGrid(hit.z - drag.current.offset.z), b.minZ + mz, b.maxZ - mz)
    const owner = nearestRoom(rooms, x, z)
    drag.current.pending = { position: { x, y: 0, z }, roomId: owner?.id ?? item.roomId }
    if (groupRef.current) groupRef.current.position.set(x, 0, z)
  }

  const endDrag = (e) => {
    if (!drag.current.active) return
    // Sin esto el evento sigue de largo hacia el piso del cuarto (que está
    // justo debajo) y su propio onPointerUp deselecciona todo apenas soltás
    // el dedo — el panel aparecía un instante y enseguida desaparecía.
    e.stopPropagation()
    drag.current.active = false
    if (drag.current.moved) {
      setMovingFurniture(null)
      if (drag.current.pending) update(item.id, drag.current.pending)
    }
    drag.current.pending = null
    try {
      e.target.releasePointerCapture?.(e.pointerId)
    } catch {
      /* noop */
    }
    setOrbit(true)
  }

  return (
    <group
      ref={groupRef}
      position={isWindow ? [item.position.x, item.position.y, item.position.z] : [item.position.x, 0, item.position.z]}
      rotation={[0, item.rotationY, 0]}
      scale={item.scale}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
    >
      <Pieces type={item.type} color={item.color} />
      {selected && (
        <mesh position={[0, fh / 2, 0]} raycast={() => null}>
          <boxGeometry args={[fw * 1.08, fh * 1.08, fd * 1.08]} />
          <meshBasicMaterial color="#55C0DE" wireframe transparent opacity={0.85} />
        </mesh>
      )}
    </group>
  )
}
