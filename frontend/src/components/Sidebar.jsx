import React from 'react'
import {
  Activity,
  BarChart3,
  Clock,
  Cpu,
  Radio,
  ShieldCheck,
  Sprout,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'live', label: 'Live Monitor', icon: Activity },
  { id: 'timeline', label: 'Site-Level Timeline', icon: Clock },
  { id: 'metrics', label: 'Model & Edge Metrics', icon: Cpu },
  { id: 'comparison', label: 'Sensor Comparison', icon: BarChart3 },
]

export default function Sidebar({ activeView, onSelectView, activeEpisodesCount }) {
  return (
    <aside className="w-64 shrink-0 border-r border-[#1F2D3D] bg-[#0E151E] flex flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="px-5 py-5 border-b border-[#1F2D3D]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white">
                Detect &amp; Deter
              </h1>
              <p className="text-[11px] text-emerald-400/90 font-medium">
                Edge AI Crop Shield
              </p>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
            Hybrid Acoustic-Vision Edge AI with Adaptive Ultrasonic &amp; Audible Deterrence
          </p>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Monitoring &amp; Analysis
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.id
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#15202D] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.id === 'live' && activeEpisodesCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse">
                    {activeEpisodesCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Fusion Rules & Field Nodes Summary */}
      <div className="p-4 space-y-3 border-t border-[#1F2D3D]">
        <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Fusion Gate Policy
          </div>
          <ul className="space-y-1.5 text-[11px] text-slate-400">
            <li className="flex justify-between">
              <span>Audio (ESP32 CNN)</span>
              <span className="font-mono text-emerald-400">&ge; 0.75</span>
            </li>
            <li className="flex justify-between">
              <span>Vision (RPi Verify)</span>
              <span className="font-mono text-emerald-400">&ge; 0.70</span>
            </li>
            <li className="flex justify-between">
              <span>Repeat Window</span>
              <span className="font-mono text-amber-400">&ge; 2 / 10s</span>
            </li>
            <li className="flex justify-between">
              <span>Habituation Step</span>
              <span className="font-mono text-cyan-400">N = 8s</span>
            </li>
            <li className="flex justify-between">
              <span>Site Clear Timeout</span>
              <span className="font-mono text-slate-300">&gt; 15s</span>
            </li>
          </ul>
        </div>

        <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-emerald-400" />
              Deployed Nodes
            </span>
            <span className="text-[10px] font-mono text-emerald-400">3/3 UP</span>
          </div>
          <div className="space-y-1 text-[11px] text-slate-400 font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Node-01-NorthField
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Node-02-OrchardEast
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Node-03-GrainSilo
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
