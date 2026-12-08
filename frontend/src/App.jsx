import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Bird,
  Dog,
  Play,
  SlidersHorizontal,
  Square,
  Wind,
} from 'lucide-react'
import {
  fetchDashboard,
  stopSimulation,
  subscribeToStream,
  triggerScenario,
} from './api'
import AnalyticsView from './components/AnalyticsView'
import FusionInspector from './components/FusionInspector'
import KpiRow from './components/KpiRow'
import Sidebar from './components/Sidebar'
import SimulatorDrawer from './components/SimulatorDrawer'
import SiteTimelineTable from './components/SiteTimelineTable'
import TopBar from './components/TopBar'

const QUICK_SCENARIOS = [
  {
    id: 'A',
    label: 'Scenario A: Stray Dog',
    sub: 'Audio+Vision -> Ultrasonic',
    icon: Dog,
    tone: 'hover:border-indigo-400/60 hover:bg-indigo-500/10',
  },
  {
    id: 'B',
    label: 'Scenario B: Bird Flock',
    sub: 'Adapts at N=8s -> Departs',
    icon: Bird,
    tone: 'hover:border-cyan-400/60 hover:bg-cyan-500/10',
  },
  {
    id: 'C',
    label: 'Scenario C: Wind / Noise',
    sub: 'Audio Only -> Suppressed',
    icon: Wind,
    tone: 'hover:border-amber-400/60 hover:bg-amber-500/10',
  },
  {
    id: 'D',
    label: 'Scenario D: 2-Min Stream',
    sub: 'Mixed Field Sequence',
    icon: Activity,
    tone: 'hover:border-emerald-400/60 hover:bg-emerald-500/10',
  },
]

export default function App() {
  const [activeView, setActiveView] = useState('live')
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sseConnected, setSseConnected] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedEventId, setSelectedEventId] = useState(null)
  const [simBannerError, setSimBannerError] = useState('')

  const loadData = useCallback(async () => {
    try {
      const data = await fetchDashboard()
      setDashboard(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to connect to backend API')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    const pollId = setInterval(loadData, 4000)
    const unsubscribe = subscribeToStream(
      (eventName, payload) => {
        if (eventName === 'simulator_status') {
          setDashboard((prev) =>
            prev ? { ...prev, simulator: payload } : prev
          )
        }
        if (
          eventName === 'detection' ||
          eventName === 'episode_closed' ||
          eventName === 'reset'
        ) {
          if (eventName === 'detection' && payload?.detection?.event_id) {
            setSelectedEventId(payload.detection.event_id)
          }
          loadData()
        }
      },
      (connected) => setSseConnected(connected)
    )

    return () => {
      clearInterval(pollId)
      unsubscribe()
    }
  }, [loadData])

  const kpis = dashboard?.kpis
  const siteEvents = dashboard?.site_events || []
  const rawDetections = dashboard?.raw_detections || []
  const analytics = dashboard?.analytics
  const simStatus = dashboard?.simulator || {}

  const activeDeterrence = useMemo(
    () =>
      siteEvents.some(
        (ep) => ep.status === 'Active' && ep.outcome === 'Active Deterrence'
      ),
    [siteEvents]
  )

  const inspectedDetection = useMemo(() => {
    if (selectedEventId) {
      const match = rawDetections.find((r) => r.event_id === selectedEventId)
      if (match) return match
    }
    return rawDetections[0] || null
  }, [rawDetections, selectedEventId])

  const handleQuickScenario = async (id) => {
    setSimBannerError('')
    try {
      await triggerScenario(id)
      loadData()
    } catch (err) {
      setSimBannerError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-[#0B1118] text-slate-100 flex flex-col md:flex-row">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        activeEpisodesCount={kpis?.active_episodes_count || 0}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          sseConnected={sseConnected}
          activeDeterrence={activeDeterrence}
          simRunning={Boolean(simStatus.running)}
          onOpenSimulator={() => setDrawerOpen(true)}
        />

        <main className="flex-1 p-5 lg:p-6 space-y-5 max-w-[1600px] w-full mx-auto">
          {/* Research Project Title Banner & Quick Demo Simulator Toolbar */}
          <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                  M.Tech Research System • Live Edge Telemetry
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Detect and Deter: Hybrid Acoustic-Vision Edge AI Crop Protection
                </h2>
              </div>

              <button
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1118] hover:bg-[#15202D] border border-[#1F2D3D] text-xs font-medium text-slate-300"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                Custom Packet / Reset
              </button>
            </div>

            {/* Built-in Demo Simulator Toolbar (4 one-click scenario buttons) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-1">
              {QUICK_SCENARIOS.map((sc) => {
                const Icon = sc.icon
                const isRunningThis =
                  simStatus.running && simStatus.scenario === sc.id
                return (
                  <button
                    key={sc.id}
                    disabled={simStatus.running}
                    onClick={() => handleQuickScenario(sc.id)}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[#0E151E] border transition-all text-left disabled:opacity-55 ${
                      isRunningThis
                        ? 'border-emerald-500/60 bg-emerald-500/10'
                        : `border-[#1F2D3D] ${sc.tone}`
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-1.5 rounded-md bg-[#111923] border border-[#1F2D3D] text-emerald-400 shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {sc.label}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {sc.sub}
                        </div>
                      </div>
                    </div>
                    <Play className="w-3.5 h-3.5 text-emerald-400 shrink-0 fill-current" />
                  </button>
                )
              })}
            </div>

            {(simStatus.running || simStatus.step || simBannerError) && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#0B1118] border border-[#1F2D3D] text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      simBannerError
                        ? 'bg-red-400'
                        : simStatus.running
                        ? 'bg-emerald-400 animate-ping'
                        : 'bg-emerald-400'
                    }`}
                  />
                  <span className="text-slate-200 truncate">
                    {simBannerError || simStatus.step}
                  </span>
                </div>

                {simStatus.running && (
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-[11px] text-emerald-400">
                      {simStatus.progress || 0}%
                    </span>
                    <button
                      onClick={() => stopSimulation().then(loadData)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-500/20 hover:bg-red-500/30 border border-red-500/35 text-[11px] font-semibold text-red-300"
                    >
                      <Square className="w-2.5 h-2.5 fill-current" />
                      Stop
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/15 border border-red-500/35 px-4 py-3 text-xs text-red-300">
              Backend connection error: {error}. Ensure Flask is running on port 5001.
            </div>
          )}

          {/* Top KPI Summary Row */}
          <KpiRow kpis={kpis} />

          {loading && !dashboard ? (
            <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] p-12 text-center text-sm text-slate-400">
              Loading telemetry database and edge fusion state...
            </div>
          ) : (
            <>
              {activeView === 'live' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                    <div className="xl:col-span-8">
                      <SiteTimelineTable
                        siteEvents={siteEvents}
                        selectedEventId={
                          selectedEventId || inspectedDetection?.event_id
                        }
                        onSelectEvent={(ep) => setSelectedEventId(ep.event_id)}
                        compact
                      />
                    </div>
                    <div className="xl:col-span-4">
                      <FusionInspector
                        latestDetection={inspectedDetection}
                        rawDetections={rawDetections}
                      />
                    </div>
                  </div>
                  <AnalyticsView analytics={analytics} focusMode="all" />
                </div>
              )}

              {activeView === 'timeline' && (
                <div className="space-y-6">
                  <SiteTimelineTable
                    siteEvents={siteEvents}
                    selectedEventId={
                      selectedEventId || inspectedDetection?.event_id
                    }
                    onSelectEvent={(ep) => setSelectedEventId(ep.event_id)}
                  />
                  <FusionInspector
                    latestDetection={inspectedDetection}
                    rawDetections={rawDetections}
                  />
                </div>
              )}

              {activeView === 'metrics' && (
                <AnalyticsView analytics={analytics} focusMode="metrics" />
              )}

              {activeView === 'comparison' && (
                <AnalyticsView analytics={analytics} focusMode="comparison" />
              )}
            </>
          )}
        </main>
      </div>

      <SimulatorDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        simStatus={simStatus}
        onRefresh={loadData}
      />
    </div>
  )
}
