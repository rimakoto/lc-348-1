import * as THREE from 'three'

export interface StoneData {
  id: number
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
  size: number
}

export interface StoneState {
  id: number
  position: THREE.Vector3
  rotation: THREE.Euler
  scale: THREE.Vector3
}

export interface PhysicsConfig {
  gravity: number
  density: number
  friction: number
  restitution: number
  linearDamping: number
  angularDamping: number
}

export interface ForceInfo {
  magnitude: number
  direction: THREE.Vector3
  isDragging: boolean
}

export type GameState = 'idle' | 'balanced' | 'wobbling' | 'collapsed'

export interface StoneInitialState {
  position: [number, number, number]
  rotation: [number, number, number]
}
