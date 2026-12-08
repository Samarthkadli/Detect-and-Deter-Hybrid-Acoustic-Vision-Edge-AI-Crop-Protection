import React from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  BatteryCharging,
  Camera,
  Cpu,
  HardDrive,
  Layers,
  Mic,
  TrendingUp,
  Zap,
} from 'lucide-react'

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#0E151E',
  border: '1px solid #1F2D3D',
  borderRadius: '10px',
  fontSize: '12px',
  color: '#E2E8F0',
}

export default function AnalyticsView({ analytics, focusMode = 'all' }) {
  const sensorComparison = analytics?.sensor_comparison || []
  const hourlyActivity = analytics?.hourly_activity || []
  const footprint = analytics?.edge_footprint || {}
  const acoustic = footprint.acoustic_node || {}
  const vision = footprint.vision_hub || {}
  const summary = footprint.summary || {}

  const showComparison = focusMode === 'all' || focusMode === 'comparison'
  const showMetrics = focusMode === 'all' || focusMode === 'metrics'

  return (
    <div className="space-y-6">
      {showComparison && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Precision / Recall / F1 Comparison */}
          <div className="lg:col-span-2 rounded-xl bg-[#111923] border border-[#1F2D3D] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Single-Sensor vs. Hybrid Fused Detection Performance
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Precision, Recall, and F1-Score (%) across evaluation field trials
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-mono text-emerald-400">
                +13.2% F1 vs Audio-Only
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sensorComparison}
                  margin={{ top: 10, right: 12, left: -12, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2D3D" />
                  <XAxis
                    dataKey="modality"
                    stroke="#94A3B8"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="#94A3B8"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    unit="%"
                  />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="precision"
                    name="Precision (%)"
                    fill="#10B981"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="recall"
                    name="Recall (%)"
                    fill="#06B6D4"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="f1_score"
                    name="F1-Score (%)"
                    fill="#F59E0B"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* False Triggers / Day Chart */}
          <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                False Triggers / Day
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                92.6% reduction in false deterrent activations via vision cross-check
              </p>
            </div>

            <div className="h-56 w-full mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sensorComparison}
                  margin={{ top: 10, right: 10, left: -16, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2D3D" />
                  <XAxis
                    dataKey="modality"
                    stroke="#94A3B8"
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                    tickFormatter={(v) => v.split(' ')[0]}
                  />
                  <YAxis
                    stroke="#94A3B8"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                  />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar
                    dataKey="false_triggers_per_day"
                    name="False Triggers / Day"
                    radius={[6, 6, 0, 0]}
                  >
                    {sensorComparison.map((entry, idx) => (
                      <Cell
                        key={entry.modality}
                        fill={
                          idx === 2
                            ? '#10B981'
                            : idx === 1
                            ? '#F59E0B'
                            : '#EF4444'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-2 pt-3 border-t border-[#1F2D3D] grid grid-cols-3 gap-2 text-center text-[11px]">
              {sensorComparison.map((row) => (
                <div key={row.modality} className="rounded-lg bg-[#0E151E] p-2">
                  <div className="text-slate-400 truncate">
                    {row.modality.split(' ')[0]}
                  </div>
                  <div className="font-mono font-bold text-white mt-0.5">
                    {row.false_triggers_per_day}/day
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hourly Activity & Deterrence Effectiveness AreaChart */}
      <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Hourly Activity &amp; Deterrence Effectiveness (24h)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Site-level animal arrivals vs. verified deterred departures &amp; suppressed false alarms
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Arrivals
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Deterred Departures
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              Suppressed
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={hourlyActivity}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradArrivals" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradDeterred" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2D3D" />
              <XAxis
                dataKey="hour"
                stroke="#94A3B8"
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                interval={2}
              />
              <YAxis
                allowDecimals={false}
                stroke="#94A3B8"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
              />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Area
                type="monotone"
                dataKey="arrivals"
                name="Total Arrivals"
                stroke="#F59E0B"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#gradArrivals)"
              />
              <Area
                type="monotone"
                dataKey="deterred_departures"
                name="Deterred Departures"
                stroke="#10B981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#gradDeterred)"
              />
              <Area
                type="monotone"
                dataKey="suppressed"
                name="Suppressed"
                stroke="#06B6D4"
                strokeWidth={1.5}
                fillOpacity={0}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Edge Resource Footprint Card */}
      {showMetrics && (
        <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                Edge Resource Footprint &amp; TinyML Model Benchmarks
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Hardware specifications, quantized neural footprint, and estimated daily energy budget
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
              <BatteryCharging className="w-4 h-4" />
              Total Daily Energy: {summary.total_system_energy_mwh ?? 4252} mWh
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* ESP32-S3 Acoustic Node */}
            <div className="rounded-xl bg-[#0E151E] border border-[#1F2D3D] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">
                      {acoustic.hardware || 'ESP32-S3 + INMP441 I2S Mic'}
                    </div>
                    <div className="text-[11px] text-emerald-400 font-mono">
                      {acoustic.model || 'int8 Quantized 1D-CNN'}
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-mono">
                  TinyML Always-On
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-cyan-400" />
                    Features
                  </div>
                  <div className="font-mono text-slate-200 mt-1 text-[11px]">
                    {acoustic.features || '40-band MFCC'}
                  </div>
                </div>
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5">
                  <div className="text-[10px] text-slate-400">Peak RAM</div>
                  <div className="font-mono font-bold text-white mt-1">
                    {acoustic.peak_ram_kb ?? 14.8} KB
                  </div>
                </div>
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <HardDrive className="w-3 h-3 text-emerald-400" />
                    Flash Footprint
                  </div>
                  <div className="font-mono font-bold text-white mt-1">
                    {acoustic.flash_kb ?? 52.4} KB
                  </div>
                </div>
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400" />
                    Inference Latency
                  </div>
                  <div className="font-mono font-bold text-emerald-400 mt-1">
                    {acoustic.inference_ms ?? 53} ms
                  </div>
                </div>
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5 col-span-2">
                  <div className="text-[10px] text-slate-400">
                    Estimated Daily Energy
                  </div>
                  <div className="font-mono font-bold text-cyan-400 mt-1">
                    {acoustic.daily_energy_mwh ?? 412} mWh / day
                  </div>
                </div>
              </div>
            </div>

            {/* Raspberry Pi Vision Hub */}
            <div className="rounded-xl bg-[#0E151E] border border-[#1F2D3D] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">
                      {vision.hardware || 'Raspberry Pi 4/5 + Pi Camera v2'}
                    </div>
                    <div className="text-[11px] text-cyan-400 font-mono">
                      {vision.model || 'MobileNetV2-SSD / YOLOv8n-int8'}
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-400 text-[10px] font-mono">
                  Event-Gated Vision
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-cyan-400" />
                    Input Gate
                  </div>
                  <div className="font-mono text-slate-200 mt-1 text-[11px]">
                    {vision.features || '640x480 ROI'}
                  </div>
                </div>
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5">
                  <div className="text-[10px] text-slate-400">Peak RAM</div>
                  <div className="font-mono font-bold text-white mt-1">
                    {vision.peak_ram_mb ?? 118.4} MB
                  </div>
                </div>
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <HardDrive className="w-3 h-3 text-cyan-400" />
                    Model Size
                  </div>
                  <div className="font-mono font-bold text-white mt-1">
                    {vision.flash_mb ?? 14.2} MB
                  </div>
                </div>
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400" />
                    Inference Latency
                  </div>
                  <div className="font-mono font-bold text-cyan-400 mt-1">
                    {vision.inference_ms ?? 110} ms
                  </div>
                </div>
                <div className="rounded-lg bg-[#111923] border border-[#1F2D3D] p-2.5 col-span-2">
                  <div className="text-[10px] text-slate-400">
                    Estimated Daily Energy
                  </div>
                  <div className="font-mono font-bold text-amber-400 mt-1">
                    {vision.daily_energy_mwh ?? 3840} mWh / day
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
