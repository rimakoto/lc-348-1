import { Canvas } from '@react-three/fiber'
import { OrbitControls, ContactShadows, Preload } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import * as THREE from 'three'
import { StoneStack } from './StoneStack'
import { Ground } from './Ground'
import { Environment } from './Environment'
import { PHYSICS_CONFIG } from '@/utils/physicsConfig'
import { useGameStore } from '@/store/useGameStore'

export function Scene() {
  const resetGeneration = useGameStore((s) => s.resetGeneration)

  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        camera={{
          position: [6, 4, 6],
          fov: 50,
          near: 0.1,
          far: 100,
        }}
        gl={{
          antialias: true,
          toneMapping: 1,
          toneMappingExposure: 1.2,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 2]}
      >
        <Preload all />

        <Physics
          key={resetGeneration}
          gravity={[0, -PHYSICS_CONFIG.gravity, 0]}
          timeStep="vary"
          paused={false}
        >
          <Environment />
          <Ground />
          <StoneStack />
        </Physics>

        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.4}
          scale={15}
          blur={2.5}
          far={5}
          color="#000000"
        />

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={4}
          maxDistance={20}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 2 - 0.1}
          dampingFactor={0.08}
          enableDamping
          mouseButtons={{
            LEFT: undefined as any,
            MIDDLE: THREE.MOUSE.PAN,
            RIGHT: THREE.MOUSE.ROTATE,
          }}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
        />
      </Canvas>
    </div>
  )
}
