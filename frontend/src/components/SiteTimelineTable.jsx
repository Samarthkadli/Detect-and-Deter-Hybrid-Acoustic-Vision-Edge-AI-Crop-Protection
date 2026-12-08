import React, { useMemo, useState } from 'react'
import {
  Bird,
  Dog,
  Filter,
  Radio,
  Search,
  Volume2,
  Wind,
} from 'lucide-react'
import { formatDuration, formatTimeShort, pct } from '../utils/formatters'

function SpeciesBadge({ species }) {
  if (species === 'dog') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-xs font-medium">
        <Dog className="w-3.5 h-3.5" />
        Dog
      </span>
    )
  }
  if (species === 'bird') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-medium">
        <Bird className="w-3.5 h-3.5" />
        Bird
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-700/40 text-slate-300 border border-slate-600/40 text-xs font-medium">
      <Wind className="w-3.5 h-3.5" />
      Ambient
    </span>
  )
}

function StatusPill({ outcome, status }) {
  if (status === 'Active' && outcome === 'Active Deterrence') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/35 text-xs font-semibold animate-pulse">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        Active Deterrence
      </span>
    )
  }
  if (outcome === 'Animal Left') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-semibold">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        Animal Left
      </span>
    )
  }
  if (outcome === 'False Alarm Suppressed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-xs font-semibold">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        Suppressed
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30 text-xs font-semibold">
      <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
      {outcome || 'Persisted'}
    </span>
  )
}

export default function SiteTimelineTable({
  siteEvents,
  selectedEventId,
  onSelectEvent,
  compact = false,
}) {
  const [speciesFilter, setSpeciesFilter] = useState('all')
  const [outcomeFilter, setOutcomeFilter] = useState('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    return (siteEvents || []).filter((ep) => {
      if (speciesFilter !== 'all' && ep.species !== speciesFilter) return false
      if (outcomeFilter !== 'all' && ep.outcome !== outcomeFilter) return false
      if (query.trim()) {
        const q = query.trim().toLowerCase()
        const hay = `${ep.event_id} ${ep.node_id} ${ep.species} ${ep.deterrent_used} ${ep.outcome}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [siteEvents, speciesFilter, outcomeFilter, query])

  const displayRows = compact ? filtered.slice(0, 12) : filtered

  return (
    <div className="rounded-xl bg-[#111923] border border-[#1F2D3D] overflow-hidden flex flex-col">
      {/* Header & Filters */}
      <div className="px-5 py-4 border-b border-[#1F2D3D] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400" />
            Site-Level Wildlife Activity Episodes
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Consecutive detections grouped by species &amp; node (cleared after &gt;15s silence)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter ID or node..."
              className="pl-8 pr-3 py-1.5 rounded-lg bg-[#0B1118] border border-[#1F2D3D] text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/60 w-40"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#0B1118] border border-[#1F2D3D] text-xs text-slate-200 focus:outline-none focus:border-emerald-500/60"
            >
              <option value="all">All Species</option>
              <option value="dog">Dog</option>
              <option value="bird">Bird</option>
              <option value="background">Ambient</option>
            </select>

            <select
              value={outcomeFilter}
              onChange={(e) => setOutcomeFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#0B1118] border border-[#1F2D3D] text-xs text-slate-200 focus:outline-none focus:border-emerald-500/60"
            >
              <option value="all">All Outcomes</option>
              <option value="Animal Left">Animal Left</option>
              <option value="Active Deterrence">Active Deterrence</option>
              <option value="False Alarm Suppressed">Suppressed</option>
              <option value="Persisted">Persisted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#1F2D3D] bg-[#0E151E]/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="py-3 px-4">Event ID</th>
              <th className="py-3 px-3">Species</th>
              <th className="py-3 px-3">Arrival</th>
              <th className="py-3 px-3">Peak</th>
              <th className="py-3 px-3">Departure</th>
              <th className="py-3 px-3 min-w-[165px]">Audio vs. Vision Conf</th>
              <th className="py-3 px-3">Deterrent &amp; Adaptation</th>
              <th className="py-3 px-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F2D3D]/70 text-xs">
            {displayRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-500">
                  No site-level episodes match the selected filters.
                </td>
              </tr>
            ) : (
              displayRows.map((ep) => {
                const isSelected = selectedEventId === ep.event_id
                const audioOk = ep.max_audio_conf >= 0.75
                const visionOk = ep.max_vision_conf >= 0.70

                return (
                  <tr
                    key={ep.event_id}
                    onClick={() => onSelectEvent?.(ep)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-emerald-500/10'
                        : 'hover:bg-[#15202D]/80'
                    }`}
                  >
                    <td className="py-3 px-4 align-top">
                      <div className="font-mono font-semibold text-white">
                        {ep.event_id}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {ep.node_id}
                      </div>
                    </td>

                    <td className="py-3 px-3 align-top">
                      <SpeciesBadge species={ep.species} />
                    </td>

                    <td className="py-3 px-3 align-top font-mono text-slate-300">
                      <div>{formatTimeShort(ep.arrival_time)}</div>
                      <div className="text-[10px] text-slate-500">
                        Dur: {formatDuration(ep.duration_sec)}
                      </div>
                    </td>

                    <td className="py-3 px-3 align-top font-mono text-slate-300">
                      {formatTimeShort(ep.peak_time)}
                    </td>

                    <td className="py-3 px-3 align-top font-mono">
                      {ep.departure_time === 'Active' ? (
                        <span className="text-red-400 font-semibold">Active</span>
                      ) : (
                        <span className="text-slate-300">
                          {formatTimeShort(ep.departure_time)}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 align-top space-y-1.5">
                      <div>
                        <div className="flex justify-between text-[10px] mb-0.5">
                          <span className="text-slate-400">Audio</span>
                          <span
                            className={`font-mono font-semibold ${
                              audioOk ? 'text-emerald-400' : 'text-slate-400'
                            }`}
                          >
                            {pct(ep.max_audio_conf)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#0B1118] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              audioOk ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.round(ep.max_audio_conf * 100)}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] mb-0.5">
                          <span className="text-slate-400">Vision</span>
                          <span
                            className={`font-mono font-semibold ${
                              visionOk ? 'text-cyan-400' : 'text-amber-400'
                            }`}
                          >
                            {pct(ep.max_vision_conf)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#0B1118] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              visionOk ? 'bg-cyan-400' : 'bg-amber-500/70'
                            }`}
                            style={{ width: `${Math.round(ep.max_vision_conf * 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 align-top">
                      {ep.deterrent_used === 'None' ? (
                        <span className="text-slate-500 italic">None emitted</span>
                      ) : (
                        <div>
                          <div className="text-slate-200 font-medium flex items-center gap-1">
                            <Volume2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>{ep.deterrent_used}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded bg-[#0B1118] border border-[#1F2D3D] font-mono text-[10px] text-cyan-300">
                              {ep.adaptation_mode}
                            </span>
                            {ep.adaptations_count > 0 && (
                              <span className="text-[10px] text-amber-400 font-mono">
                                +{ep.adaptations_count} adapt
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                      <StatusPill outcome={ep.outcome} status={ep.status} />
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
