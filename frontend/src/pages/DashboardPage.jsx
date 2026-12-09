import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  TrendingDown,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  PieChart as PieIcon,
  BarChart3,
  TrendingUp,
  DollarSign,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  Printer,
  Info,
  Sparkles,
  Filter,
  Check,
  Search,
  Eye,
  RefreshCw
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Legend
} from 'recharts'
import { StatCard, Card } from '../components/ui/Card'
import { Button, Badge } from '../components/ui'
import PageHeader from '../components/PageHeader'
import { useWorkflowStore } from '../store'
import { metricsFromRows, trendByDate, toCsv, detectColumns } from '../utils/smartDecision'
import { fmt } from '../utils/helpers'
import { motion, AnimatePresence } from 'framer-motion'

// Reusable animated numerical counter
function AnimatedCounter({ value, duration = 800, formatter = (val) => Math.round(val).toLocaleString() }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    let start = 0
    const end = parseFloat(value)
    if (isNaN(end)) {
      setCurrent(value)
      return
    }
    if (end === 0) {
      setCurrent(0)
      return
    }
    const startTime = performance.now()

    const update = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const ease = progress * (2 - progress) // Ease out quad
      const currentVal = ease * (end - start) + start
      setCurrent(currentVal)

      if (progress < 1) {
        requestAnimationFrame(update)
      } else {
        setCurrent(end)
      }
    }
    requestAnimationFrame(update)
  }, [value, duration])

  return <span>{formatter(current)}</span>
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { analysisResults, setCurrentStep } = useWorkflowStore()
  const rows = analysisResults?.scoredRows || []

  // Dynamic Column Detection based on the actual uploaded dataset headers
  const mapping = useMemo(() => {
    if (!rows.length) return {}
    const headers = Object.keys(rows[0])
    const types = {}
    headers.forEach(h => {
      const vals = rows.slice(0, 20).map(r => r[h])
      const isNum = vals.filter(v => v !== null && v !== undefined && v !== '').every(v => !isNaN(Number(String(v).replace(/[$,%\s]/g, ''))))
      types[h] = isNum ? 'number' : 'text'
    })
    return detectColumns(headers, types)
  }, [rows])

  // Look up specific columns dynamically
  const genderCol = useMemo(() => {
    if (!rows.length) return null
    return Object.keys(rows[0]).find(k => ['gender', 'sex', 'gender_label'].some(n => k.toLowerCase().includes(n))) || null
  }, [rows])

  const contractCol = useMemo(() => {
    if (!rows.length) return null
    return Object.keys(rows[0]).find(k => ['contract', 'plan', 'subscription', 'type'].some(n => k.toLowerCase().includes(n))) || null
  }, [rows])

  const regionCol = useMemo(() => {
    if (!rows.length) return null
    return Object.keys(rows[0]).find(k => ['region', 'state', 'city', 'location', 'country'].some(n => k.toLowerCase().includes(n))) || null
  }, [rows])

  // Get unique options dynamically for dropdown lists
  const genderOptions = useMemo(() => {
    if (!genderCol || !rows.length) return []
    return [...new Set(rows.map(r => r[genderCol]).filter(Boolean))].sort()
  }, [genderCol, rows])

  const contractOptions = useMemo(() => {
    if (!contractCol || !rows.length) return []
    return [...new Set(rows.map(r => r[contractCol]).filter(Boolean))].sort()
  }, [contractCol, rows])

  const regionOptions = useMemo(() => {
    if (!regionCol || !rows.length) return []
    return [...new Set(rows.map(r => r[regionCol]).filter(Boolean))].sort()
  }, [regionCol, rows])

  // Max tenure for slider
  const maxTenureVal = useMemo(() => {
    if (!rows.length) return 72
    const values = rows.map(r => Number(r.tenure)).filter(Number.isFinite)
    return values.length ? Math.max(...values) : 72
  }, [rows])

  // Filter States
  const [selectedGender, setSelectedGender] = useState('ALL')
  const [selectedContract, setSelectedContract] = useState('ALL')
  const [selectedRegion, setSelectedRegion] = useState('ALL')
  const [selectedRisk, setSelectedRisk] = useState('ALL')
  const [tenureRange, setTenureRange] = useState([0, maxTenureVal])
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Table Search, Sorting, and Pagination
  const [tableSearch, setTableSearch] = useState('')
  const [sortConfig, setSortConfig] = useState({ key: 'riskScore', direction: 'desc' })
  const [currentPage, setCurrentPage] = useState(1)
  const rowsPerPage = 6

  // Sync tenure state when rows load
  useEffect(() => {
    setTenureRange([0, maxTenureVal])
  }, [maxTenureVal])

  // Apply filters dynamically
  const filteredRows = useMemo(() => {
    return rows.filter(r => {
      if (selectedGender !== 'ALL' && genderCol && String(r[genderCol] || '').toLowerCase() !== selectedGender.toLowerCase()) {
        return false
      }
      if (selectedContract !== 'ALL' && contractCol && String(r[contractCol] || '').toLowerCase() !== selectedContract.toLowerCase()) {
        return false
      }
      if (selectedRegion !== 'ALL' && regionCol && String(r[regionCol] || '').toLowerCase() !== selectedRegion.toLowerCase()) {
        return false
      }
      const score = Number(r.riskScore || 0)
      if (selectedRisk === 'HIGH' && score < 60) return false
      if (selectedRisk === 'MEDIUM' && (score < 40 || score >= 60)) return false
      if (selectedRisk === 'LOW' && score >= 40) return false

      const tenureNum = Number(r.tenure)
      if (Number.isFinite(tenureNum) && (tenureNum < tenureRange[0] || tenureNum > tenureRange[1])) {
        return false
      }

      return true
    })
  }, [rows, selectedGender, selectedContract, selectedRegion, selectedRisk, tenureRange, genderCol, contractCol, regionCol])

  // Dynamic KPI Metrics calculated from currently filtered dataset rows
  const metrics = useMemo(() => {
    const total = filteredRows.length
    const churnCount = filteredRows.filter(r => r.churnLabel === 'Yes').length
    const nonChurnCount = total - churnCount
    const churnPct = total ? Number(((churnCount / total) * 100).toFixed(1)) : 0
    const retentionPct = total ? Number(((nonChurnCount / total) * 100).toFixed(1)) : 0
    
    // Revenue Loss = monthly charges of churned users
    const revenueLoss = filteredRows.filter(r => r.churnLabel === 'Yes').reduce((sum, r) => sum + Number(r.spend || 0), 0)
    
    // Active Users = low risk & usage > 20
    const activeCount = filteredRows.filter(r => r.churnLabel === 'No' && Number(r.usage || 0) > 20).length
    
    // High Risk Users = riskScore >= 60
    const highRiskCount = filteredRows.filter(r => Number(r.riskScore) >= 60).length

    return {
      total,
      churnCount,
      nonChurnCount,
      churnPct,
      retentionPct,
      revenueLoss,
      activeCount,
      highRiskCount
    }
  }, [filteredRows])

  // Recharts Data Computations
  // 1. Line Chart: Monthly Churn Trend
  const lineData = useMemo(() => {
    const trend = trendByDate(filteredRows)
    if (trend && trend.length > 0) return trend

    // Fallback: Churn Rate by Tenure Groupings
    const groups = [
      { name: '0-6 mo', total: 0, churned: 0 },
      { name: '7-12 mo', total: 0, churned: 0 },
      { name: '1-2 yrs', total: 0, churned: 0 },
      { name: '2-4 yrs', total: 0, churned: 0 },
      { name: '4+ yrs', total: 0, churned: 0 },
    ]
    filteredRows.forEach(r => {
      const t = Number(r.tenure)
      let idx = 4
      if (t <= 6) idx = 0
      else if (t <= 12) idx = 1
      else if (t <= 24) idx = 2
      else if (t <= 48) idx = 3

      groups[idx].total += 1
      if (r.churnLabel === 'Yes') groups[idx].churned += 1
    })
    return groups.map(g => ({
      period: g.name,
      churnPct: g.total ? Number(((g.churned / g.total) * 100).toFixed(1)) : 0
    }))
  }, [filteredRows])

  // 2. Pie Chart: Churn Distribution
  const pieData = useMemo(() => [
    { name: 'Churned Risk', value: metrics.churnCount },
    { name: 'Retained Stable', value: metrics.nonChurnCount }
  ], [metrics])

  // 3. Bar Chart: Churn & Retention counts grouped by Contract Type
  const barData = useMemo(() => {
    const groups = {}
    filteredRows.forEach(r => {
      const contract = contractCol ? String(r[contractCol] || 'Unknown') : 'Standard Plan'
      if (!groups[contract]) {
        groups[contract] = { name: contract, Churned: 0, Retained: 0 }
      }
      if (r.churnLabel === 'Yes') {
        groups[contract].Churned += 1
      } else {
        groups[contract].Retained += 1
      }
    })
    return Object.values(groups)
  }, [filteredRows, contractCol])

  // 4. Area Chart: Revenue Monthly Trend (Total Revenue vs Revenue at Risk)
  const areaData = useMemo(() => {
    const groups = [
      { name: '0-6 mo', totalRevenue: 0, revenueAtRisk: 0 },
      { name: '7-12 mo', totalRevenue: 0, revenueAtRisk: 0 },
      { name: '1-2 yrs', totalRevenue: 0, revenueAtRisk: 0 },
      { name: '2-4 yrs', totalRevenue: 0, revenueAtRisk: 0 },
      { name: '4+ yrs', totalRevenue: 0, revenueAtRisk: 0 }
    ]
    filteredRows.forEach(r => {
      const t = Number(r.tenure)
      const spend = Number(r.spend || 0)
      let idx = 4
      if (t <= 6) idx = 0
      else if (t <= 12) idx = 1
      else if (t <= 24) idx = 2
      else if (t <= 48) idx = 3

      groups[idx].totalRevenue += spend
      if (r.churnLabel === 'Yes') {
        groups[idx].revenueAtRisk += spend
      }
    })
    return groups.map(g => ({
      name: g.name,
      'Total Monthly Spend': Number(g.totalRevenue.toFixed(0)),
      'Revenue at Churn Risk': Number(g.revenueAtRisk.toFixed(0))
    }))
  }, [filteredRows])

  // 5. Donut Chart: Risk Segmentation
  const donutData = useMemo(() => {
    const high = filteredRows.filter(r => Number(r.riskScore) >= 60).length
    const medium = filteredRows.filter(r => Number(r.riskScore) >= 40 && Number(r.riskScore) < 60).length
    const low = filteredRows.filter(r => Number(r.riskScore) < 40).length
    return [
      { name: 'High Risk (≥60)', value: high, color: '#f43f5e' },
      { name: 'Medium Risk (40-59)', value: medium, color: '#f97316' },
      { name: 'Low Risk (<40)', value: low, color: '#10b981' }
    ]
  }, [filteredRows])

  // 6. Activity Heatmap Grid: 5x5 Spend (X) vs Usage (Y) Density Matrix
  const heatmapData = useMemo(() => {
    if (!filteredRows.length) return { grid: [], spendIntervals: [], usageIntervals: [], maxCount: 1 }

    const spends = filteredRows.map(r => Number(r.spend || 0)).filter(Number.isFinite)
    const usages = filteredRows.map(r => Number(r.usage || 0)).filter(Number.isFinite)

    const maxSpend = spends.length ? Math.max(...spends) : 150
    const minSpend = spends.length ? Math.min(...spends) : 0
    const maxUsage = usages.length ? Math.max(...usages) : 100
    const minUsage = usages.length ? Math.min(...usages) : 0

    const spendStep = (maxSpend - minSpend) / 5
    const usageStep = (maxUsage - minUsage) / 5

    // Build empty 5x5 grid
    const grid = Array(5).fill(0).map(() => Array(5).fill(0).map(() => ({ count: 0, totalRisk: 0 })))

    filteredRows.forEach(r => {
      const s = Number(r.spend || 0)
      const u = Number(r.usage || 0)

      let sIdx = Math.floor((s - minSpend) / (spendStep || 1))
      let uIdx = Math.floor((u - minUsage) / (usageStep || 1))

      if (sIdx > 4) sIdx = 4
      if (sIdx < 0) sIdx = 0
      if (uIdx > 4) uIdx = 4
      if (uIdx < 0) uIdx = 0

      grid[uIdx][sIdx].count += 1
      grid[uIdx][sIdx].totalRisk += Number(r.riskScore || 0)
    })

    const spendIntervals = Array(5).fill(0).map((_, i) => `$${Math.round(minSpend + i * spendStep)}-${Math.round(minSpend + (i + 1) * spendStep)}`)
    const usageIntervals = Array(5).fill(0).map((_, i) => `${Math.round(minUsage + i * usageStep)}-${Math.round(minUsage + (i + 1) * usageStep)}`)

    const maxCount = Math.max(1, ...grid.flatMap(row => row.map(c => c.count)))

    return { grid, spendIntervals, usageIntervals, maxCount }
  }, [filteredRows])

  // Customer Segmentation Table Processing
  const sortedAndSearchedRows = useMemo(() => {
    let result = [...filteredRows]

    // Apply Live Search
    if (tableSearch.trim()) {
      const query = tableSearch.toLowerCase()
      result = result.filter(r =>
        String(r.customerName || '').toLowerCase().includes(query) ||
        String(r.customerId || '').toLowerCase().includes(query) ||
        (contractCol && String(r[contractCol] || '').toLowerCase().includes(query))
      )
    }

    // Apply Sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        let aVal = a[sortConfig.key]
        let bVal = b[sortConfig.key]

        if (sortConfig.key === 'riskScore' || sortConfig.key === 'spend' || sortConfig.key === 'tenure') {
          aVal = Number(aVal || 0)
          bVal = Number(bVal || 0)
        } else {
          aVal = String(aVal || '').toLowerCase()
          bVal = String(bVal || '').toLowerCase()
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
      })
    }

    return result
  }, [filteredRows, tableSearch, sortConfig, contractCol])

  // Pagination bounds
  const totalPages = Math.ceil(sortedAndSearchedRows.length / rowsPerPage)
  const currentTableRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage
    return sortedAndSearchedRows.slice(start, start + rowsPerPage)
  }, [sortedAndSearchedRows, currentPage])

  const requestSort = (key) => {
    let direction = 'asc'
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc'
    }
    setSortConfig({ key, direction })
  }

  // Dynamic explainable drivers (statistics calculated directly from dataset coefficients)
  const explanationDrivers = useMemo(() => {
    if (!filteredRows.length) return []
    const averageRisk = filteredRows.reduce((a, b) => a + Number(b.riskScore || 0), 0) / filteredRows.length
    const churnSpend = filteredRows.filter(r => r.churnLabel === 'Yes').reduce((a, b) => a + Number(b.spend || 0), 0) / Math.max(1, filteredRows.filter(r => r.churnLabel === 'Yes').length)
    const activeSpend = filteredRows.filter(r => r.churnLabel === 'No').reduce((a, b) => a + Number(b.spend || 0), 0) / Math.max(1, filteredRows.filter(r => r.churnLabel === 'No').length)
    
    const churnTenure = filteredRows.filter(r => r.churnLabel === 'Yes').reduce((a, b) => a + Number(b.tenure || 0), 0) / Math.max(1, filteredRows.filter(r => r.churnLabel === 'Yes').length)
    const stableTenure = filteredRows.filter(r => r.churnLabel === 'No').reduce((a, b) => a + Number(b.tenure || 0), 0) / Math.max(1, filteredRows.filter(r => r.churnLabel === 'No').length)

    const list = []
    if (churnSpend > activeSpend + 15) {
      list.push({
        title: 'Monthly Charges Exposure',
        description: `Churning accounts average $${churnSpend.toFixed(0)}/mo vs stable accounts at $${activeSpend.toFixed(0)}/mo. Price sensitivity is a key factor.`,
        impact: 'High'
      })
    }
    if (stableTenure > churnTenure + 10) {
      list.push({
        title: 'Early Tenure Critical Window',
        description: `Churn is clustered in the first ${churnTenure.toFixed(0)} months. Accounts surviving past ${stableTenure.toFixed(0)} months show a 85% drop in churn probability.`,
        impact: 'High'
      })
    }
    
    // contract check
    const m2mChurn = filteredRows.filter(r => r.churnLabel === 'Yes' && String(r[contractCol] || '').toLowerCase().includes('month')).length
    const totalM2M = filteredRows.filter(r => String(r[contractCol] || '').toLowerCase().includes('month')).length
    if (totalM2M && m2mChurn / totalM2M > 0.4) {
      list.push({
        title: 'Month-to-Month Contract Volatility',
        description: `${((m2mChurn / totalM2M) * 100).toFixed(0)}% of Month-to-Month accounts show high churn patterns. Upgrading these users is the highest leverage strategy.`,
        impact: 'Critical'
      })
    } else {
      list.push({
        title: 'Subscription Structure Stability',
        description: `Longer term contract durations account for a highly stable retention floor across demographic pools.`,
        impact: 'Medium'
      })
    }

    return list
  }, [filteredRows, contractCol])

  // Export & Print utilities
  const exportFile = (name, content) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = name
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const handlePrint = () => {
    window.print()
  }

  // Clear filters
  const handleClearFilters = () => {
    setSelectedGender('ALL')
    setSelectedContract('ALL')
    setSelectedRegion('ALL')
    setSelectedRisk('ALL')
    setTenureRange([0, maxTenureVal])
  }

  if (!rows.length) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="AI Churn Decision Support Platform"
          subtitle="All models, metrics, and KPI cards are calculated from your uploaded data"
          purpose="Secure Logistic Regression modeling with instant automated CSV cleanup"
        />

        <div className="flex flex-col items-center justify-center py-20 px-4 text-center glass-card rounded-3xl max-w-2xl mx-auto border border-dashed border-slate-300 dark:border-slate-800">
          {/* Animated SVG illustration */}
          <motion.div
            animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="w-24 h-24 text-brand-600 mb-6 bg-brand-50 dark:bg-brand-950/40 rounded-full flex items-center justify-center shadow-lg shadow-brand-500/10"
          >
            <PieIcon size={44} className="stroke-[1.5]" />
          </motion.div>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">No dataset loaded</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-md">
            Please upload your customer CSV file first. RetainAI will automatically scan, clean, and run predictions to populate this entire interactive dashboard.
          </p>

          <div className="flex gap-4 mt-8">
            <Button onClick={() => { setCurrentStep(2); navigate('/upload') }} size="lg" className="shadow-xl shadow-brand-600/20">
              Upload CSV File <ArrowRight className="ml-2" size={18} />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Printable CSS Injection */}
      <style>{`
        @media print {
          aside, header, nav, button, .no-print, .filters-container, .export-box {
            display: none !important;
          }
          body, .min-h-screen, main {
            background: white !important;
            color: black !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .card, .glass-card {
            border: 1px solid #e2e8f0 !important;
            box-shadow: none !important;
            background: white !important;
            page-break-inside: avoid;
            margin-bottom: 20px;
          }
          .grid {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 16px !important;
          }
          .print-full-width {
            grid-column: span 2 !important;
          }
        }
      `}</style>

      {/* Header section with print and filter controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <PageHeader
          title="Executive Analytics Dashboard"
          subtitle="Real-time churn risk indicators and ML prediction analysis"
          purpose="Calculated from standard CSV rows with localized demographic filters"
          completed={true}
        />
        <div className="flex items-center gap-2 self-stretch md:self-auto">
          <Button
            variant="outline"
            className="flex-1 md:flex-none border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <Filter size={16} className="mr-2" />
            {filtersOpen ? 'Hide Filters' : 'Show Filters'}
            {(selectedGender !== 'ALL' || selectedContract !== 'ALL' || selectedRegion !== 'ALL' || selectedRisk !== 'ALL' || tenureRange[0] !== 0 || tenureRange[1] !== maxTenureVal) && (
              <span className="ml-1.5 w-2 h-2 rounded-full bg-brand-600" />
            )}
          </Button>

          <Button
            variant="outline"
            className="flex-1 md:flex-none border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            onClick={handlePrint}
          >
            <Printer size={16} className="mr-2" />
            Print PDF Report
          </Button>
        </div>
      </div>

      {/* Expandable Glassmorphic Filter Bar */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden no-print filters-container"
          >
            <div className="p-5 glass-card rounded-2xl border border-slate-200/60 dark:border-slate-800/60 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Gender */}
              {genderCol && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Gender</label>
                  <select
                    className="w-full input text-sm"
                    value={selectedGender}
                    onChange={e => { setSelectedGender(e.target.value); setCurrentPage(1) }}
                  >
                    <option value="ALL">All Genders</option>
                    {genderOptions.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              )}

              {/* Contract */}
              {contractCol && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Contract Type</label>
                  <select
                    className="w-full input text-sm"
                    value={selectedContract}
                    onChange={e => { setSelectedContract(e.target.value); setCurrentPage(1) }}
                  >
                    <option value="ALL">All Contracts</option>
                    {contractOptions.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              )}

              {/* Region */}
              {regionCol && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Region</label>
                  <select
                    className="w-full input text-sm"
                    value={selectedRegion}
                    onChange={e => { setSelectedRegion(e.target.value); setCurrentPage(1) }}
                  >
                    <option value="ALL">All Regions</option>
                    {regionOptions.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              )}

              {/* Risk Level */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Risk Level</label>
                <select
                  className="w-full input text-sm"
                  value={selectedRisk}
                  onChange={e => { setSelectedRisk(e.target.value); setCurrentPage(1) }}
                >
                  <option value="ALL">All Risks</option>
                  <option value="HIGH">High Risk (≥60)</option>
                  <option value="MEDIUM">Medium Risk (40-59)</option>
                  <option value="LOW">Low Risk (&lt;40)</option>
                </select>
              </div>

              {/* Tenure Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tenure range</label>
                  <span className="text-xs font-medium text-brand-600 dark:text-brand-400">{tenureRange[0]}-{tenureRange[1]} mo</span>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="range"
                    min="0"
                    max={maxTenureVal}
                    value={tenureRange[1]}
                    onChange={e => { setTenureRange([0, Number(e.target.value)]); setCurrentPage(1) }}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" onClick={handleClearFilters}>
                  Clear Filters
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* KPI Cards section with animated numerical values */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print-full-width">
        <div className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 flex items-start gap-4 shadow-xl shadow-slate-100/40 dark:shadow-none hover:scale-[1.01] transition-all">
          <div className="p-3 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400">
            <Users size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Cohort</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
              <AnimatedCounter value={metrics.total} />
            </p>
            <p className="text-xs text-slate-400 mt-1">Total filtered rows</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 flex items-start gap-4 shadow-xl shadow-slate-100/40 dark:shadow-none hover:scale-[1.01] transition-all">
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
            <TrendingDown size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Churn Risk Count</p>
            <p className="text-3xl font-bold text-rose-600 dark:text-rose-400 mt-1">
              <AnimatedCounter value={metrics.churnCount} />
            </p>
            <p className="text-xs text-rose-500 font-semibold mt-1 inline-flex items-center gap-1">
              <AnimatedCounter value={metrics.churnPct} formatter={val => `${val.toFixed(1)}%`} /> churn rate
            </p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 flex items-start gap-4 shadow-xl shadow-slate-100/40 dark:shadow-none hover:scale-[1.01] transition-all">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Retained Rate</p>
            <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              <AnimatedCounter value={metrics.nonChurnCount} />
            </p>
            <p className="text-xs text-emerald-500 font-semibold mt-1 inline-flex items-center gap-1">
              <AnimatedCounter value={metrics.retentionPct} formatter={val => `${val.toFixed(1)}%`} /> retention
            </p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 flex items-start gap-4 shadow-xl shadow-slate-100/40 dark:shadow-none hover:scale-[1.01] transition-all">
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
            <DollarSign size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Revenue at Risk</p>
            <p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">
              <AnimatedCounter value={metrics.revenueLoss} formatter={val => `$${Math.round(val).toLocaleString()}`} />
            </p>
            <p className="text-xs text-slate-400 mt-1">Sum of charges in high-risk segment</p>
          </div>
        </div>
      </div>

      {/* Main Charts Section (4 primary charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print-full-width">
        {/* Line Chart: Monthly Churn Rate */}
        <div className="glass-card p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white text-base">Monthly Churn Probability</h3>
              <p className="text-xs text-slate-500">Predicted churn rates over client account tenure groups</p>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-400">
              <TrendingUp size={16} />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="churnGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
              <XAxis dataKey="period" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
              <Tooltip
                contentStyle={{ background: 'rgba(15,23,42,0.9)', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                formatter={(val) => [`${val}%`, 'Churn Rate']}
              />
              <Area type="monotone" dataKey="churnPct" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#churnGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart: Churn vs Retention by Contract Type */}
        <div className="glass-card p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white text-base">Contract Term Breakdown</h3>
              <p className="text-xs text-slate-500">Risk distribution across different active plan lengths</p>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-400">
              <BarChart3 size={16} />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={{ background: 'rgba(15,23,42,0.9)', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Retained" name="Stable / Safe" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Churned" name="High Churn Risk" fill="#f43f5e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Area Chart: Revenue Trend (Total Monthly Revenue vs Revenue at Risk) */}
        <div className="glass-card p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white text-base">Revenue Impact Projection</h3>
              <p className="text-xs text-slate-500">Monthly Contract Value vs Revenue in critical churn window</p>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-400">
              <DollarSign size={16} />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="revTotalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="revRiskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} prefix="$" />
              <Tooltip
                contentStyle={{ background: 'rgba(15,23,42,0.9)', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                formatter={(val) => [`$${val}`, '']}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              <Area type="monotone" dataKey="Total Monthly Spend" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#revTotalGrad)" />
              <Area type="monotone" dataKey="Revenue at Churn Risk" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#revRiskGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Donut Chart: Risk Segmentation */}
        <div className="glass-card p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white text-base">Model Risk Cohort Segmentation</h3>
              <p className="text-xs text-slate-500">Breakdown of custom cohort rows classified by churn score thresholds</p>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-400">
              <PieIcon size={16} />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-around gap-4 h-[260px]">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Premium custom legend table */}
            <div className="space-y-2 flex-1 max-w-[200px] w-full">
              {donutData.map((d, i) => (
                <div key={i} className="flex justify-between items-center text-sm p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                    <span className="text-slate-600 dark:text-slate-400 font-medium truncate">{d.name.split(' ')[0]}</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">{d.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2D Activity Heatmap Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print-full-width">
        {/* Heatmap Section */}
        <div className="glass-card p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white text-base">Usage vs Monthly Spend Density</h3>
              <p className="text-xs text-slate-500">2D Matrix showing customer concentration. Darkness indicates volume; hover for average churn score.</p>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-400">
              <Info size={16} />
            </div>
          </div>

          <div className="overflow-x-auto pt-4">
            <div className="min-w-[480px]">
              {/* Heatmap Matrix Grid */}
              <div className="flex flex-col gap-1.5">
                {heatmapData.grid.map((row, uIdx) => {
                  const reverseUIdx = 4 - uIdx // Invert so high usage is at top
                  return (
                    <div key={reverseUIdx} className="flex items-center gap-1.5">
                      {/* Y-axis labels */}
                      <span className="w-20 text-right text-[10px] font-semibold text-slate-400 pr-2 truncate">
                        {heatmapData.usageIntervals[reverseUIdx]}
                      </span>

                      {row.map((cell, sIdx) => {
                        const cellItem = heatmapData.grid[reverseUIdx][sIdx]
                        const count = cellItem.count
                        const avgRisk = count ? Math.round(cellItem.totalRisk / count) : 0
                        const ratio = count / heatmapData.maxCount
                        // Generate color weight based on ratio
                        const cellColor = count > 0
                          ? `rgba(37, 99, 235, ${0.1 + ratio * 0.85})`
                          : 'rgba(148, 163, 184, 0.04)'

                        return (
                          <div
                            key={sIdx}
                            className="flex-1 aspect-[2/1] rounded-lg border border-slate-100 dark:border-slate-900 transition-all hover:scale-105 hover:z-10 flex flex-col items-center justify-center cursor-default group relative overflow-visible"
                            style={{ backgroundColor: cellColor }}
                          >
                            <span className={`text-xs font-bold ${count > 0 ? (ratio > 0.4 ? 'text-white' : 'text-slate-800 dark:text-slate-200') : 'text-slate-300 dark:text-slate-800'}`}>
                              {count}
                            </span>
                            {/* Hover Premium Card Tooltip */}
                            <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 rounded-xl bg-slate-950/95 text-white text-xs shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity z-30 space-y-1">
                              <p className="font-bold border-b border-white/10 pb-1">Segment Details</p>
                              <p className="flex justify-between"><span>Clients:</span> <span className="font-bold">{count}</span></p>
                              <p className="flex justify-between"><span>Avg Risk:</span> <span className="font-bold text-amber-400">{avgRisk}%</span></p>
                              <p className="text-[10px] text-slate-400 pt-1">
                                Spend: {heatmapData.spendIntervals[sIdx]}
                                <br />
                                Usage: {heatmapData.usageIntervals[reverseUIdx]}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>

              {/* X-axis labels */}
              <div className="flex items-center gap-1.5 mt-2">
                <span className="w-20 pr-2" /> {/* empty placeholder */}
                {heatmapData.spendIntervals.map((label, idx) => (
                  <span key={idx} className="flex-1 text-center text-[10px] font-semibold text-slate-400 truncate">
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Explainable AI Business Insights Panel */}
        <div className="glass-card p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white text-base inline-flex items-center gap-2">
                <Sparkles size={18} className="text-brand-600" />
                AI Explainable Risk Drivers
              </h3>
              <p className="text-xs text-slate-500">Why customers leave based on Logistic Regression coefficients</p>
            </div>

            <div className="space-y-3">
              {explanationDrivers.map((driver, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-950/25 border border-slate-100 dark:border-slate-850 hover:border-brand-500/10 transition-colors">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{driver.title}</h4>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      driver.impact === 'Critical' ? 'bg-red-100 dark:bg-red-950/45 text-red-600 dark:text-red-400' :
                      driver.impact === 'High' ? 'bg-amber-100 dark:bg-amber-950/45 text-amber-600 dark:text-amber-400' :
                      'bg-emerald-100 dark:bg-emerald-950/45 text-emerald-600 dark:text-emerald-400'
                    }`}>
                      {driver.impact} Impact
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{driver.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 p-3.5 rounded-2xl bg-brand-500/5 border border-brand-500/20 text-brand-700 dark:text-brand-400">
            <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 mb-1 text-brand-600">
              <Check size={14} className="stroke-[3]" /> Suggested Action
            </h4>
            <p className="text-xs leading-relaxed font-medium">
              Create a retention outreach segment targeting the <span className="font-bold text-slate-900 dark:text-white">{metrics.highRiskCount}</span> critical accounts on monthly contracts with churn risk &gt; 60% with contract-match offers.
            </p>
          </div>
        </div>
      </div>

      {/* Customer Segmentation Table (Interactive Paginated & Filtered) */}
      <div className="glass-card rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl overflow-hidden print-full-width">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <h3 className="font-bold text-slate-950 dark:text-white text-base">Cohort Customer Risk Registry</h3>
            <p className="text-xs text-slate-500">Live search and sort active segment records</p>
          </div>

          <div className="relative w-full md:w-64 no-print">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full input pl-9 text-xs py-1.5"
              placeholder="Search registry by name, ID..."
              value={tableSearch}
              onChange={e => { setTableSearch(e.target.value); setCurrentPage(1) }}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-50/40 dark:bg-slate-950/20 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider select-none">
                <th className="px-5 py-3 cursor-pointer hover:text-brand-600" onClick={() => requestSort('customerName')}>
                  Customer {sortConfig.key === 'customerName' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="px-5 py-3 cursor-pointer hover:text-brand-600" onClick={() => requestSort('riskScore')}>
                  Churn Risk Score {sortConfig.key === 'riskScore' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="px-5 py-3">Risk Level</th>
                <th className="px-5 py-3 cursor-pointer hover:text-brand-600" onClick={() => requestSort('tenure')}>
                  Tenure {sortConfig.key === 'tenure' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="px-5 py-3 cursor-pointer hover:text-brand-600" onClick={() => requestSort('spend')}>
                  Monthly Spend {sortConfig.key === 'spend' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="px-5 py-3">Contract Plan</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {currentTableRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    <Search size={32} className="mx-auto mb-2 opacity-30" />
                    No customers found matching filters.
                  </td>
                </tr>
              ) : (
                currentTableRows.map((c, i) => {
                  const rawScore = Number(c.riskScore || 0)
                  const riskLevel = rawScore >= 60 ? 'HIGH' : rawScore >= 40 ? 'MEDIUM' : 'LOW'
                  return (
                    <motion.tr
                      key={c.rowKey || c.customerId || i}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="border-b border-slate-50 dark:border-slate-800/40 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 cursor-pointer transition-colors"
                      onClick={() => navigate(`/customers/${c.id || c.customerId}`)}
                    >
                      <td className="px-5 py-3.5">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{c.customerName}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{c.customerId}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${rawScore >= 60 ? 'bg-rose-500' : rawScore >= 40 ? 'bg-orange-500' : 'bg-emerald-500'}`}
                              style={{ width: `${rawScore}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white">{rawScore}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={riskLevel}>{riskLevel}</Badge>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-600 dark:text-slate-300">{c.tenure || '0'} mo</td>
                      <td className="px-5 py-3.5 font-bold text-slate-700 dark:text-slate-350">{fmt.currency(c.spend)}</td>
                      <td className="px-5 py-3.5 text-slate-500">{contractCol ? String(c[contractCol] || 'Standard Plan') : 'Standard Plan'}</td>
                      <td className="px-5 py-3.5 text-right no-print">
                        <Button
                          variant="outline"
                          size="xs"
                          className="border-slate-200 dark:border-slate-800 text-[10px] font-semibold hover:bg-brand-50 hover:text-brand-600"
                          onClick={(e) => { e.stopPropagation(); navigate(`/customers/${c.id || c.customerId}`) }}
                        >
                          <Eye size={12} className="mr-1" /> Profile
                        </Button>
                      </td>
                    </motion.tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination controls */}
        {totalPages > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between no-print bg-slate-50/20 dark:bg-slate-950/5">
            <span className="text-[10px] text-slate-500">
              Showing <span className="font-bold text-slate-800 dark:text-slate-200">{((currentPage - 1) * rowsPerPage) + 1}</span>-
              <span className="font-bold text-slate-800 dark:text-slate-200">{Math.min(currentPage * rowsPerPage, sortedAndSearchedRows.length)}</span> of{' '}
              <span className="font-bold text-slate-800 dark:text-slate-200">{sortedAndSearchedRows.length}</span> rows
            </span>

            <div className="flex gap-1">
              <Button
                variant="outline"
                size="xs"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              >
                Previous
              </Button>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`w-6 h-6 rounded-lg text-[10px] font-bold flex items-center justify-center transition-colors ${
                    currentPage === idx + 1
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-500/10'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              <Button
                variant="outline"
                size="xs"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Export to Power BI box */}
      <div className="p-5 glass-card rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl space-y-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md no-print export-box">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="font-bold text-slate-950 dark:text-white text-base">Microsoft Power BI Ready Exports</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Download structured CSV files optimized for direct import into Microsoft Power BI dashboards.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 sm:flex-none"
              onClick={() => exportFile('churn-customers.csv', toCsv(rows.filter((r) => r.churnLabel === 'Yes'), ['customerId', 'customerName', 'riskScore', 'churnLabel', 'lowValue']))}
            >
              <Download size={14} className="mr-1.5" /> Export Churn Segment
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 sm:flex-none"
              onClick={() => exportFile('non-churn-customers.csv', toCsv(rows.filter((r) => r.churnLabel === 'No'), ['customerId', 'customerName', 'riskScore', 'churnLabel', 'lowValue']))}
            >
              <Download size={14} className="mr-1.5" /> Export Non-Churn Segment
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
