import React from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Lightbulb } from 'lucide-react'

export default function PageHeader({
  title,
  subtitle,
  purpose,
  nextAction,
  nextButtonText = 'Next Step',
  onNext,
  tips = [],
  completed = false,
}) {
  return (
    <div className="space-y-4 mb-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{title}</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">{subtitle}</p>
      </div>

      {purpose && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg"
        >
          <p className="text-sm text-blue-900 dark:text-blue-100">
            <span className="font-semibold">🎯 Purpose:</span> {purpose}
          </p>
        </motion.div>
      )}

      {tips.length > 0 && (
        <div className="space-y-2">
          {tips.map((tip, idx) => (
            <div
              key={idx}
              className="flex gap-3 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-lg"
            >
              <Lightbulb size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-900 dark:text-amber-100">{tip}</p>
            </div>
          ))}
        </div>
      )}

      {nextAction && (
        <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-lg">
          <p className="text-sm text-green-900 dark:text-green-100 mb-3">
            <span className="font-semibold">✓ What you'll do:</span> {nextAction}
          </p>
          {onNext && (
            <button
              onClick={onNext}
              disabled={completed === false && completed !== undefined}
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              {nextButtonText}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
