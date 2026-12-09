import { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, Eye, RefreshCw, Users } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { customerApi } from '../services/api'
import { Button, Badge, Spinner, Modal, Input, Select } from '../components/ui'
import { Card } from '../components/ui/Card'
import { fmt, contractLabel, internetLabel, riskColor } from '../utils/helpers'
import toast from 'react-hot-toast'
import CustomerForm from '../components/customers/CustomerForm'
import CustomerDetail from '../components/customers/CustomerDetail'
import { useNavigate } from 'react-router-dom'

export default function CustomersPage() {
  const navigate = useNavigate()
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('ALL')
  const [showForm, setShowForm] = useState(false)
  const [editCustomer, setEditCustomer] = useState(null)
  const [viewCustomer, setViewCustomer] = useState(null)

  const load = () => {
    setLoading(true)
    customerApi.getAll()
      .then(r => setCustomers(r.data))
      .catch(() => toast.error('Failed to load customers'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return
    await customerApi.remove(id)
    toast.success('Customer deleted')
    load()
  }

  const filtered = customers.filter(c => {
    const matchSearch = c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.customerId?.toLowerCase().includes(search.toLowerCase())
    const matchRisk = riskFilter === 'ALL' || c.riskLevel === riskFilter
    return matchSearch && matchRisk
  })

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-3 flex-1 w-full sm:w-auto">
          <div className="relative flex-1 max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="Search customers..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input w-36"
            value={riskFilter}
            onChange={e => setRiskFilter(e.target.value)}
          >
            <option value="ALL">All Risk</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={load}><RefreshCw size={14} /></Button>
          <Button size="sm" onClick={() => { setEditCustomer(null); setShowForm(true) }}>
            <Plus size={14} /> Add Customer
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card animate={false} className="overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center h-48"><Spinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Users size={40} className="mx-auto mb-3 text-slate-300" />
            <p className="text-lg font-medium">No customers yet</p>
            <p className="text-sm mt-1 mb-4">Add your first customer to get started</p>
            <Button size="sm" onClick={() => { setEditCustomer(null); setShowForm(true) }}>
              <Plus size={14} /> Add Customer
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                  {['Customer', 'Tenure', 'Monthly', 'Contract', 'Internet', 'Churn %', 'Risk', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filtered.map((c, i) => (
                    <motion.tr
                      key={c.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer"
                      onClick={() => navigate(`/customers/${c.id}`)}
                    >
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{c.name}</p>
                          <p className="text-xs text-slate-400">{c.customerId}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{c.tenure}mo</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{fmt.currency(c.monthlyCharges)}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{contractLabel(c.contract)}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{internetLabel(c.internetService)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${c.churnProbability > 65 ? 'bg-red-500' : c.churnProbability > 35 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                              style={{ width: `${c.churnProbability}%` }}
                            />
                          </div>
                          <span className="font-semibold text-slate-900 dark:text-white">{fmt.percent(c.churnProbability)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={c.riskLevel}>{c.riskLevel}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={(e) => { e.stopPropagation(); setViewCustomer(c) }}
                            className="p-1.5 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-900/20 text-slate-400 hover:text-brand-600 transition-colors">
                            <Eye size={14} />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setEditCustomer(c); setShowForm(true) }}
                            className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 text-slate-400 hover:text-amber-600 transition-colors">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); handleDelete(c.id) }}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modals */}
      <Modal
        open={showForm}
        onClose={() => { setShowForm(false); setEditCustomer(null) }}
        title={editCustomer ? 'Edit Customer' : 'Add New Customer'}
        size="lg"
      >
        <CustomerForm
          initial={editCustomer}
          onSuccess={() => { setShowForm(false); setEditCustomer(null); load() }}
        />
      </Modal>

      <Modal
        open={!!viewCustomer}
        onClose={() => setViewCustomer(null)}
        title="Customer Profile"
        size="xl"
      >
        {viewCustomer && <CustomerDetail customer={viewCustomer} />}
      </Modal>
    </div>
  )
}
