import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { customerApi } from '../services/api'
import { Badge, Button, Spinner } from '../components/ui'
import { Card, StatCard } from '../components/ui/Card'
import { fmt } from '../utils/helpers'
import { AlertTriangle, ArrowLeft, Brain, CalendarDays, DollarSign, Flame, Shield, ShieldAlert, Users } from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, PolarAngleAxis, RadialBar, RadialBarChart,
  ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import toast from 'react-hot-toast'

const RISK_COLORS = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#22c55e' }

export default function CustomerDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    setLoading(true)
    customerApi.getOne(id)
      .then((response) => setCustomer(response.data))
      .catch(() => toast.error('Failed to load customer profile'))
      .finally(() => setLoading(false))
  }, [id])

  const shapData = useMemo(() => (customer?.shapExplanation || []).map((item) => ({
    name: item.label,
    value: Math.abs(item.shapValue),
    raw: item.shapValue,
  })), [customer])

  const historyData = useMemo(() => (customer?.predictionHistory || []).map((item) => ({
    date: fmt.date(item.timestamp),
    churnProbability: item.churnProbability,
  })), [customer])

  const markContacted = async () => {
    setUpdating(true)
    try {
      const { data } = await customerApi.updateStatus(id, { status: 'contacted' })
      setCustomer(data)
      toast.success('Customer marked as contacted')
    } catch {
      toast.error('Failed to update status')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>
  }

  if (!customer) {
    return <Card>Customer not found.</Card>
  }

  const recommendationIcon = customer.riskLevel === 'HIGH' ? Flame : customer.riskLevel === 'MEDIUM' ? AlertTriangle : Shield

  return (
    <div className="space-y-6">
      <Card animate={false} className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{customer.name}</h2>
            <Badge variant={customer.riskLevel}>{customer.riskLevel}</Badge>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {customer.customerId}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span>{customer.email || 'No email on file'}</span>
            <span className="flex items-center gap-1"><CalendarDays size={14} /> Created {fmt.date(customer.createdAt)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => navigate('/customers')}><ArrowLeft size={16} /> Back to Customers</Button>
          <Button variant="outline" onClick={() => navigate('/prediction', { state: { customer } })}><Brain size={16} /> Run New Prediction</Button>
          <Button onClick={markContacted} loading={updating} disabled={customer.status === 'CONTACTED'}>
            <ShieldAlert size={16} /> {customer.status === 'CONTACTED' ? 'Contacted' : 'Mark as Contacted'}
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Tenure" value={`${customer.tenure} mo`} icon={Users} color="brand" />
        <StatCard title="Monthly Charges" value={fmt.currency(customer.monthlyCharges)} icon={DollarSign} color="amber" />
        <StatCard title="Total Charges" value={fmt.currency(customer.totalCharges)} icon={DollarSign} color="emerald" />
        <StatCard title="Churn Probability" value={fmt.percent(customer.churnProbability)} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card animate={false}>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Churn Risk Gauge</h3>
          <ResponsiveContainer width="100%" height={260}>
            <RadialBarChart innerRadius="55%" outerRadius="100%" barSize={20} data={[{ value: customer.churnProbability, fill: RISK_COLORS[customer.riskLevel] }]} startAngle={180} endAngle={0}>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar background clockWise dataKey="value" cornerRadius={12} />
              <text x="50%" y="58%" textAnchor="middle" className="fill-slate-900 dark:fill-white text-3xl font-bold">{fmt.percent(customer.churnProbability)}</text>
            </RadialBarChart>
          </ResponsiveContainer>
        </Card>

        <Card animate={false}>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Business Explanation</h3>
          <blockquote className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
            “{customer.businessExplanation || 'No business explanation available yet.'}”
          </blockquote>
        </Card>
      </div>

      <Card animate={false}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">SHAP Feature Importance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={shapData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={130} />
            <Tooltip />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {shapData.map((item, index) => <Cell key={index} fill={item.raw > 0 ? '#ef4444' : '#22c55e'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card animate={false}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">AI Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(customer.recommendations || []).map((recommendation, index) => {
            const Icon = recommendationIcon
            return (
              <div key={index} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 flex gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white dark:bg-slate-900">
                  <Icon size={18} className="text-brand-600 dark:text-brand-400" />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{recommendation}</p>
              </div>
            )
          })}
        </div>
      </Card>

      <Card animate={false}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Prediction History Timeline</h3>
        {historyData.length < 2 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Not enough data yet — run more predictions to see the trend.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={historyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value) => fmt.percent(value)} />
              <ReferenceLine y={30} stroke="#f59e0b" strokeDasharray="4 4" label="30%" />
              <ReferenceLine y={60} stroke="#ef4444" strokeDasharray="4 4" label="60%" />
              <Line type="monotone" dataKey="churnProbability" stroke="#534AB7" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  )
}
