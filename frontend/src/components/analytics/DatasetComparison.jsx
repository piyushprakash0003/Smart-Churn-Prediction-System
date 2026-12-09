import React from 'react'
import { Card } from '../ui/Card'
import { TrendingUp, TrendingDown, Users, AlertTriangle } from 'lucide-react'
import { motion } from 'framer-motion'

export default function DatasetComparison({ previous, current }) {
  if (!previous || !current) {
    return (
      <Card className="p-8 text-center">
        <p className="text-slate-500 dark:text-slate-400">Upload both datasets to compare</p>
      </Card>
    )
  }

  const churnChange = current.churnRate - previous.churnRate
  const customersChange = current.totalCustomers - previous.totalCustomers
  const highRiskChange = current.highRiskCount - previous.highRiskCount
  const retentionImprovement = ((previous.churnRate - current.churnRate) / previous.churnRate * 100).toFixed(1)

  const StatComparison = ({ label, previousValue, currentValue, change, isPercentage = false, icon: Icon }) => (
    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
        {Icon && <Icon size={20} className="text-slate-400" />}
      </div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">Previous</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {isPercentage ? `${previousValue}%` : previousValue.toLocaleString()}
          </p>
        </div>
        <div className="text-center">
          <div className={`text-2xl font-bold ${change > 0 ? 'text-red-500' : 'text-green-500'}`}>
            {change > 0 ? '+' : ''}{change.toFixed(1)}{isPercentage ? '%' : ''}
          </div>
          <p className="text-xs text-slate-500">change</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Current</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {isPercentage ? `${currentValue}%` : currentValue.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <Card className="p-6" animate={false}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Dataset Comparison</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              Previous Dataset
            </h3>
            <div className="space-y-2 text-sm">
              <p className="text-slate-600 dark:text-slate-400">
                <span className="font-medium">Upload Date:</span> {previous.uploadDate}
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <span className="font-medium">Total Customers:</span> {previous.totalCustomers.toLocaleString()}
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <span className="font-medium">Churn Rate:</span> {previous.churnRate.toFixed(1)}%
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Current Dataset
            </h3>
            <div className="space-y-2 text-sm">
              <p className="text-slate-600 dark:text-slate-400">
                <span className="font-medium">Upload Date:</span> {current.uploadDate}
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <span className="font-medium">Total Customers:</span> {current.totalCustomers.toLocaleString()}
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <span className="font-medium">Churn Rate:</span> {current.churnRate.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatComparison
          label="Churn Rate"
          previousValue={previous.churnRate}
          currentValue={current.churnRate}
          change={churnChange}
          isPercentage={true}
          icon={churnChange > 0 ? TrendingUp : TrendingDown}
        />
        <StatComparison
          label="Customer Count"
          previousValue={previous.totalCustomers}
          currentValue={current.totalCustomers}
          change={customersChange}
          icon={Users}
        />
        <StatComparison
          label="High-Risk Customers"
          previousValue={previous.highRiskCount}
          currentValue={current.highRiskCount}
          change={highRiskChange}
          icon={AlertTriangle}
        />
      </div>

      {retentionImprovement > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-lg"
        >
          <p className="text-sm text-green-900 dark:text-green-100">
            <span className="font-semibold">✓ Retention Improvement:</span> {retentionImprovement}% better than previous period
          </p>
        </motion.div>
      )}
    </motion.div>
  )
}
