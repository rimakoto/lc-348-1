import { forwardRef, useRef, useMemo, useEffect, useImperativeHandle } from 'react'
import * as THREE from 'three'
import { RigidBody, RapierRigidBody } from '@react-three/rapier'
import { useFrame } from '@react-three/fiber'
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
  onReset: () => void
  isResetting: boolean
}

const Stone = forwardRef<StoneHandle, StoneProps>(function Stone(
  { id, position, rotation, scale, color, size, onReset, isResetting },
  ref
) {
  const meshRef = useRef<THREE.Mesh>(null)
  const rigidBodyRef = useRef<RapierRigidBody>(null)
  const resetProgress = useRef(0)

  const { hoveredStoneId, setHoveredStoneId, initialStates, needsReset, completeReset } =
    useGameStore()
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

  useEffect(() => {
    if (needsReset && !isResetting) {
      resetProgress.current = 0
      onReset()
    }
  }, [needsReset, isResetting, onReset])

  useFrame((_, delta) => {
    if (!rigidBodyRef.current) return

    if (isResetting) {
      resetProgress.current = Math.min(resetProgress.current + delta * 2, 1)
      const t = easeOutCubic(resetProgress.current)

      const initialState = initialStates[id]
      const currentPos = rigidBodyRef.current.translation()
      const currentRot = rigidBodyRef.current.rotation()

      const newX = THREE.MathUtils.lerp(currentPos.x, initialState.position[0], t)
      const newY = THREE.MathUtils.lerp(currentPos.y, initialState.position[1], t)
      const newZ = THREE.MathUtils.lerp(currentPos.z, initialState.position[2], t)

      rigidBodyRef.current.setTranslation({ x: newX, y: newY, z: newZ }, true)

      const targetQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(...initialState.rotation)
      )
      const currentQuat = new THREE.Quaternion(
        currentRot.x,
        currentRot.y,
        currentRot.z,
        currentRot.w
      )
      currentQuat.slerp(targetQuat, t)
      rigidBodyRef.current.setRotation(currentQuat, true)
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true)
      rigidBodyRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true)

      if (resetProgress.current >= 1) {
        completeReset()
      }
    }
  })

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

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

export default Stone
