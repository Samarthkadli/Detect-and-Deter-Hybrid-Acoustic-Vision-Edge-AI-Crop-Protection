import React, { useState } from 'react'
import {
  Camera,
  ChevronDown,
  Download,
  Mic,
  Play,
  Radio,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { getExportUrl } from '../api'

export default function TopBar({
  sseConnected,
  activeDeterrence,
  simRunning,
  onOpenSimulator,
}) {
  const [exportOpen, setExportOpen] = useState(false)

  return (
    <header className="border-b border-[#1F2D3D] bg-[#0E151E]/95 backdrop-blur px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
      {/* Left: Hardware Connectivity Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111923] border border-[#1F2D3D] text-xs">
          <Mic className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-slate-400">ESP32 Audio Node:</span>
          <span className="font-semibold text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Online
          </span>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111923] border border-[#1F2D3D] text-xs">
          <Camera className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-slate-400">Raspberry Pi Vision Hub:</span>
          <span className="font-semibold text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Online
          </span>
        </div>

        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-all ${
            activeDeterrence
              ? 'bg-red-500/15 border-red-500/40 animate-deterrent-pulse'
              : 'bg-[#111923] border-[#1F2D3D]'
          }`}
        >
          <Volume2
            className={`w-3.5 h-3.5 ${
              activeDeterrence ? 'text-red-400 animate-bounce' : 'text-amber-400'
            }`}
          />
          <span className="text-slate-400">Acoustic Emitter:</span>
          <span
            className={`font-semibold ${
              activeDeterrence ? 'text-red-400' : 'text-amber-400'
            }`}
          >
            {activeDeterrence ? 'FIRING' : 'Armed'}
          </span>
        </div>

        <div
          className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono ${
            sseConnected
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
              : 'bg-amber-500/10 border-amber-500/25 text-amber-400'
          }`}
        >
          {sseConnected ? (
            <>
              <Wifi className="w-3 h-3" /> SSE Live
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3" /> Polling Sync
            </>
          )}
        </div>
      </div>

      {/* Right: Export & Simulate Live Event */}
      <div className="flex items-center gap-2.5">
        <div className="relative">
          <button
            onClick={() => setExportOpen((v) => !v)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#111923] hover:bg-[#172331] border border-[#1F2D3D] text-xs font-medium text-slate-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            Export Report
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {exportOpen && (
            <div
              onMouseLeave={() => setExportOpen(false)}
              className="absolute right-0 mt-1.5 w-44 rounded-xl bg-[#111923] border border-[#1F2D3D] shadow-xl py-1 z-30"
            >
              <a
                href={getExportUrl('csv')}
                onClick={() => setExportOpen(false)}
                className="flex items-center justify-between px-3.5 py-2 text-xs text-slate-200 hover:bg-[#1A2636]"
              >
                <span>Download CSV</span>
                <span className="font-mono text-[10px] text-emerald-400">.csv</span>
              </a>
              <a
                href={getExportUrl('json')}
                onClick={() => setExportOpen(false)}
                className="flex items-center justify-between px-3.5 py-2 text-xs text-slate-200 hover:bg-[#1A2636]"
              >
                <span>Download JSON</span>
                <span className="font-mono text-[10px] text-cyan-400">.json</span>
              </a>
            </div>
          )}
        </div>

        <button
          onClick={onOpenSimulator}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm ${
            simRunning
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
          }`}
        >
          {simRunning ? (
            <>
              <Radio className="w-3.5 h-3.5 animate-spin" />
              Simulation Running
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              Simulate Live Event
            </>
          )}
        </button>
      </div>
    </header>
  )
}
