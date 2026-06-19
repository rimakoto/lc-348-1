import { Scene } from '@/components/Scene'
import { ControlPanel } from '@/components/ControlPanel'
import { Instructions } from '@/components/Instructions'

export default function Home() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[#0a1628]">
      <Scene />
      <Instructions />
      <ControlPanel />

      <div className="absolute bottom-6 left-6 z-10">
        <div className="bg-slate-900/40 backdrop-blur-lg rounded-xl px-4 py-3 border border-slate-700/30">
          <h1
            className="text-xl font-semibold text-slate-200 tracking-wide"
            style={{ fontFamily: '"Noto Serif SC", serif' }}
          >
            溪边石堆
          </h1>
          <p className="text-slate-500 text-xs mt-1">不可思议的平衡艺术</p>
        </div>
      </div>
    </div>
  )
}
