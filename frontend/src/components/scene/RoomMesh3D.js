// Cuarto: piso + 4 paredes. Portado de RoomMesh en Scene.jsx del original.
// Las paredes se desvanecen según el ángulo de cámara (para no tapar la
// vista desde arriba/afuera), igual que en el original. A diferencia del
// original, mover el cuarto se hace con los sliders de RoomPanel (no con
// arrastre del piso en vista 2D) — más confiable en pantalla táctil.
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide } from 'three'

export default function RoomMesh3D({ room, selected, view2d, onSelect }) {
  const { x, z, width: w, length: l, height: h, wallColor, floorColor } = room
  const wallsRef = useRef([])

  const walls = [
    { pos: [0, h / 2, -l / 2], rot: [0, 0, 0], size: [w, h] },
    { pos: [0, h / 2, l / 2], rot: [0, Math.PI, 0], size: [w, h] },
    { pos: [-w / 2, h / 2, 0], rot: [0, Math.PI / 2, 0], size: [l, h] },
    { pos: [w / 2, h / 2, 0], rot: [0, -Math.PI / 2, 0], size: [l, h] },
  ]

  useFrame(({ camera }) => {
    const meshes = wallsRef.current
    if (!meshes[0]) return
    const targets = view2d
      ? [0, 0, 0, 0]
      : [
          camera.position.z < z ? 0 : 1,
          camera.position.z > z ? 0 : 1,
          camera.position.x < x ? 0 : 1,
          camera.position.x > x ? 0 : 1,
        ]
    for (let i = 0; i < meshes.length; i++) {
      const m = meshes[i]
      if (!m) continue
      m.material.opacity += (targets[i] - m.material.opacity) * 0.2
      m.visible = m.material.opacity > 0.02
    }
  })

  return (
    <group position={[x, 0, z]}>
      {/* borde del cuarto (resalta si está seleccionado) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <planeGeometry args={[w + 0.14, l + 0.14]} />
        <meshStandardMaterial color={selected ? '#0E7A9B' : '#484c58'} />
      </mesh>

      {/* piso: tocar = seleccionar cuarto */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0]}
        receiveShadow
        onPointerUp={(e) => {
          e.stopPropagation()
          onSelect()
        }}
      >
        <planeGeometry args={[w, l]} />
        <meshStandardMaterial color={floorColor} roughness={0.92} />
      </mesh>

      {walls.map((wall, i) => (
        <mesh key={i} ref={(el) => (wallsRef.current[i] = el)} position={wall.pos} rotation={wall.rot}>
          <planeGeometry args={wall.size} />
          <meshStandardMaterial
            color={wallColor}
            side={DoubleSide}
            roughness={1}
            transparent
            opacity={1}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}
