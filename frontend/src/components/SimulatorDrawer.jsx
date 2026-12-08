import React, { useState } from 'react'
import {
  Activity,
  Bird,
  Dog,
  Play,
  RotateCcw,
  Send,
  Square,
  Wind,
  X,
} from 'lucide-react'
import { postEvent, resetDemoData, stopSimulation, triggerScenario } from '../api'

const SCENARIOS = [
  {
    id: 'A',
    title: 'Scenario A: Stray Dog Intrusion',
    desc: 'Audio (0.92) + Vision (0.89) agree -> Ultrasonic Sweep (22–25 kHz) -> Animal Leaves.',
    icon: Dog,
    badge: '~3s Live Sequence',
    color: 'border-indigo-500/35 hover:border-indigo-400 bg-indigo-500/10',
  },
  {
    id: 'B',
    title: 'Scenario B: Persistent Bird Flock',
    desc: 'Audio + Vision agree -> Audible 3.5 kHz -> Adapts at N=8s (Frequency Shift) -> Birds Depart.',
    icon: Bird,
    badge: '~12s Real N=8s Escalation',
    color: 'border-cyan-500/35 hover:border-cyan-400 bg-cyan-500/10',
  },
  {
    id: 'C',
    title: 'Scenario C: Ambient Wind / Distant Bark',
    desc: 'Audio triggers (0.81) while Vision is negative (0.22) -> False Alarm Suppressed.',
    icon: Wind,
    badge: 'Instant Suppression',
    color: 'border-amber-500/35 hover:border-amber-400 bg-amber-500/10',
  },
  {
    id: 'D',
    title: 'Scenario D: Automated 2-Minute Field Stream',
    desc: 'Mixed sequence of dogs, birds, wind noise, and habituation escalations over 120s.',
    icon: Activity,
    badge: '120s Full Field Demo',
    color: 'border-emerald-500/35 hover:border-emerald-400 bg-emerald-500/10',
  },
]

export default function SimulatorDrawer({
  open,
  onClose,
  simStatus,
  onRefresh,
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Custom JSON packet builder
  const [nodeId, setNodeId] = useState('Node-01-NorthField')
  const [species, setSpecies] = useState('dog')
  const [audioConf, setAudioConf] = useState(0.89)
  const [visionConf, setVisionConf] = useState(0.84)
  const [pirTriggered, setPirTriggered] = useState(true)
  const [customFeedback, setCustomFeedback] = useState('')

  if (!open) return null

  const handleRunScenario = async (id) => {
    setError('')
    try {
      await triggerScenario(id)
      onRefresh?.()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleStop = async () => {
    setError('')
    await stopSimulation()
    onRefresh?.()
  }

  const handleReset = async () => {
    setBusy(true)
    setError('')
    try {
      await resetDemoData()
      onRefresh?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleSendCustom = async (e) => {
    e.preventDefault()
    setError('')
    setCustomFeedback('')
    try {
      const res = await postEvent({
        node_id: nodeId,
        timestamp: new Date().toISOString(),
        species,
        audio_conf: Number(audioConf),
        vision_conf: Number(visionConf),
        pir_triggered: pirTriggered,
        latency_ms: 163,
        edge_metrics: {
          esp32_ram_kb: 14.8,
          esp32_flash_kb: 52.4,
          audio_ms: 53,
          vision_ms: 110,
        },
      })
      setCustomFeedback(
        `${res.fusion_decision}: ${res.status_label} (${res.site_event?.event_id})`
      )
      onRefresh?.()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#0E151E] border-l border-[#1F2D3D] h-full overflow-y-auto p-6 flex flex-col justify-between shadow-2xl">
        <div className="space-y-5">
          {/* Drawer Header */}
          <div className="flex items-start justify-between border-b border-[#1F2D3D] pb-4">
            <div>
              <h2 className="text-base font-bold text-white">
                Demo Simulator &amp; Live Event Injector
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Trigger hardware-equivalent JSON telemetry directly into{' '}
                <code className="font-mono text-emerald-400">POST /api/events</code>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#15202D]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Live Progress Banner */}
          {(simStatus?.running || simStatus?.step) && (
            <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-400">
                  {simStatus.running
                    ? `Running Scenario ${simStatus.scenario}`
                    : 'Simulator Status'}
                </span>
                <span className="font-mono text-slate-400">
                  {simStatus.progress || 0}%
                </span>
              </div>
              <p className="text-xs text-slate-200">{simStatus.step}</p>
              <div className="h-1.5 rounded-full bg-[#0B1118] overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${simStatus.progress || 0}%` }}
                />
              </div>
              {simStatus.running && (
                <button
                  onClick={handleStop}
                  className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-xs font-semibold text-red-300"
                >
                  <Square className="w-3 h-3 fill-current" />
                  Stop Scenario
                </button>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-500/15 border border-red-500/35 px-3.5 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* 4 Scenario Buttons */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              One-Click Evaluation Scenarios
            </div>
            {SCENARIOS.map((sc) => {
              const Icon = sc.icon
              return (
                <button
                  key={sc.id}
                  disabled={simStatus?.running}
                  onClick={() => handleRunScenario(sc.id)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${sc.color}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <Icon className="w-4 h-4 shrink-0" />
                      {sc.title}
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#0B1118]/80 text-[10px] font-mono text-slate-300 shrink-0">
                      {sc.badge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-300 leading-relaxed">
                    {sc.desc}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <Play className="w-3 h-3 fill-current" />
                    Trigger Scenario {sc.id}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Custom Telemetry Injector */}
          <form
            onSubmit={handleSendCustom}
            className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-4 space-y-3"
          >
            <div className="text-xs font-semibold text-white">
              Custom Edge Packet Injector (POST /api/events)
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Edge Node ID
                </label>
                <select
                  value={nodeId}
                  onChange={(e) => setNodeId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B1118] border border-[#1F2D3D] text-xs text-slate-200"
                >
                  <option value="Node-01-NorthField">Node-01-NorthField</option>
                  <option value="Node-02-OrchardEast">Node-02-OrchardEast</option>
                  <option value="Node-03-GrainSilo">Node-03-GrainSilo</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Species Class
                </label>
                <select
                  value={species}
                  onChange={(e) => setSpecies(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B1118] border border-[#1F2D3D] text-xs text-slate-200"
                >
                  <option value="dog">Dog (Ultrasonic)</option>
                  <option value="bird">Bird (Audible 3.5 kHz)</option>
                  <option value="background">Background Noise</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Audio Conf (ESP32)</span>
                  <span className="font-mono text-emerald-400">
                    {Number(audioConf).toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={audioConf}
                  onChange={(e) => setAudioConf(e.target.value)}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Vision Conf (RPi)</span>
                  <span className="font-mono text-cyan-400">
                    {Number(visionConf).toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={visionConf}
                  onChange={(e) => setVisionConf(e.target.value)}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pirTriggered}
                  onChange={(e) => setPirTriggered(e.target.checked)}
                  className="rounded accent-emerald-500"
                />
                PIR Motion Triggered
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                Send Packet
              </button>
            </div>

            {customFeedback && (
              <div className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded px-2.5 py-1.5">
                {customFeedback}
              </div>
            )}
          </form>
        </div>

        {/* Footer Reset Action */}
        <div className="pt-4 mt-5 border-t border-[#1F2D3D] flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Restores baseline 12 seeded episodes
          </span>
          <button
            onClick={handleReset}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111923] hover:bg-[#172331] border border-[#1F2D3D] text-xs font-medium text-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo DB
          </button>
        </div>
      </div>
    </div>
  )
}
