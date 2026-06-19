import * as THREE from 'three'
import type { StoneData, StoneInitialState } from '@/types'
import { STONE_COUNT, STONE_SCALE_RATIOS, STONE_COLORS } from './physicsConfig'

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

  const stoneFlatness = 0.38 + seededRandom(seed * 77) * 0.12

  for (let i = 0; i < positions.count; i++) {
    vertex.fromBufferAttribute(positions, i)

    const noise = noise3(vertex.x + seed, vertex.y + seed * 2, vertex.z + seed * 3)
    const displacement = 0.12 + noise * 0.08
    vertex.multiplyScalar(1 + displacement * 0.25)
    vertex.y *= stoneFlatness

    positions.setXYZ(i, vertex.x, vertex.y, vertex.z)
  }

  geometry.computeVertexNormals()
  return geometry
}

export function generateStoneData(): StoneData[] {
  const stones: StoneData[] = []
  let currentTop = 0
  const gap = 0.015

  for (let i = 0; i < STONE_COUNT; i++) {
    const ratio = STONE_SCALE_RATIOS[i]
    const baseSize = 0.8 * ratio

    const scaleX = 0.9 + seededRandom(i * 400) * 0.2
    const scaleY = 0.95 + seededRandom(i * 600) * 0.1
    const scaleZ = 0.9 + seededRandom(i * 500) * 0.2

    const rotY = seededRandom(i * 200) * Math.PI * 2
    const rotX = (seededRandom(i * 100) - 0.5) * 0.08
    const rotZ = (seededRandom(i * 300) - 0.5) * 0.08

    const offsetX = (seededRandom(i * 700) - 0.5) * 0.04 * ratio
    const offsetZ = (seededRandom(i * 800) - 0.5) * 0.04 * ratio

    const geom = generateStoneGeometry(i, baseSize)
    geom.computeBoundingBox()
    const box = geom.boundingBox!

    const bottomExtent = box.min.y * scaleY
    const topExtent = box.max.y * scaleY

    const centerY = currentTop - bottomExtent + gap
    currentTop = centerY + topExtent

    stones.push({
      id: i,
      position: [offsetX, centerY, offsetZ],
      rotation: [rotX, rotY, rotZ],
      scale: [scaleX, scaleY, scaleZ],
      color: STONE_COLORS[i % STONE_COLORS.length],
      size: baseSize,
    })

    geom.dispose()
  }

  return stones
}

export function getInitialStates(stones: StoneData[]): StoneInitialState[] {
  return stones.map((stone) => ({
    position: [...stone.position] as [number, number, number],
    rotation: [...stone.rotation] as [number, number, number],
  }))
}
