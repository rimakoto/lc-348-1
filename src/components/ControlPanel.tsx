import { RotateCcw, Mountain } from 'lucide-react'
import { useGameStore } from '@/store/useGameStore'
import { FORCE_THRESHOLDS } from '@/utils/physicsConfig'

export function ControlPanel() {
  const { triggerReset, forceInfo, gameState, needsReset } = useGameStore()

  const forcePercentage = Math.min((forceInfo.magnitude / FORCE_THRESHOLDS.MAX_FORCE) * 100, 100)
  const isHardPush = forceInfo.magnitude > FORCE_THRESHOLDS.HARD_PUSH
  const isLightPush = forceInfo.magnitude > FORCE_THRESHOLDS.LIGHT_PUSH

  const getStateText = () => {
    if (needsReset) return '重置中...'
    switch (gameState) {
      case 'balanced':
        return '平衡状态'
      case 'wobbling':
        return '轻微晃动'
      case 'collapsed':
        return '已倒塌'
      default:
        return ''
    }
  }

  const getStateColor = () => {
    if (needsReset) return 'text-blue-400'
    switch (gameState) {
      case 'balanced':
        return 'text-emerald-400'
      case 'wobbling':
        return 'text-amber-400'
      case 'collapsed':
        return 'text-red-400'
      default:
        return 'text-slate-400'
    }
  }

  return (
    <div className="absolute bottom-6 right-6 flex flex-col gap-4 z-10">
      <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl p-5 border border-slate-700/50 shadow-2xl min-w-[240px]">
        <div className="flex items-center gap-2 mb-4">
          <Mountain className="w-5 h-5 text-blue-400" />
          <span className="text-slate-200 font-medium text-sm tracking-wide">平衡石堆</span>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400 text-xs">当前状态</span>
            <span className={`text-xs font-semibold ${getStateColor()}`}>{getStateText()}</span>
          </div>
          <div className="h-1.5 bg-slate-800/80 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                needsReset
                  ? 'bg-blue-500'
                  : gameState === 'balanced'
                  ? 'bg-emerald-500'
                  : gameState === 'wobbling'
                  ? 'bg-amber-500'
                  : 'bg-red-500'
              }`}
              style={{
                width: needsReset ? '100%' : gameState === 'balanced' ? '100%' : gameState === 'wobbling' ? '60%' : '0%',
              }}
            />
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400 text-xs">推力大小</span>
            <span
              className={`text-xs font-semibold ${
                isHardPush ? 'text-red-400' : isLightPush ? 'text-amber-400' : 'text-blue-400'
              }`}
            >
              {forceInfo.magnitude.toFixed(1)} N
            </span>
          </div>
          <div className="relative h-2 bg-slate-800/80 rounded-full overflow-hidden">
            <div
              className="absolute h-full rounded-full transition-all duration-100"
              style={{
                width: `${forcePercentage}%`,
                background: `linear-gradient(to right, #60a5fa 0%, #f97316 ${
                  (FORCE_THRESHOLDS.LIGHT_PUSH / FORCE_THRESHOLDS.MAX_FORCE) * 100
                }%, #ef4444 ${(FORCE_THRESHOLDS.HARD_PUSH / FORCE_THRESHOLDS.MAX_FORCE) * 100}%, #dc2626 100%)`,
              }}
            />
            <div
              className="absolute top-0 bottom-0 w-px bg-slate-500/50"
              style={{ left: `${(FORCE_THRESHOLDS.LIGHT_PUSH / FORCE_THRESHOLDS.MAX_FORCE) * 100}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-px bg-slate-500/50"
              style={{ left: `${(FORCE_THRESHOLDS.HARD_PUSH / FORCE_THRESHOLDS.MAX_FORCE) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-slate-500">轻推</span>
            <span className="text-[10px] text-slate-500">重推</span>
          </div>
        </div>

        <button
          onClick={triggerReset}
          disabled={needsReset}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white rounded-xl font-medium text-sm transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/25 active:scale-[0.98] disabled:active:scale-100"
        >
          <RotateCcw className={`w-4 h-4 ${needsReset ? 'animate-spin' : ''}`} />
          {needsReset ? '重新堆叠中...' : '重新堆叠'}
        </button>
      </div>
    </div>
  )
}
