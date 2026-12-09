import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Badge } from '../ui'
import { fmt, contractLabel, internetLabel } from '../../utils/helpers'
import { Lightbulb, AlertTriangle, CheckCircle } from 'lucide-react'

export default function CustomerDetail({ customer: c }) {
  const shapData = (c.shapExplanation || []).map(s => ({
    name: s.label,
    value: Math.abs(s.shapValue),
    raw: s.shapValue,
    impact: s.impact,
  }))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{c.name}</h3>
          <p className="text-slate-500 text-sm">{c.customerId} · {c.email}</p>
        </div>
        <Badge variant={c.riskLevel}>{c.riskLevel} RISK</Badge>
      </div>

      {/* Churn Score */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Churn Probability</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white">{fmt.percent(c.churnProbability)}</span>
        </div>
        <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${c.churnProbability > 65 ? 'bg-red-500' : c.churnProbability > 35 ? 'bg-amber-500' : 'bg-emerald-500'}`}
            style={{ width: `${c.churnProbability}%` }}
          />
        </div>
        <p className="text-xs text-slate-500">{c.businessExplanation}</p>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { label: 'Tenure', value: `${c.tenure} months` },
          { label: 'Monthly Charges', value: fmt.currency(c.monthlyCharges) },
          { label: 'Total Charges', value: fmt.currency(c.totalCharges) },
          { label: 'Contract', value: contractLabel(c.contract) },
          { label: 'Internet', value: internetLabel(c.internetService) },
          { label: 'Confidence', value: fmt.percent(c.confidenceScore) },
        ].map(({ label, value }) => (
          <div key={label} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p className="font-semibold text-slate-900 dark:text-white text-sm mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      {/* SHAP Chart */}
      {shapData.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-500" /> Why This Customer May Churn
          </h4>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={shapData} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={110} />
              <Tooltip formatter={(v, n, p) => [p.payload.impact, p.payload.name]} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {shapData.map((d, i) => (
                  <Cell key={i} fill={d.raw > 0 ? '#ef4444' : '#22c55e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-slate-400 mt-1">Red = increases churn risk · Green = decreases churn risk</p>
        </div>
      )}

      {/* Recommendations */}
      {c.recommendations?.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <Lightbulb size={14} className="text-brand-500" /> AI Retention Recommendations
          </h4>
          <ul className="space-y-2">
            {c.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                <CheckCircle size={14} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
