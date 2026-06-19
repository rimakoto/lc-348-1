import { forwardRef, useRef, useMemo, useImperativeHandle } from 'react'
import * as THREE from 'three'
import { RigidBody, RapierRigidBody } from '@react-three/rapier'
import { useGameStore } from '@/store/useGameStore'
import { generateStoneGeometry } from '@/utils/stoneGenerator'
import { PHYSICS_CONFIG } from '@/utils/physicsConfig'

export interface StoneHandle {
  getRigidBody: () => RapierRigidBody | null
}

interface StoneProps {
  id: number
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
  size: number
}

const Stone = forwardRef<StoneHandle, StoneProps>(function Stone(
  { id, position, rotation, scale, color, size },
  ref
) {
  const meshRef = useRef<THREE.Mesh>(null)
  const rigidBodyRef = useRef<RapierRigidBody>(null)

  const { hoveredStoneId, setHoveredStoneId } = useGameStore()
  const isHovered = hoveredStoneId === id

  useImperativeHandle(ref, () => ({
    getRigidBody: () => rigidBodyRef.current,
  }))

  const geometry = useMemo(() => generateStoneGeometry(id, size), [id, size])

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.85,
      metalness: 0.1,
      flatShading: true,
    })
  }, [color])

  const handlePointerOver = (e: any) => {
    e.stopPropagation()
    setHoveredStoneId(id)
    document.body.style.cursor = 'grab'
  }

  const handlePointerOut = () => {
    setHoveredStoneId(null)
    document.body.style.cursor = 'default'
  }

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={position}
      rotation={rotation}
      mass={PHYSICS_CONFIG.density * size * size * size * 4}
      friction={PHYSICS_CONFIG.friction}
      restitution={PHYSICS_CONFIG.restitution}
      linearDamping={PHYSICS_CONFIG.linearDamping}
      angularDamping={PHYSICS_CONFIG.angularDamping}
      colliders="hull"
      canSleep
      userData={{ stoneId: id }}
    >
      <mesh
        ref={meshRef}
        scale={scale}
        geometry={geometry}
        material={material}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        castShadow
        receiveShadow
        userData={{ stoneId: id }}
      />

      {isHovered && (
        <mesh geometry={geometry} scale={scale.map((s) => s * 1.05) as [number, number, number]}>
          <meshBasicMaterial color="#60a5fa" transparent opacity={0.25} side={THREE.BackSide} />
        </mesh>
      )}
    </RigidBody>
  )
})

export default Stone
