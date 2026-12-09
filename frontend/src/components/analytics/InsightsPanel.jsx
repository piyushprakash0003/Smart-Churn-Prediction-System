import React from 'react'
import { Card } from '../ui/Card'
import { Lightbulb, TrendingUp, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'

export default function InsightsPanel({ previous, current, customColumns = [] }) {
  const generateInsights = () => {
    if (!previous || !current) return []

    const insights = []
    const churnDiff = current.churnRate - previous.churnRate
    const customerDiff = current.totalCustomers - previous.totalCustomers
    const highRiskDiff = current.highRiskCount - previous.highRiskCount

    // Churn insights
    if (churnDiff > 0) {
      insights.push({
        type: 'warning',
        icon: TrendingUp,
        title: `Churn Increased by ${churnDiff.toFixed(1)}%`,
        description: `Your churn rate rose from ${previous.churnRate.toFixed(1)}% to ${current.churnRate.toFixed(1)}%. Consider investigating the cause.`,
      })
    } else if (churnDiff < 0) {
      insights.push({
        type: 'success',
        icon: TrendingDown,
        title: `Churn Decreased by ${Math.abs(churnDiff).toFixed(1)}%`,
        description: `Great progress! Your retention efforts are working. Current churn: ${current.churnRate.toFixed(1)}%.`,
      })
    }

    // Customer growth insights
    if (customerDiff > 0) {
      insights.push({
        type: 'info',
        icon: CheckCircle,
        title: `Customer Base Growing`,
        description: `Added ${customerDiff.toLocaleString()} new customers. Total: ${current.totalCustomers.toLocaleString()}.`,
      })
    }

    // High-risk customer insights
    if (highRiskDiff > 0) {
      insights.push({
        type: 'warning',
        icon: AlertCircle,
        title: `High-Risk Customers Increased`,
        description: `${highRiskDiff} more customers in high-risk category. Recommend urgent retention actions.`,
      })
    } else if (highRiskDiff < 0) {
      insights.push({
        type: 'success',
        icon: CheckCircle,
        title: `High-Risk Customers Decreased`,
        description: `Successfully reduced at-risk customer count by ${Math.abs(highRiskDiff)}. Keep up the good work!`,
      })
    }

    // Custom column insights
    if (customColumns.length > 0) {
      insights.push({
        type: 'info',
        icon: Lightbulb,
        title: `${customColumns.length} Custom Columns Added`,
        description: `Your custom features: ${customColumns.map(c => c.name).join(', ')}. These enhance prediction accuracy.`,
      })
    }

    // Recommendation insights
    if (churnDiff > 2) {
      insights.push({
        type: 'action',
        icon: AlertCircle,
        title: 'Recommended Action: Emergency Retention Campaign',
        description: 'With significant churn increase, launch targeted discounts and personal outreach to high-value customers.',
      })
    } else if (churnDiff < -2) {
      insights.push({
        type: 'success',
        icon: CheckCircle,
        title: 'Recommended Action: Scale Successful Strategy',
        description: 'Your approach is working. Identify and scale what led to churn reduction.',
      })
    }

    return insights.length > 0 ? insights : [
      {
        type: 'info',
        icon: Lightbulb,
        title: 'No Significant Changes',
        description: 'Your metrics remain stable. Continue monitoring and maintaining current strategies.',
      }
    ]
  }

  const insights = generateInsights()

  const typeStyles = {
    warning: { bg: 'bg-amber-50 dark:bg-amber-950/20', border: 'border-amber-200 dark:border-amber-900', text: 'text-amber-900 dark:text-amber-100' },
    success: { bg: 'bg-green-50 dark:bg-green-950/20', border: 'border-green-200 dark:border-green-900', text: 'text-green-900 dark:text-green-100' },
    info: { bg: 'bg-blue-50 dark:bg-blue-950/20', border: 'border-blue-200 dark:border-blue-900', text: 'text-blue-900 dark:text-blue-100' },
    action: { bg: 'bg-purple-50 dark:bg-purple-950/20', border: 'border-purple-200 dark:border-purple-900', text: 'text-purple-900 dark:text-purple-100' },
  }

  return (
    <Card animate={false} className="p-6">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
        <Lightbulb size={20} />
        AI-Generated Insights
      </h2>

      <div className="space-y-4">
        {insights.map((insight, idx) => {
          const Icon = insight.icon
          const style = typeStyles[insight.type]
          
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`p-4 rounded-lg border ${style.bg} ${style.border}`}
            >
              <div className="flex gap-3">
                <Icon size={20} className={`flex-shrink-0 ${style.text.split(' ')[0]}`} />
                <div>
                  <p className={`font-semibold ${style.text}`}>{insight.title}</p>
                  <p className={`text-sm mt-1 ${style.text} opacity-90`}>{insight.description}</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </Card>
  )
}
