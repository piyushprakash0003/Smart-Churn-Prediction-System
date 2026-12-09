import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs) => twMerge(clsx(inputs))

export const riskColor = (level) => ({
  HIGH:   'badge-high',
  MEDIUM: 'badge-medium',
  LOW:    'badge-low',
}[level] || 'badge-low')

export const riskBg = (level) => ({
  HIGH:   'bg-red-500',
  MEDIUM: 'bg-amber-500',
  LOW:    'bg-emerald-500',
}[level] || 'bg-emerald-500')

export const contractLabel = (v) => (['Month-to-month', 'One year', 'Two year'][v] || 'Unknown')
export const internetLabel = (v) => (['DSL', 'Fiber optic', 'No Internet'][v] || 'Unknown')

export const fmt = {
  currency: (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  percent:  (n) => `${Number(n).toFixed(1)}%`,
  date:     (s) => s ? new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—',
  time:     (s) => s ? new Date(s).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—',
  relativeTime: (s) => {
    if (!s) return '—'
    const diffMs = Date.now() - new Date(s).getTime()
    const minutes = Math.max(1, Math.round(diffMs / 60000))
    if (minutes < 60) return `${minutes} min ago`
    const hours = Math.round(minutes / 60)
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
    const days = Math.round(hours / 24)
    return `${days} day${days === 1 ? '' : 's'} ago`
  },
}
