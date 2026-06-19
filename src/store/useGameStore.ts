import { create } from 'zustand'
import * as THREE from 'three'
import type { GameState, StoneData, StoneInitialState, ForceInfo } from '@/types'
import { generateStoneData, getInitialStates } from '@/utils/stoneGenerator'

interface GameStore {
  gameState: GameState
  stones: StoneData[]
  initialStates: StoneInitialState[]
  selectedStoneId: number | null
  hoveredStoneId: number | null
  forceInfo: ForceInfo
  resetGeneration: number
  setGameState: (state: GameState) => void
  setSelectedStoneId: (id: number | null) => void
  setHoveredStoneId: (id: number | null) => void
  setForceInfo: (info: Partial<ForceInfo>) => void
  triggerReset: () => void
}

const initialStones = generateStoneData()
const initialStates = getInitialStates(initialStones)

export const useGameStore = create<GameStore>((set) => ({
  gameState: 'balanced',
  stones: initialStones,
  initialStates,
  selectedStoneId: null,
  hoveredStoneId: null,
  forceInfo: {
    magnitude: 0,
    direction: new THREE.Vector3(),
    isDragging: false,
  },
  resetGeneration: 0,

  setGameState: (state) => set({ gameState: state }),
  setSelectedStoneId: (id) => set({ selectedStoneId: id }),
  setHoveredStoneId: (id) => set({ hoveredStoneId: id }),
  setForceInfo: (info) =>
    set((state) => ({
      forceInfo: { ...state.forceInfo, ...info },
    })),
  triggerReset: () =>
    set((state) => ({
      resetGeneration: state.resetGeneration + 1,
      gameState: 'balanced',
      selectedStoneId: null,
      hoveredStoneId: null,
      forceInfo: {
        magnitude: 0,
        direction: new THREE.Vector3(),
        isDragging: false,
      },
    })),
}))
