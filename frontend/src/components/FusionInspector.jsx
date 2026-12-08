import React from 'react'
import {
  AlertTriangle,
  ArrowDown,
  Camera,
  CheckCircle2,
  Cpu,
  Mic,
  ShieldCheck,
  Volume2,
  XCircle,
} from 'lucide-react'
import { formatTimeShort, pct } from '../utils/formatters'

const HABITUATION_STEPS = [
  { level: 1, label: 'Attempt 1: Standard' },
  { level: 2, label: 'Attempt 2: Frequency Shift' },
  { level: 3, label: 'Attempt 3: Pulse Modulation' },
]

export default function FusionInspector({ latestDetection, rawDetections }) {
  const d = latestDetection || rawDetections?.[0]

  if (!d) {
    return (
      <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-5 text-xs text-slate-400">
        Waiting for incoming edge telemetry...
      </div>
    )
  }

  const audioPass = d.audio_conf >= 0.75
  const visionPass = d.vision_conf >= 0.70
  const isFused = d.fusion_decision === 'FUSED'
  const repeatTriggered = d.repeated_detection_count >= 2

  return (
    <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#1F2D3D] flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            Live Sensor Fusion Inspector
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 font-mono">
            {d.event_id} • {d.node_id} • {formatTimeShort(d.timestamp)}
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${
            isFused
              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
          }`}
        >
          {d.fusion_decision}
        </span>
      </div>

      {/* 4-Step Pipeline */}
      <div className="p-4 space-y-2.5">
        {/* Step 1: I2S Audio + Energy Gate */}
        <div className="rounded-lg bg-[#0E151E] border border-[#1F2D3D] p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <span className="w-5 h-5 rounded-md bg-emerald-500/15 text-emerald-400 font-mono text-[11px] flex items-center justify-center">
                1
              </span>
              <Mic className="w-3.5 h-3.5 text-emerald-400" />
              I2S Audio + Energy Gate
            </div>
            <span className="font-mono text-xs font-semibold text-emerald-400">
              {pct(d.audio_conf)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              ESP32 int8 CNN • Species:{' '}
              <strong className="text-slate-200 uppercase">{d.species}</strong>
            </span>
            <span className="font-mono">{d.audio_ms} ms</span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-[#0B1118] overflow-hidden">
            <div
              className={`h-full rounded-full ${
                audioPass ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              style={{ width: `${Math.round(d.audio_conf * 100)}%` }}
            />
          </div>
        </div>

        <div className="flex justify-center">
          <ArrowDown className="w-3.5 h-3.5 text-slate-600" />
        </div>

        {/* Step 2: Pi Camera Cross-Check */}
        <div className="rounded-lg bg-[#0E151E] border border-[#1F2D3D] p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <span className="w-5 h-5 rounded-md bg-cyan-500/15 text-cyan-400 font-mono text-[11px] flex items-center justify-center">
                2
              </span>
              <Camera className="w-3.5 h-3.5 text-cyan-400" />
              Pi Camera Cross-Check
            </div>
            <span
              className={`font-mono text-xs font-semibold ${
                visionPass ? 'text-cyan-400' : 'text-amber-400'
              }`}
            >
              {pct(d.vision_conf)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              PIR Motion:{' '}
              <strong className={d.pir_triggered ? 'text-emerald-400' : 'text-slate-400'}>
                {d.pir_triggered ? 'Triggered' : 'Idle'}
              </strong>
            </span>
            <span className="font-mono">{d.vision_ms} ms</span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-[#0B1118] overflow-hidden">
            <div
              className={`h-full rounded-full ${
                visionPass ? 'bg-cyan-400' : 'bg-amber-500'
              }`}
              style={{ width: `${Math.round(d.vision_conf * 100)}%` }}
            />
          </div>
        </div>

        <div className="flex justify-center">
          <ArrowDown className="w-3.5 h-3.5 text-slate-600" />
        </div>

        {/* Step 3: Fusion Gate Decision */}
        <div
          className={`rounded-lg border p-3 ${
            isFused
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-amber-500/10 border-amber-500/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <span className="w-5 h-5 rounded-md bg-slate-800 text-slate-200 font-mono text-[11px] flex items-center justify-center">
                3
              </span>
              <ShieldCheck
                className={`w-3.5 h-3.5 ${
                  isFused ? 'text-emerald-400' : 'text-amber-400'
                }`}
              />
              Fusion Gate Decision
            </div>
            {isFused ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <XCircle className="w-4 h-4 text-amber-400" />
            )}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-300">
            {isFused
              ? audioPass && visionPass
                ? 'Audio (>=0.75) & Vision (>=0.70) agree -> Verified Trigger'
                : repeatTriggered
                ? `Repeated detection (${d.repeated_detection_count}x within 10s) -> Verified Trigger`
                : 'Verified Trigger'
              : 'Vision < 0.70 & no repeat within 10s -> Suppressed (Unverified)'}
          </p>
          <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>Repeat Count (10s): {d.repeated_detection_count}</span>
            <span>End-to-End: {d.latency_ms} ms</span>
          </div>
        </div>

        <div className="flex justify-center">
          <ArrowDown className="w-3.5 h-3.5 text-slate-600" />
        </div>

        {/* Step 4: Adaptive Deterrent / Event Log */}
        <div
          className={`rounded-lg border p-3 ${
            d.deterrent_fired
              ? 'bg-red-500/10 border-red-500/35'
              : 'bg-[#0E151E] border-[#1F2D3D]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <span className="w-5 h-5 rounded-md bg-slate-800 text-slate-200 font-mono text-[11px] flex items-center justify-center">
                4
              </span>
              {d.deterrent_fired ? (
                <Volume2 className="w-3.5 h-3.5 text-red-400" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              )}
              Adaptive Deterrent / Event Log
            </div>
            <span className="text-[11px] font-mono text-slate-300">
              {d.deterrent_fired ? 'EMITTING' : 'LOGGED_ONLY'}
            </span>
          </div>

          <p className="mt-1.5 text-xs font-medium text-slate-200">
            {d.deterrent_fired ? d.deterrent_action : 'Suppressed — No Sound Emitted'}
          </p>

          {/* Habituation Escalation Ladder */}
          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            {HABITUATION_STEPS.map((step) => {
              const active = d.attempt_count === step.level
              const passed = d.attempt_count > step.level
              return (
                <div
                  key={step.level}
                  className={`px-2 py-1.5 rounded border text-[10px] font-mono text-center transition-all ${
                    active
                      ? 'bg-red-500/20 border-red-400/50 text-red-200 font-semibold'
                      : passed
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-[#0B1118] border-[#1F2D3D] text-slate-500'
                  }`}
                >
                  {step.label.replace('Attempt ', 'A')}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Compact Recent Telemetry Stream */}
      <div className="border-t border-[#1F2D3D] px-4 py-3 bg-[#0E151E]/60">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Recent Edge Packets
        </div>
        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
          {(rawDetections || []).slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded bg-[#111923] border border-[#1F2D3D]"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    item.deterrent_fired ? 'bg-red-400' : 'bg-amber-400'
                  }`}
                />
                <span className="font-mono text-slate-300">{item.event_id}</span>
                <span className="uppercase text-slate-400">{item.species}</span>
              </div>
              <div className="font-mono text-slate-400">
                A:{pct(item.audio_conf)} V:{pct(item.vision_conf)} • {item.latency_ms}ms
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
