import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Check, CheckCheck, Eye, Trash2 } from 'lucide-react'
import { alertApi, customerApi } from '../services/api'
import { Badge, Button } from '../components/ui'
import { Card, StatCard } from '../components/ui/Card'
import { fmt } from '../utils/helpers'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const FILTERS = ['All', 'Critical', 'High', 'Medium', 'Contacted']

const levelRank = (alert) => {
  if (alert.contacted) return 0
  if ((alert.churnProbability || 0) > 80) return 3
  if ((alert.churnProbability || 0) >= 60) return 2
  return 1
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState([])
  const [filter, setFilter] = useState('All')
  const navigate = useNavigate()

  const load = () => {
    setLoading(true)
    alertApi.getAll()
      .then((response) => setAlerts((response.data || []).map((alert) => ({ ...alert, contacted: false }))))
      .catch(() => toast.error('Failed to load alerts'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filteredAlerts = useMemo(() => alerts
    .slice()
    .sort((a, b) => levelRank(b) - levelRank(a) || new Date(b.createdAt) - new Date(a.createdAt))
    .filter((alert) => {
      if (filter === 'Contacted') return alert.contacted
      if (filter === 'Critical') return !alert.contacted && (alert.churnProbability || 0) > 80
      if (filter === 'High') return !alert.contacted && (alert.churnProbability || 0) >= 60 && (alert.churnProbability || 0) <= 80
      if (filter === 'Medium') return !alert.contacted && (alert.churnProbability || 0) < 60
      return true
    }), [alerts, filter])

  const stats = useMemo(() => ({
    total: alerts.filter((alert) => !alert.contacted).length,
    today: alerts.filter((alert) => new Date(alert.createdAt).toDateString() === new Date().toDateString()).length,
    revenueAtRisk: alerts.filter((alert) => !alert.contacted).reduce((sum, alert) => sum + (alert.monthlyCharges || 0), 0),
  }), [alerts])

  const toggleSelected = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id])
  }

  const markContacted = async (alert) => {
    try {
      await customerApi.updateStatus(alert.customerId, { status: 'contacted' })
      setAlerts((prev) => prev.map((item) => item.id === alert.id ? { ...item, contacted: true } : item))
      toast.success('Customer marked as contacted')
    } catch {
      toast.error('Failed to mark customer as contacted')
    }
  }

  const dismissAlert = async (alertId) => {
    try {
      await alertApi.dismiss(alertId)
      setAlerts((prev) => prev.filter((alert) => alert.id !== alertId))
      setSelected((prev) => prev.filter((id) => id !== alertId))
    } catch {
      toast.error('Failed to dismiss alert')
    }
  }

  const markSelectedContacted = async () => {
    for (const id of selected) {
      const alert = alerts.find((item) => item.id === id)
      if (alert) await markContacted(alert)
    }
    setSelected([])
  }

  const dismissSelected = async () => {
    for (const id of selected) {
      await dismissAlert(id)
    }
    setSelected([])
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Active Alerts" value={stats.total} color="red" />
        <StatCard title="Alerts Today" value={stats.today} color="amber" />
        <StatCard title="Revenue at Risk" value={fmt.currency(stats.revenueAtRisk)} color="brand" />
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-4 py-2 rounded-full text-sm font-semibold ${filter === item ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
          >
            {item}
          </button>
        ))}
      </div>

      {selected.length > 0 && (
        <Card animate={false} className="sticky top-20 z-10 flex flex-wrap items-center justify-between gap-3 bg-brand-50 dark:bg-brand-900/10">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{selected.length} alert(s) selected</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={markSelectedContacted}><CheckCheck size={14} /> Mark {selected.length} as Contacted</Button>
            <Button variant="outline" size="sm" onClick={dismissSelected}><Trash2 size={14} /> Dismiss {selected.length} Alerts</Button>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading alerts...</div>
      ) : filteredAlerts.length === 0 ? (
        <Card className="text-center py-16 border-emerald-200 bg-emerald-50 dark:bg-emerald-900/10 dark:border-emerald-900/30">
          <Bell size={40} className="mx-auto text-emerald-500 mb-3" />
          <p className="text-emerald-700 dark:text-emerald-300 font-medium">All clear! No high-risk customers right now.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filteredAlerts.map((alert) => {
              const borderClass = (alert.churnProbability || 0) > 80
                ? 'border-l-red-500'
                : (alert.churnProbability || 0) >= 60
                  ? 'border-l-amber-500'
                  : 'border-l-yellow-400'

              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className={`border-l-4 ${borderClass}`}
                >
                  <Card animate={false} className="flex flex-col gap-4 md:flex-row md:items-start">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <input type="checkbox" checked={selected.includes(alert.id)} onChange={() => toggleSelected(alert.id)} className="mt-1" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900 dark:text-white">{alert.customerName}</p>
                          <Badge variant={alert.riskLevel}>{alert.riskLevel}</Badge>
                          {alert.contacted && <Badge variant="default">Contacted</Badge>}
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{alert.message}</p>
                        <p className="text-xs text-slate-400 mt-2">{fmt.relativeTime(alert.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {!alert.contacted ? (
                        <>
                          <Button variant="outline" size="sm" onClick={() => navigate(`/customers/${alert.customerId}`)}><Eye size={14} /> View Profile</Button>
                          <Button size="sm" onClick={() => markContacted(alert)}><Check size={14} /> Mark Contacted</Button>
                          <Button variant="outline" size="sm" onClick={() => dismissAlert(alert.id)}><Trash2 size={14} /> Dismiss</Button>
                        </>
                      ) : (
                        <Badge variant="default">Contacted</Badge>
                      )}
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
