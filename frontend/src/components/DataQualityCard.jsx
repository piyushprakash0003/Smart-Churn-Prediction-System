import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, Info, TrendingUp } from 'lucide-react'
import { Card } from './ui/Card'

const DataQualityCard = ({ qualityScore, issues }) => {
  const getQualityLevel = (score) => {
    if (score >= 80) return { label: 'Excellent', color: 'green', icon: CheckCircle }
    if (score >= 60) return { label: 'Good', color: 'blue', icon: TrendingUp }
    if (score >= 40) return { label: 'Fair', color: 'amber', icon: Info }
    return { label: 'Poor', color: 'red', icon: AlertTriangle }
  }

  const quality = getQualityLevel(qualityScore || 0)
  const QualityIcon = quality.icon
  const colorClasses = {
    green: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/30',
    blue: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/30',
    amber: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/30',
    red: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30',
  }

  const progressColors = {
    green: 'bg-green-600',
    blue: 'bg-blue-600',
    amber: 'bg-amber-600',
    red: 'bg-red-600',
  }

  return (
    <Card animate={false} className="border">
      <div className={`p-6 border rounded-lg ${colorClasses[quality.color]}`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <QualityIcon size={24} />
            </motion.div>
            <div>
              <h3 className="font-semibold text-lg">Data Quality Score</h3>
              <p className="text-sm opacity-75">{quality.label} quality detected</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{qualityScore || 0}%</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mb-4 overflow-hidden">
          <motion.div
            animate={{ width: `${qualityScore || 0}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className={`h-full rounded-full ${progressColors[quality.color]}`}
          />
        </div>

        {/* Issues List */}
        {issues && issues.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Issues Found:</p>
            <ul className="space-y-1">
              {issues.map((issue, idx) => (
                <motion.li
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="text-sm opacity-90 flex items-start gap-2"
                >
                  <span className="text-lg leading-none mt-1">•</span>
                  <span>{issue}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}

        {(!issues || issues.length === 0) && (
          <p className="text-sm opacity-75">✓ No critical issues detected</p>
        )}
      </div>
    </Card>
  )
}

export default DataQualityCard
