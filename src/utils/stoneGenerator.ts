import * as THREE from 'three'
import type { StoneData, StoneInitialState } from '@/types'
import { STONE_COUNT, STONE_SCALE_RATIOS, STONE_COLORS, STACK_HEIGHT } from './physicsConfig'

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function noise3(x: number, y: number, z: number): number {
  const n = x * 127.1 + y * 311.7 + z * 74.7
  return seededRandom(n)
}

export function generateStoneGeometry(seed: number, baseSize: number): THREE.BufferGeometry {
  const geometry = new THREE.IcosahedronGeometry(baseSize, 2)
  const positions = geometry.attributes.position
  const vertex = new THREE.Vector3()

  for (let i = 0; i < positions.count; i++) {
    vertex.fromBufferAttribute(positions, i)

    const noise = noise3(vertex.x + seed, vertex.y + seed * 2, vertex.z + seed * 3)
    const displacement = 0.15 + noise * 0.1
    const flatness = vertex.y > 0 ? 0.6 : 1.2
    vertex.multiplyScalar(1 + displacement * 0.3)
    vertex.y *= flatness

    positions.setXYZ(i, vertex.x, vertex.y, vertex.z)
  }

  geometry.computeVertexNormals()
  return geometry
}

export function generateStoneData(): StoneData[] {
  const stones: StoneData[] = []

  for (let i = 0; i < STONE_COUNT; i++) {
    const ratio = STONE_SCALE_RATIOS[i]
    const baseSize = 0.8 * ratio
    const height = STACK_HEIGHT * i

    const rotX = (seededRandom(i * 100) - 0.5) * 0.15
    const rotY = seededRandom(i * 200) * Math.PI * 2
    const rotZ = (seededRandom(i * 300) - 0.5) * 0.15

    const offsetX = (seededRandom(i * 400) - 0.5) * 0.1 * ratio
    const offsetZ = (seededRandom(i * 500) - 0.5) * 0.1 * ratio

    const scaleY = 0.55 + seededRandom(i * 600) * 0.2

    stones.push({
      id: i,
      position: [offsetX, height, offsetZ],
      rotation: [rotX, rotY, rotZ],
      scale: [1, scaleY, 1],
      color: STONE_COLORS[i % STONE_COLORS.length],
      size: baseSize,
    })
  }

  return stones
}

export function getInitialStates(stones: StoneData[]): StoneInitialState[] {
  return stones.map((stone) => ({
    position: [...stone.position] as [number, number, number],
    rotation: [...stone.rotation] as [number, number, number],
  }))
}
