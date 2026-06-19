import { Mouse, MousePointer2, RotateCw, ZoomIn } from 'lucide-react'

export function Instructions() {
  return (
    <div className="absolute top-6 left-6 z-10">
      <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl p-5 border border-slate-700/50 shadow-2xl max-w-[280px]">
        <h2 className="text-lg font-semibold text-slate-100 mb-4 tracking-tight" style={{ fontFamily: '"Noto Serif SC", serif' }}>
          操作说明
        </h2>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
              <MousePointer2 className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <p className="text-slate-300 text-sm font-medium">推动石头</p>
              <p className="text-slate-500 text-xs mt-0.5">鼠标悬停高亮，按住拖拽施加推力</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <RotateCw className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-slate-300 text-sm font-medium">旋转视角</p>
              <p className="text-slate-500 text-xs mt-0.5">右键拖拽环绕观察石堆各角度</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
              <ZoomIn className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <p className="text-slate-300 text-sm font-medium">缩放视图</p>
              <p className="text-slate-500 text-xs mt-0.5">滚轮上下滑动调整距离</p>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-700/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400 text-xs font-medium">轻推：5N 以下</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            <span className="text-red-400 text-xs font-medium">重推：15N 以上</span>
          </div>
        </div>
      </div>
    </div>
  )
}
