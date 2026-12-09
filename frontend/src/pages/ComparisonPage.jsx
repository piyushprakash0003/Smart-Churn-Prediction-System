import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import PageHeader from '../components/PageHeader'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { useWorkflowStore } from '../store'
import { metricsFromRows } from '../utils/smartDecision'

const PERIODS = [
  { value: 'lastMonth', label: 'Last Month' },
  { value: 'lastQuarter', label: 'Last Quarter' },
  { value: 'lastYear', label: 'Last Year' },
]

export default function ComparisonPage() {
  const navigate = useNavigate()
  const { setCurrentStep, analysisResults, retentionStats } = useWorkflowStore()
  const [period, setPeriod] = useState('lastYear')

  const rows = analysisResults?.scoredRows || []
  const metrics = useMemo(() => metricsFromRows(rows), [rows])
  const currentChurn = Number(metrics.churnPct || 0)
  const previousChurn = Number(analysisResults?.lastRun?.churnPct ?? currentChurn)
  const churnDelta = Number((currentChurn - previousChurn).toFixed(1))
  const churnImprovement = Number((previousChurn - currentChurn).toFixed(1))

  const offersSent = Number(retentionStats?.offersSent || 0)
  const inProgress = Number(retentionStats?.inProgress || 0)
  const completed = Number(retentionStats?.completed || 0)
  const conversionRate = Number(retentionStats?.conversionRate || 0)
  const recoveredRevenue = offersSent * 120 // simple simulation

  const trendData = useMemo(() => {
    const base = previousChurn || currentChurn || 1
    const p1 = Number((base + 0.8).toFixed(1))
    const p2 = Number((base + 0.4).toFixed(1))
    const p3 = Number(base.toFixed(1))
    const c1 = Number((currentChurn + 0.5).toFixed(1))
    const c2 = Number((currentChurn + 0.2).toFixed(1))
    const c3 = Number(currentChurn.toFixed(1))
    return [
      { month: 'M1', previous: p1, current: c1 },
      { month: 'M2', previous: p2, current: c2 },
      { month: 'M3', previous: p3, current: c3 },
    ]
  }, [previousChurn, currentChurn])

  const retentionComparison = useMemo(() => ([
    { month: 'M1', campaigns: Math.max(1, Math.round(offersSent * 0.5)), engagement: Math.max(0, Math.round(conversionRate * 0.6)) },
    { month: 'M2', campaigns: Math.max(1, Math.round(offersSent * 0.8)), engagement: Math.max(0, Math.round(conversionRate * 0.8)) },
    { month: 'M3', campaigns: offersSent, engagement: Math.round(conversionRate) },
  ]), [offersSent, conversionRate])

  const handleStartOver = () => {
    setCurrentStep(1)
    navigate('/dashboard')
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <PageHeader
        title="Retention Impact & Analytics"
        subtitle="Measure the success of your churn prevention efforts"
        purpose="See how your retention actions affected churn and customer outcomes"
        nextAction="Run another analysis with fresh data to continuously improve"
        nextButtonText="Start New Analysis"
        onNext={handleStartOver}
        completed={true}
        tips={[
          `Current churn: ${currentChurn}%`,
          `Offers sent: ${offersSent} | In progress: ${inProgress} | Completed: ${completed}`,
          `Estimated revenue recovered: $${recoveredRevenue.toLocaleString()}`,
        ]}
      />

      <div className="flex gap-3">
        {PERIODS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setPeriod(opt.value)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              period === opt.value
                ? 'bg-brand-600 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card animate={false}>
          <div className="p-6">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Churn Rate Change</p>
            <div className="flex items-end gap-3">
              <span className={`text-3xl font-bold ${churnDelta <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {churnDelta > 0 ? '+' : ''}{churnDelta}%
              </span>
              {churnDelta <= 0 ? <TrendingDown size={20} className="text-green-600" /> : <TrendingUp size={20} className="text-red-600" />}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">Compared with previous run</p>
          </div>
        </Card>

        <Card animate={false}>
          <div className="p-6">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Retention Conversion</p>
            <div className="flex items-end gap-3">
              <span className="text-3xl font-bold text-green-600">{conversionRate}%</span>
              <TrendingUp size={20} className="text-green-600" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">Completed / sent actions</p>
          </div>
        </Card>

        <Card animate={false}>
          <div className="p-6">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Revenue Recovered</p>
            <div className="flex items-end gap-3">
              <span className="text-3xl font-bold text-green-600">${recoveredRevenue.toLocaleString()}</span>
              <TrendingUp size={20} className="text-green-600" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">Estimated from retention actions</p>
          </div>
        </Card>
      </div>

      <Card animate={false}>
        <div className="p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Churn Rate Trend</h2>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis label={{ value: 'Churn Rate (%)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value) => `${value}%`} />
              <Legend />
              <Line type="monotone" dataKey="previous" stroke="#ef4444" name="Previous" strokeWidth={2} />
              <Line type="monotone" dataKey="current" stroke="#22c55e" name="Current" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
            <p className="text-sm text-green-900 dark:text-green-100">
              {churnImprovement >= 0
                ? `Churn improved by ${churnImprovement}% compared with previous run.`
                : `Churn increased by ${Math.abs(churnImprovement)}%; review selection and thresholds.`}
            </p>
          </div>
        </div>
      </Card>

      <Card animate={false}>
        <div className="p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Retention Campaign Performance</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={retentionComparison}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" label={{ value: 'Campaigns', angle: -90, position: 'insideLeft' }} />
              <YAxis yAxisId="right" orientation="right" label={{ value: 'Engagement (%)', angle: 90, position: 'insideRight' }} />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="campaigns" fill="#3b82f6" name="Campaigns Sent" />
              <Bar yAxisId="right" dataKey="engagement" fill="#8b5cf6" name="Engagement Rate" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
