import React from 'react'
import { Activity, Gauge, ShieldAlert, ShieldCheck } from 'lucide-react'

export default function KpiRow({ kpis }) {
  const cards = [
    {
      title: 'Total Detections (24h)',
      value: kpis?.total_detections_24h ?? 0,
      sub: (
        <span className="flex items-center gap-2 text-xs text-slate-400">
          <span className="text-emerald-400 font-medium">
            {kpis?.dog_detections ?? 0} Dog
          </span>
          <span>•</span>
          <span className="text-cyan-400 font-medium">
            {kpis?.bird_detections ?? 0} Bird
          </span>
          <span>•</span>
          <span>{kpis?.episode_count_24h ?? 0} Episodes</span>
        </span>
      ),
      icon: Activity,
      accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    },
    {
      title: 'Verified Deterrents Fired',
      value: kpis?.verified_deterrents_fired ?? 0,
      sub: (
        <span className="text-xs text-slate-400">
          <span className="text-emerald-400 font-semibold">
            {kpis?.animal_left_rate ?? 0}%
          </span>{' '}
          Animal-Left Rate ({kpis?.fused_episodes_count ?? 0} fused episodes)
        </span>
      ),
      icon: ShieldCheck,
      accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    },
    {
      title: 'False Alarms Suppressed',
      value: kpis?.false_alarms_suppressed ?? 0,
      sub: (
        <span className="text-xs text-slate-400">
          Single-sensor noise blocked by{' '}
          <span className="text-amber-400 font-medium">Audio-Vision gate</span>
        </span>
      ),
      icon: ShieldAlert,
      accent: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
    },
    {
      title: 'Avg. Edge Fusion Latency',
      value: `${kpis?.avg_latency_ms ?? 0} ms`,
      sub: (
        <span className="text-xs text-slate-400">
          ESP32 audio (~53 ms) + RPi vision (~110 ms)
        </span>
      ),
      icon: Gauge,
      accent: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25',
    },
  ]

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.title}
            className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-4 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">{card.title}</p>
                <p className="mt-1.5 text-2xl font-bold tracking-tight text-white font-mono">
                  {card.value}
                </p>
              </div>
              <div
                className={`p-2.5 rounded-lg border ${card.accent}`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#1F2D3D]/80">{card.sub}</div>
          </div>
        )
      })}
    </section>
  )
}
