const API_BASE = import.meta.env.VITE_API_URL || ''

export async function fetchDashboard() {
  const res = await fetch(`${API_BASE}/api/dashboard`)
  if (!res.ok) throw new Error(`Dashboard fetch failed (${res.status})`)
  return res.json()
}

export async function postEvent(payload) {
  const res = await fetch(`${API_BASE}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Event post failed (${res.status})`)
  return res.json()
}

export async function triggerScenario(scenario) {
  const res = await fetch(`${API_BASE}/api/simulate/scenario`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scenario }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Scenario failed (${res.status})`)
  return data
}

export async function stopSimulation() {
  const res = await fetch(`${API_BASE}/api/simulate/stop`, { method: 'POST' })
  return res.json()
}

export async function resetDemoData() {
  const res = await fetch(`${API_BASE}/api/reset-demo`, { method: 'POST' })
  if (!res.ok) throw new Error(`Reset failed (${res.status})`)
  return res.json()
}

export function getExportUrl(format = 'csv') {
  return `${API_BASE}/api/export?format=${encodeURIComponent(format)}`
}

export function subscribeToStream(onMessage, onStatusChange) {
  const source = new EventSource(`${API_BASE}/api/stream`)

  source.onopen = () => {
    onStatusChange?.(true)
  }

  source.onerror = () => {
    onStatusChange?.(false)
  }

  const events = ['connected', 'detection', 'episode_closed', 'simulator_status', 'reset']
  events.forEach((evtName) => {
    source.addEventListener(evtName, (event) => {
      try {
        const parsed = JSON.parse(event.data)
        onMessage(evtName, parsed)
      } catch {
        onMessage(evtName, {})
      }
    })
  })

  return () => {
    source.close()
  }
}
