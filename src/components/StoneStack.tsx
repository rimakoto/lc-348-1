import { useRef, useState, useCallback, useEffect, createRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { RapierRigidBody } from '@react-three/rapier'
import Stone, { StoneHandle } from './Stone'
import { useGameStore } from '@/store/useGameStore'
import { FORCE_THRESHOLDS, STONE_COUNT } from '@/utils/physicsConfig'

interface StoneRefs {
  [key: number]: React.RefObject<StoneHandle | null>
}

export function StoneStack() {
  const { stones, selectedStoneId, setSelectedStoneId, setForceInfo, forceInfo, gameState, setGameState, needsReset } =
    useGameStore()
  const { camera, gl } = useThree()

  const stoneRefs = useRef<StoneRefs>({})
  const [isResetting, setIsResetting] = useState(false)
  const [resettingStoneId, setResettingStoneId] = useState<number | null>(null)

  const dragStartPos = useRef(new THREE.Vector2())
  const dragCurrentPos = useRef(new THREE.Vector2())
  const dragStartTime = useRef(0)
  const isDragging = useRef(false)

  const wobbleTimer = useRef(0)
  const topStoneWobble = useRef(0)

  useEffect(() => {
    stoneRefs.current = {}
    for (let i = 0; i < STONE_COUNT; i++) {
      stoneRefs.current[i] = createRef<StoneHandle>()
    }
  }, [])

  const getRigidBody = (id: number): RapierRigidBody | null => {
    const handle = stoneRefs.current[id]?.current
    return handle?.getRigidBody() || null
  }

  useFrame((state, delta) => {
    if (gameState === 'balanced') {
      topStoneWobble.current = Math.sin(state.clock.elapsedTime * 1.5) * 0.002
      const topStone = getRigidBody(STONE_COUNT - 1)
      if (topStone) {
        const angVel = topStone.angvel()
        topStone.setAngvel(
          {
            x: angVel.x + topStoneWobble.current * Math.sin(state.clock.elapsedTime * 2),
            y: angVel.y,
            z: angVel.z + topStoneWobble.current * Math.cos(state.clock.elapsedTime * 2),
          },
          false
        )
      }
    }

    if (gameState === 'wobbling') {
      wobbleTimer.current -= delta
      if (wobbleTimer.current <= 0) {
        let allStable = true
        for (let i = 0; i < STONE_COUNT; i++) {
          const stone = getRigidBody(i)
          if (stone) {
            const linVel = stone.linvel()
            const angVel = stone.angvel()
            const speed = Math.sqrt(linVel.x ** 2 + linVel.y ** 2 + linVel.z ** 2)
            const angSpeed = Math.sqrt(angVel.x ** 2 + angVel.y ** 2 + angVel.z ** 2)
            if (speed > 0.1 || angSpeed > 0.2) {
              allStable = false
              break
            }
          }
        }
        if (allStable) {
          setGameState('balanced')
        } else {
          wobbleTimer.current = 0.5
        }
      }
    }

    if (gameState === 'balanced' || gameState === 'wobbling') {
      for (let i = 0; i < STONE_COUNT; i++) {
        const stone = getRigidBody(i)
        if (stone) {
          const pos = stone.translation()
          if (pos.y < -1) {
            setGameState('collapsed')
            break
          }
        }
      }
    }

    if (isDragging.current && selectedStoneId !== null) {
      const dragDelta = new THREE.Vector2().subVectors(dragCurrentPos.current, dragStartPos.current)
      const dragDistance = dragDelta.length()
      const dragDuration = (Date.now() - dragStartTime.current) / 1000

      const forceMagnitude = Math.min(
        (dragDistance / 100) * (1 / Math.max(dragDuration, 0.1)) * 8,
        FORCE_THRESHOLDS.MAX_FORCE
      )

      const cameraDirection = new THREE.Vector3()
      camera.getWorldDirection(cameraDirection)
      cameraDirection.y = 0
      cameraDirection.normalize()

      const cameraRight = new THREE.Vector3()
      cameraRight.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0))

      const forceDirection = new THREE.Vector3()
        .addScaledVector(cameraRight, dragDelta.x / Math.max(dragDistance, 1))
        .addScaledVector(cameraDirection, -dragDelta.y / Math.max(dragDistance, 1))
        .normalize()

      setForceInfo({
        magnitude: forceMagnitude,
        direction: forceDirection,
        isDragging: true,
      })
    }
  })

  const handlePointerDown = useCallback(
    (e: any) => {
      if (needsReset || isResetting) return
      e.stopPropagation()

      const stoneId = e.object?.userData?.stoneId ?? e.eventObject?.userData?.stoneId
      if (stoneId === undefined || stoneId === null) return

      setSelectedStoneId(stoneId)
      dragStartPos.current.set(e.clientX, e.clientY)
      dragCurrentPos.current.set(e.clientX, e.clientY)
      dragStartTime.current = Date.now()
      isDragging.current = true
      document.body.style.cursor = 'grabbing'
    },
    [needsReset, isResetting, setSelectedStoneId]
  )

  const handlePointerMove = useCallback(
    (e: any) => {
      if (!isDragging.current) return
      dragCurrentPos.current.set(e.clientX, e.clientY)
    },
    []
  )

  const handlePointerUp = useCallback(() => {
    if (!isDragging.current || selectedStoneId === null) {
      isDragging.current = false
      setSelectedStoneId(null)
      setForceInfo({ magnitude: 0, isDragging: false })
      document.body.style.cursor = 'default'
      return
    }

    const stone = getRigidBody(selectedStoneId)
    if (stone) {
      const force = forceInfo.direction.clone().multiplyScalar(forceInfo.magnitude)
      stone.applyImpulse(force, true)

      const torque = new THREE.Vector3(
        (Math.random() - 0.5) * forceInfo.magnitude * 0.1,
        (Math.random() - 0.5) * forceInfo.magnitude * 0.1,
        (Math.random() - 0.5) * forceInfo.magnitude * 0.1
      )
      stone.applyTorqueImpulse(torque, true)

      if (forceInfo.magnitude > FORCE_THRESHOLDS.HARD_PUSH) {
        setGameState('collapsed')
      } else if (forceInfo.magnitude > FORCE_THRESHOLDS.LIGHT_PUSH) {
        setGameState('wobbling')
        wobbleTimer.current = 2
      }
    }

    isDragging.current = false
    setSelectedStoneId(null)
    setForceInfo({ magnitude: 0, isDragging: false })
    document.body.style.cursor = 'default'
  }, [selectedStoneId, forceInfo, setSelectedStoneId, setForceInfo, setGameState])

  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)

    return () => {
      canvas.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [gl, handlePointerMove, handlePointerUp])

  const handleStoneReset = useCallback((stoneId: number) => {
    setResettingStoneId(stoneId)
    setIsResetting(true)
  }, [])

  return (
    <group onPointerDown={handlePointerDown}>
      {stones.map((stone) => (
        <Stone
          key={stone.id}
          ref={stoneRefs.current[stone.id]}
          id={stone.id}
          position={stone.position}
          rotation={stone.rotation}
          scale={stone.scale}
          color={stone.color}
          size={stone.size}
          onReset={() => handleStoneReset(stone.id)}
          isResetting={isResetting && resettingStoneId === stone.id}
        />
      ))}

      {forceInfo.isDragging && selectedStoneId !== null && (
        <ForceArrow
          stoneId={selectedStoneId}
          direction={forceInfo.direction}
          magnitude={forceInfo.magnitude}
        />
      )}
    </group>
  )
}

function ForceArrow({
  stoneId,
  direction,
  magnitude,
}: {
  stoneId: number
  direction: THREE.Vector3
  magnitude: number
}) {
  const groupRef = useRef<THREE.Group>(null)
  const { initialStates } = useGameStore()

  useFrame(() => {
    if (groupRef.current) {
      const stonePos = new THREE.Vector3(...initialStates[stoneId].position)
      groupRef.current.position.copy(stonePos)

      const arrowDir = direction.clone()
      arrowDir.y = 0
      arrowDir.normalize()

      const angle = Math.atan2(arrowDir.x, arrowDir.z)
      groupRef.current.rotation.y = angle
    }
  })

  const normalizedMagnitude = magnitude / FORCE_THRESHOLDS.MAX_FORCE
  const color =
    magnitude > FORCE_THRESHOLDS.HARD_PUSH
      ? '#ef4444'
      : magnitude > FORCE_THRESHOLDS.LIGHT_PUSH
      ? '#f97316'
      : '#60a5fa'

  return (
    <group ref={groupRef}>
      <mesh position={[0, 2.5, normalizedMagnitude * 2]}>
        <coneGeometry args={[0.15, 0.4, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 2.5, normalizedMagnitude]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, normalizedMagnitude * 2, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}
