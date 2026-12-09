import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, DollarSign, PieChart as PieIcon, Users } from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart as RLineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import toast from 'react-hot-toast'
import { Card, StatCard } from '../components/ui/Card'
import { useWorkflowStore } from '../store'
import {
  confidenceLevel,
  detectColumns,
  generateInsights,
  metricsFromRows,
  predictLogistic,
  summaryText,
  toCsv,
  trendByDate,
} from '../utils/smartDecision'

const PIE_COLORS = ['#ef4444', '#22c55e']

const trendFromRisk = (rows) => {
  const buckets = [
    { period: '0-20', total: 0 },
    { period: '21-40', total: 0 },
    { period: '41-60', total: 0 },
    { period: '61-80', total: 0 },
    { period: '81-100', total: 0 },
  ]
  rows.forEach((r) => {
    const s = r.riskScore
    if (s <= 20) buckets[0].total += 1
    else if (s <= 40) buckets[1].total += 1
    else if (s <= 60) buckets[2].total += 1
    else if (s <= 80) buckets[3].total += 1
    else buckets[4].total += 1
  })
  return buckets
}

export default function ResultsPage() {
  const navigate = useNavigate()
  const {
    uploadedDataset,
    analysisResults,
    setAnalysisResults,
    reset,
    selectedHighRiskUserIds,
    setSelectedHighRiskUserIds,
    setRetentionStats,
  } = useWorkflowStore()
  const [usageThreshold, setUsageThreshold] = useState(25)
  const [spendThreshold, setSpendThreshold] = useState(50)
  const [scoredRows, setScoredRows] = useState(analysisResults?.scoredRows || [])
  const [editLog, setEditLog] = useState([])
  const [reviewed, setReviewed] = useState(false)
  const [finalConfirm, setFinalConfirm] = useState(false)
  const [actionTaken, setActionTaken] = useState(false)

  const headers = uploadedDataset?.headers || analysisResults?.headers || []
  const rows = uploadedDataset?.rowsData || analysisResults?.rowsData || []
  const types = uploadedDataset?.types || analysisResults?.types || {}
  const quality = analysisResults?.quality

  const mapping = useMemo(() => detectColumns(headers, types), [headers, types])
  const previousRun = analysisResults?.lastRun || null

  const runPrediction = () => {
    if (!rows.length) {
      toast.error('No dataset loaded. Please upload a CSV first.')
      return
    }
    if (!mapping.usage || !mapping.spend || !mapping.tenure) {
      toast.error('Need at least 3 numeric columns to derive usage/spend/tenure.')
      return
    }
    const predictions = predictLogistic(rows, mapping, {
      usage: Number(usageThreshold),
      spend: Number(spendThreshold),
    })
    setScoredRows(predictions)
    setAnalysisResults({
      ...(analysisResults || {}),
      scoredRows: predictions,
      mapping,
      uploadedAt: new Date().toISOString(),
    })
    setReviewed(false)
    setFinalConfirm(false)
    setActionTaken(false)
    setEditLog([])
    setSelectedHighRiskUserIds([])
    toast.success('Prediction completed')
  }

  const onEditLabel = (rowKey, value) => {
    setScoredRows((prev) => {
      const updated = prev.map((r) => {
        if (r.rowKey !== rowKey) return r
        if (r.churnLabel === value) return r
        setEditLog((log) => [...log, {
          at: new Date().toISOString(),
          customerId: r.customerId,
          from: r.churnLabel,
          to: value,
        }])
        return { ...r, churnLabel: value }
      })
      setAnalysisResults({
        ...(analysisResults || {}),
        scoredRows: updated,
      })
      return updated
    })
  }

  const metrics = useMemo(() => metricsFromRows(scoredRows), [scoredRows])
  const insights = useMemo(() => generateInsights(scoredRows, metrics), [scoredRows, metrics])
  const summary = useMemo(() => summaryText(metrics, insights), [metrics, insights])
  const confidence = useMemo(() => confidenceLevel(quality?.score || 0), [quality])
  const hasReliableDateColumn = useMemo(() => {
    if (!mapping?.date) return false
    return /(date|month|year|time)/i.test(String(mapping.date))
  }, [mapping])
  const dateTrend = useMemo(() => {
    if (!hasReliableDateColumn) return null
    return trendByDate(scoredRows)
  }, [scoredRows, hasReliableDateColumn])
  const lineData = dateTrend || trendFromRisk(scoredRows)
  const lineYKey = dateTrend ? 'churnPct' : 'total'
  const highRiskRows = useMemo(() => scoredRows.filter((r) => r.riskScore >= 60), [scoredRows])
  const pieData = useMemo(() => [
    { name: 'Churn', value: metrics.churnCount },
    { name: 'Non-Churn', value: metrics.nonChurnCount },
  ], [metrics])
  const comparison = previousRun ? Number((metrics.churnPct - previousRun.churnPct).toFixed(1)) : null

  const exportFile = (name, content) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = name
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const saveHistory = () => {
    setAnalysisResults({
      ...(analysisResults || {}),
      lastRun: {
        runAt: new Date().toISOString(),
        churnPct: metrics.churnPct,
        total: metrics.total,
      },
    })
  }

  const proceedAction = () => {
    if (!reviewed) return toast.error('Please review results first')
    if (!finalConfirm) return toast.error('Please confirm before proceeding')
    if (selectedHighRiskUserIds.length === 0) {
      toast.error('Please select at least one high-risk customer before running retention action.')
      return
    }
    setActionTaken(true)
    saveHistory()
    const offersSent = selectedHighRiskUserIds.length
    const inProgress = offersSent
    const completed = 0
    setRetentionStats({
      offersSent,
      inProgress,
      completed,
      conversionRate: 0,
      selectedUserIds: selectedHighRiskUserIds,
      updatedAt: new Date().toISOString(),
    })
    toast.success(`Retention notification simulated for ${offersSent} selected high-risk customers`)
  }

  if (!rows.length) {
    return (
      <Card animate={false}>
        <div className="p-8 text-center space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">No Uploaded Dataset Found</h2>
          <p className="text-slate-600 dark:text-slate-400">Upload a CSV once to continue the analysis pipeline.</p>
          <button className="btn-primary" onClick={() => navigate('/upload')}>Go To Upload</button>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Smart Churn Prediction & Decision System</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Upload once, use everywhere.</p>
      </section>

      <Card animate={false} className="space-y-3">
        <h3 className="font-semibold text-slate-900 dark:text-white">Dataset Info</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
          <p><strong>Dataset:</strong> {uploadedDataset?.fileName || analysisResults?.datasetMeta?.fileName || 'Uploaded CSV'}</p>
          <p><strong>Rows:</strong> {rows.length}</p>
          <p><strong>Columns:</strong> {headers.length}</p>
          <p><strong>Dataset Type:</strong> {uploadedDataset?.datasetType || analysisResults?.datasetMeta?.datasetType || 'Custom'}</p>
        </div>
        <div>
          <button
            className="btn-secondary"
            onClick={() => {
              reset()
              navigate('/upload')
            }}
          >
            Change Dataset
          </button>
        </div>
      </Card>

      <Card animate={false} className="space-y-4">
        <h3 className="font-semibold text-slate-900 dark:text-white">Model & Thresholds</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-xs">Usage threshold</label>
            <input type="number" className="input" value={usageThreshold} onChange={(e) => setUsageThreshold(e.target.value)} />
          </div>
          <div>
            <label className="text-xs">Spend threshold</label>
            <input type="number" className="input" value={spendThreshold} onChange={(e) => setSpendThreshold(e.target.value)} />
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full" onClick={runPrediction}>Run Prediction</button>
          </div>
        </div>
      </Card>

      {scoredRows.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard title="Total Customers" value={metrics.total.toLocaleString()} icon={Users} color="brand" />
            <StatCard title="Churn %" value={`${metrics.churnPct}%`} icon={AlertTriangle} color="red" />
            <StatCard title="High-Risk Users" value={metrics.highRisk.toLocaleString()} icon={CheckCircle2} color="emerald" />
            <StatCard title="Low-Value Users" value={metrics.lowValue.toLocaleString()} icon={DollarSign} color="amber" />
          </div>

          <Card animate={false}>
            <p className="text-sm"><strong>Prediction Confidence:</strong> {confidence.level} ({confidence.confidenceScore}/100)</p>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card animate={false}>
              <h4 className="font-semibold mb-3">Trend</h4>
              <ResponsiveContainer width="100%" height={220}>
                <RLineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey={lineYKey} stroke="#2563eb" strokeWidth={2} />
                </RLineChart>
              </ResponsiveContainer>
            </Card>
            <Card animate={false}>
              <h4 className="font-semibold mb-3">Bar Comparison</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={[{ name: 'Customers', churn: metrics.churnCount, nonChurn: metrics.nonChurnCount }]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="churn" fill="#ef4444" />
                  <Bar dataKey="nonChurn" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card animate={false}>
              <h4 className="font-semibold mb-3 inline-flex items-center gap-2"><PieIcon size={16} /> Pie Distribution</h4>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                    {pieData.map((entry, idx) => <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <Card animate={false}>
            <h4 className="font-semibold mb-2">Insights</h4>
            <ul className="text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {insights.map((i) => <li key={i}>{i}</li>)}
            </ul>
          </Card>

          <Card animate={false}>
            <h4 className="font-semibold mb-2">Summary</h4>
            <p className="text-sm text-slate-700 dark:text-slate-300">{summary}</p>
            {previousRun && (
              <p className="text-xs text-slate-500 mt-2">
                Previous churn: {previousRun.churnPct}% | Current: {metrics.churnPct}% ({comparison >= 0 ? '+' : ''}{comparison}%)
              </p>
            )}
          </Card>

          <Card animate={false} className="space-y-3">
            <h4 className="font-semibold">User Editing</h4>
            <div className="max-h-64 overflow-auto border border-slate-200 dark:border-slate-700 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0">
                  <tr>
                    <th className="px-2 py-1 text-left">Customer</th>
                    <th className="px-2 py-1 text-left">Risk</th>
                    <th className="px-2 py-1 text-left">Churn Label</th>
                  </tr>
                </thead>
                <tbody>
                  {scoredRows.slice(0, 60).map((r) => (
                    <tr key={r.rowKey} className="border-t border-slate-100 dark:border-slate-800">
                      <td className="px-2 py-1">{r.customerName}</td>
                      <td className="px-2 py-1">{r.riskScore}</td>
                      <td className="px-2 py-1">
                        <select value={r.churnLabel} className="input h-7 py-0" onChange={(e) => onEditLabel(r.rowKey, e.target.value)}>
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500">Tracked edits: {editLog.length}</p>
          </Card>

          <Card animate={false} className="space-y-3">
            <h4 className="font-semibold">Export Files</h4>
            <div className="flex flex-wrap gap-2">
              <button className="btn-secondary" onClick={() => exportFile('churn-customers.csv', toCsv(scoredRows.filter((r) => r.churnLabel === 'Yes'), ['customerId', 'customerName', 'riskScore', 'churnLabel', 'lowValue']))}>Churn Customers CSV</button>
              <button className="btn-secondary" onClick={() => exportFile('non-churn-customers.csv', toCsv(scoredRows.filter((r) => r.churnLabel === 'No'), ['customerId', 'customerName', 'riskScore', 'churnLabel', 'lowValue']))}>Non-Churn Customers CSV</button>
            </div>
          </Card>

          <Card animate={false} className="space-y-3">
            <h4 className="font-semibold">Pre-Action Review</h4>
            <p className="text-sm">Selected high-risk customers: {selectedHighRiskUserIds.length}</p>
            {selectedHighRiskUserIds.length === 0 && (
              <p className="text-xs text-red-600">No high-risk customers selected</p>
            )}
            <button className="btn-secondary" onClick={() => navigate('/high-risk')}>Go to High-Risk & Select Customers</button>
            {highRiskRows.slice(0, 8).map((r) => (
              <div key={r.rowKey} className="text-xs border border-slate-200 dark:border-slate-700 rounded px-2 py-1 flex items-center justify-between">
                <span>{r.customerName}</span>
                <span className="font-semibold">Risk {r.riskScore}</span>
              </div>
            ))}
            {scoredRows.some((r) => r.riskScore <= 40 && r.churnLabel === 'Yes') && (
              <p className="text-xs text-amber-600">Warning: low-risk users are included in churn group.</p>
            )}
          </Card>

          <Card animate={false} className="space-y-3">
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} />
              I have reviewed the results
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={finalConfirm} onChange={(e) => setFinalConfirm(e.target.checked)} />
              Proceed with retention action?
            </label>
            <button
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={selectedHighRiskUserIds.length === 0}
              onClick={proceedAction}
            >
              Run Basic Retention Action
            </button>
            {actionTaken && <p className="text-sm text-emerald-600">Notification simulation completed.</p>}
          </Card>
        </>
      )}
    </div>
  )
}
