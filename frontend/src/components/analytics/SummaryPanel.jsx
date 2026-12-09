import React from 'react'
import { Card } from '../ui/Card'
import { AlertCircle, TrendingUp, TrendingDown, Target } from 'lucide-react'

export default function SummaryPanel({ previous, current, topChurnReasons = [] }) {
  if (!current) {
    return (
      <Card className="p-8 text-center">
        <p className="text-slate-500">Load current dataset to view summary</p>
      </Card>
    )
  }

  const churnChange = current.churnRate - (previous?.churnRate || 0)
  const recommendations = []

  // Generate recommendations based on data
  if (current.churnRate > 20) {
    recommendations.push('Your churn rate is critically high. Implement immediate customer retention campaigns.')
  } else if (current.churnRate > 10) {
    recommendations.push('Churn rate is elevated. Focus on high-value customer retention.')
  }

  if (topChurnReasons.length > 0 && topChurnReasons[0]?.percent > 30) {
    recommendations.push(`The top reason for churn (${topChurnReasons[0]?.reason}) accounts for a significant portion. Address this specific issue.`)
  }

  if (churnChange > 0) {
    recommendations.push(`Churn increased by ${churnChange.toFixed(1)}%. Analyze what changed and implement corrective measures.`)
  } else if (churnChange < -2) {
    recommendations.push('Excellent churn reduction! Scale your successful retention strategies.')
  }

  if (recommendations.length === 0) {
    recommendations.push('Maintain current strategies and continue monitoring key metrics.')
  }

  return (
    <Card animate={false} className="p-6">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Executive Summary</h2>

      <div className="space-y-6">
        {/* Current Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Current Churn Rate</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{current.churnRate.toFixed(1)}%</p>
            {churnChange !== undefined && (
              <div className="flex items-center gap-1 mt-2">
                {churnChange > 0 ? (
                  <>
                    <TrendingUp size={16} className="text-red-500" />
                    <span className="text-sm text-red-600">+{churnChange.toFixed(1)}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown size={16} className="text-green-500" />
                    <span className="text-sm text-green-600">{churnChange.toFixed(1)}%</span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/40 rounded-lg">
            <p className="text-sm text-blue-600 dark:text-blue-400 mb-1">Total Customers</p>
            <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">{current.totalCustomers.toLocaleString()}</p>
          </div>

          <div className="p-4 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-900/40 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400 mb-1">High-Risk Customers</p>
            <p className="text-3xl font-bold text-red-900 dark:text-red-100">{current.highRiskCount.toLocaleString()}</p>
          </div>
        </div>

        {/* Top Churn Reasons */}
        {topChurnReasons.length > 0 && (
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <AlertCircle size={18} />
              Top 3 Churn Reasons
            </h3>
            <div className="space-y-2">
              {topChurnReasons.slice(0, 3).map((reason, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">{idx + 1}. {reason.reason}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{reason.count} customers ({reason.percent}%)</p>
                  </div>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-red-600 h-2 rounded-full" 
                      style={{ width: `${reason.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <Target size={18} />
            Recommended Actions
          </h3>
          <div className="space-y-2">
            {recommendations.map((rec, idx) => (
              <div key={idx} className="flex gap-3 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-lg">
                <AlertCircle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-900 dark:text-amber-100">{rec}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Final Statement */}
        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border border-blue-200 dark:border-blue-900 rounded-lg">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <span className="font-semibold">Summary:</span> Your current churn rate is {current.churnRate.toFixed(1)}%{previous ? ` (changed from ${previous.churnRate.toFixed(1)}%)` : ''}. 
            With {current.highRiskCount.toLocaleString()} customers at high risk, prioritize retention actions focusing on the top churn drivers. 
            Monitor progress regularly and adjust strategies based on results.
          </p>
        </div>
      </div>
    </Card>
  )
}
