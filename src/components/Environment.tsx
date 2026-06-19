import { useRef } from 'react'
import { Sky, Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function Environment() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.02
    }
  })

  return (
    <>
      <fog attach="fog" args={['#0a1628', 8, 25]} />

      <color attach="background" args={['#0a1628']} />

      <Sky
        distance={450000}
        sunPosition={[-100, -20, 100]}
        inclination={0.55}
        azimuth={0.25}
        turbidity={8}
        rayleigh={2}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
      />

      <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={0.5} />

      <ambientLight intensity={0.15} color="#8bb4d4" />

      <hemisphereLight color="#8bb4d4" groundColor="#2a3f4f" intensity={0.4} />

      <directionalLight
        position={[5, 8, 5]}
        intensity={1.2}
        color="#ffd89b"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0001}
      />

      <directionalLight
        position={[-5, 3, -5]}
        intensity={0.3}
        color="#60a5fa"
      />

      <pointLight
        position={[0, 6, 0]}
        intensity={0.5}
        color="#60a5fa"
        distance={15}
      />

      <group ref={groupRef}>
        {[...Array(12)].map((_, i) => (
          <mesh
            key={i}
            position={[
              Math.cos((i / 12) * Math.PI * 2) * 12,
              0.5 + Math.sin(i * 1.5) * 0.3,
              Math.sin((i / 12) * Math.PI * 2) * 12,
            ]}
            rotation={[Math.random() * 0.3, Math.random() * Math.PI, 0]}
          >
            <boxGeometry args={[0.8 + Math.random() * 0.8, 1 + Math.random() * 0.5, 0.6 + Math.random() * 0.6]} />
            <meshStandardMaterial
              color={`hsl(${200 + Math.random() * 30}, ${20 + Math.random() * 15}%, ${15 + Math.random() * 10}%)`}
              roughness={0.9}
            />
          </mesh>
        ))}
      </group>
    </>
  )
}
