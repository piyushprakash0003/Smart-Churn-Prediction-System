import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Upload, AlertTriangle, CheckCircle, Lightbulb, BarChart2, Users, TrendingDown, ShieldAlert } from 'lucide-react'
import { mlApi } from '../services/api'
import { Button, Input, Select, Badge, Spinner } from '../components/ui'
import { Card, StatCard } from '../components/ui/Card'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { fmt, contractLabel, internetLabel } from '../utils/helpers'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { mlUploadApi } from '../services/api'

const DEFAULTS = { tenure: '', monthlyCharges: '', totalCharges: '', contract: '0', internetService: '0' }

export default function PredictionPage() {
  const [form, setForm] = useState(DEFAULTS)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [csvResults, setCsvResults] = useState([])
  const [csvInsights, setCsvInsights] = useState(null)
  const [csvWarnings, setCsvWarnings] = useState([])
  const [csvLoading, setCsvLoading] = useState(false)
  const [tab, setTab] = useState('manual')

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handlePredict = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await mlApi.predict({
        tenure: Number(form.tenure),
        MonthlyCharges: Number(form.monthlyCharges),
        TotalCharges: Number(form.totalCharges),
        Contract: Number(form.contract),
        InternetService: Number(form.internetService),
      })
      setResult(data)
    } catch {
      toast.error('Prediction failed — is the ML service running?')
    } finally {
      setLoading(false)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'text/csv': ['.csv'] },
    onDrop: async ([file]) => {
      setCsvLoading(true)
      const fd = new FormData()
      fd.append('file', file)
      try {
        const { data } = await mlUploadApi.post('/upload/csv', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        setCsvResults(data.results || [])
        setCsvInsights(data.insights || null)
        setCsvWarnings(data.warnings || [])
        toast.success(`Processed ${data.processed} customers`)
      } catch (err) {
        toast.error(err.response?.data?.detail || 'CSV upload failed')
        setCsvResults([])
        setCsvInsights(null)
        setCsvWarnings([])
      } finally {
        setCsvLoading(false)
      }
    }
  })

  const shapData = (result?.shapExplanation || []).map(s => ({
    name: s.label, value: Math.abs(s.shapValue), raw: s.shapValue,
  }))

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        {[['manual', 'Manual Input'], ['csv', 'CSV Upload']].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === key ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Input Panel */}
        <Card animate={false}>
          {tab === 'manual' ? (
            <>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Brain size={18} className="text-brand-500" /> Customer Data Input
              </h3>
              <form onSubmit={handlePredict} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Tenure (months)" type="number" min="0" value={form.tenure} onChange={set('tenure')} required />
                  <Input label="Monthly Charges ($)" type="number" min="0" step="0.01" value={form.monthlyCharges} onChange={set('monthlyCharges')} required />
                  <Input label="Total Charges ($)" type="number" min="0" step="0.01" value={form.totalCharges} onChange={set('totalCharges')} required />
                </div>
                <Select label="Contract Type" value={form.contract} onChange={set('contract')}>
                  <option value="0">Month-to-month</option>
                  <option value="1">One year</option>
                  <option value="2">Two year</option>
                </Select>
                <Select label="Internet Service" value={form.internetService} onChange={set('internetService')}>
                  <option value="0">DSL</option>
                  <option value="1">Fiber optic</option>
                  <option value="2">No Internet</option>
                </Select>
                <Button type="submit" className="w-full" size="lg" loading={loading}>
                  <Brain size={16} /> Predict Churn
                </Button>
              </form>
            </>
          ) : (
            <>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Upload size={18} className="text-brand-500" /> Batch CSV Upload
              </h3>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                  isDragActive ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10' : 'border-slate-200 dark:border-slate-700 hover:border-brand-400'
                }`}
              >
                <input {...getInputProps()} />
                <Upload size={32} className="mx-auto text-slate-400 mb-3" />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {isDragActive ? 'Drop CSV here...' : 'Drag & drop a CSV file, or click to browse'}
                </p>
                <p className="text-xs text-slate-400 mt-1">Columns: customerID, tenure, MonthlyCharges, TotalCharges, Contract, InternetService</p>
              </div>
              {csvLoading && <div className="flex justify-center mt-4"><Spinner /></div>}
              {csvInsights && (
                <div className="mt-5 space-y-4">
                  {csvWarnings.length > 0 && (
                    <Card animate={false} className="p-4 border-amber-200 bg-amber-50 dark:bg-amber-900/10 dark:border-amber-800">
                      <h4 className="text-sm font-bold text-amber-800 dark:text-amber-300 mb-2">Upload Notes</h4>
                      <div className="space-y-1">
                        {csvWarnings.map((warning, index) => (
                          <p key={index} className="text-sm text-amber-700 dark:text-amber-200">{warning}</p>
                        ))}
                      </div>
                    </Card>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <StatCard title="Customers" value={csvInsights.totalCustomers ?? 0} icon={Users} color="brand" />
                    <StatCard title="Avg Churn" value={fmt.percent(csvInsights.avgChurnProbability ?? 0)} icon={TrendingDown} color="amber" />
                    <StatCard title="High Risk" value={csvInsights.highRiskCount ?? 0} icon={ShieldAlert} color="red" />
                    <StatCard title="Safer Customers" value={csvInsights.lowRiskCount ?? 0} icon={CheckCircle} color="emerald" />
                  </div>

                  <Card animate={false} className="p-4">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Top Customers To Follow Up</h4>
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {(csvInsights.topCustomers || csvResults).slice(0, 10).map((r, i) => (
                        <div key={`${r.customerId}-${i}`} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm">
                          <div>
                            <p className="font-medium text-slate-700 dark:text-slate-300">{r.customerId}</p>
                            <p className="text-xs text-slate-400">Confidence: {fmt.percent(r.confidenceScore)}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-slate-500">{fmt.percent(r.churnProbability)}</span>
                            <Badge variant={r.riskLevel}>{r.riskLevel}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              )}
            </>
          )}
        </Card>

        {/* Result Panel */}
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div key="result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              {/* Risk Banner */}
              <div className={`p-5 rounded-2xl border-2 ${
                result.riskLevel === 'HIGH' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' :
                result.riskLevel === 'MEDIUM' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' :
                'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {result.riskLevel === 'HIGH' ? <AlertTriangle className="text-red-500" size={20} /> : <CheckCircle className="text-emerald-500" size={20} />}
                    <span className="font-bold text-slate-900 dark:text-white text-lg">
                      {result.riskLevel === 'HIGH' ? 'High Churn Risk' : result.riskLevel === 'MEDIUM' ? 'Medium Risk' : 'Low Risk'}
                    </span>
                  </div>
                  <Badge variant={result.riskLevel}>{result.riskLevel}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Churn Probability</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{fmt.percent(result.churnProbability)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Confidence Score</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{fmt.percent(result.confidenceScore)}</p>
                  </div>
                </div>
                <div className="mt-3 w-full h-2 bg-white/50 dark:bg-black/20 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${result.churnProbability}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${result.riskLevel === 'HIGH' ? 'bg-red-500' : result.riskLevel === 'MEDIUM' ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  />
                </div>
              </div>

              {/* SHAP Explanation */}
              {shapData.length > 0 && (
                <Card animate={false}>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                    <BarChart2 size={14} className="text-brand-500" /> Explainable AI — Churn Drivers
                  </h4>
                  <p className="text-xs text-slate-500 mb-3">{result.businessExplanation}</p>
                  <ResponsiveContainer width="100%" height={150}>
                    <BarChart data={shapData} layout="vertical">
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={110} />
                      <Tooltip />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {shapData.map((d, i) => <Cell key={i} fill={d.raw > 0 ? '#ef4444' : '#22c55e'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              )}

              {/* Recommendations */}
              {result.recommendations?.length > 0 && (
                <Card animate={false}>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                    <Lightbulb size={14} className="text-amber-500" /> AI Retention Strategy
                  </h4>
                  <ul className="space-y-2">
                    {result.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300 p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                        <CheckCircle size={14} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </motion.div>
          ) : (
            <motion.div key="empty" className="flex flex-col items-center justify-center h-full min-h-64 text-slate-400">
              <Brain size={48} className="mb-3 opacity-30" />
              <p className="text-sm">Enter customer data and click Predict</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
