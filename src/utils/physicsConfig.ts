import type { PhysicsConfig } from '@/types'

export const PHYSICS_CONFIG: PhysicsConfig = {
  gravity: 9.81,
  density: 2.5,
  friction: 0.8,
  restitution: 0.2,
  linearDamping: 0.1,
  angularDamping: 0.1,
}

export const FORCE_THRESHOLDS = {
  LIGHT_PUSH: 5,
  HARD_PUSH: 15,
  MAX_FORCE: 30,
}

export const STONE_COUNT = 7

export const STONE_SCALE_RATIOS = [1.0, 0.85, 0.72, 0.6, 0.5, 0.42, 0.35]

export const STONE_COLORS = [
  '#8B7355',
  '#A0928A',
  '#C4B7A6',
  '#8B8378',
  '#9C8B7A',
  '#B8A89A',
  '#7A6B5C',
]

export const STACK_HEIGHT = 0.55
