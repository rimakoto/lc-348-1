import { useRef } from 'react'
import * as THREE from 'three'
import { RigidBody } from '@react-three/rapier'

export function Ground() {
  const groundRef = useRef<THREE.Mesh>(null)

  return (
    <>
      <RigidBody type="fixed" friction={0.9} restitution={0.1} colliders="cuboid">
        <mesh ref={groundRef} position={[0, -0.5, 0]} receiveShadow>
          <boxGeometry args={[30, 1, 30]} />
          <meshStandardMaterial
            color="#1a2a3a"
            roughness={0.9}
            metalness={0.1}
          />
        </mesh>
      </RigidBody>

      <mesh position={[0, -0.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2, 3, 64]} />
        <meshBasicMaterial color="#3b5998" transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, -0.495, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.8, 1.9, 64]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.3} />
      </mesh>
    </>
  )
}
