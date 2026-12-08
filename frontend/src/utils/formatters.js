export function formatTimeShort(isoStr) {
  if (!isoStr || isoStr === 'Active') return isoStr || '—'
  const date = new Date(isoStr)
  if (Number.isNaN(date.getTime())) return isoStr
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export function formatRelativeTime(isoStr) {
  if (!isoStr) return '—'
  const date = new Date(isoStr)
  if (Number.isNaN(date.getTime())) return isoStr
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (diffSec < 60) return `${diffSec}s ago`
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
  return `${Math.floor(diffSec / 3600)}h ago`
}

export function formatDuration(sec) {
  if (sec === undefined || sec === null) return '—'
  const rounded = Math.round(sec)
  if (rounded < 60) return `${rounded}s`
  const m = Math.floor(rounded / 60)
  const s = rounded % 60
  return `${m}m ${s}s`
}

export function pct(val) {
  const num = Number(val || 0)
  return `${Math.round(num * 100)}%`
}
