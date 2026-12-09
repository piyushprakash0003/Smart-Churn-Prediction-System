import React from 'react'
import { motion } from 'framer-motion'
import { Check, ChevronRight } from 'lucide-react'
import { useWorkflowStore } from '../store'

const WORKFLOW_STEPS = [
  { id: 1, title: 'Dashboard', icon: '📊', description: 'View Overview' },
  { id: 2, title: 'Upload Data', icon: '📁', description: 'Import CSV' },
  { id: 3, title: 'Domain Detection', icon: '🔍', description: 'Auto-Detect Type' },
  { id: 4, title: 'Feature Selection', icon: '⚙️', description: 'Choose Columns' },
  { id: 5, title: 'Analysis', icon: '📈', description: 'Run Model' },
  { id: 6, title: 'Results', icon: '📊', description: 'View Predictions' },
  { id: 7, title: 'High-Risk', icon: '⚠️', description: 'At-Risk Customers' },
  { id: 8, title: 'Take Action', icon: '🎯', description: 'Retention' },
  { id: 9, title: 'Monitor', icon: '📉', description: 'Track Progress' },
]

export default function WorkflowProgress({ currentStep }) {
  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
      <div className="max-w-full overflow-x-auto">
        <div className="px-6 py-4 flex items-center gap-2 min-w-max">
          {WORKFLOW_STEPS.map((step, idx) => {
            const isCompleted = step.id < currentStep
            const isActive = step.id === currentStep
            const isPending = step.id > currentStep

            return (
              <div key={step.id} className="flex items-center">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isActive ? 1.15 : 1,
                  }}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                    isActive
                      ? 'bg-brand-100 dark:bg-brand-900/30'
                      : isCompleted
                      ? 'bg-green-100 dark:bg-green-900/30'
                      : 'bg-slate-100 dark:bg-slate-800 opacity-60'
                  }`}
                >
                  <div className="text-lg">{step.icon}</div>
                  <div className="text-center">
                    <p className={`text-xs font-bold ${
                      isActive
                        ? 'text-brand-900 dark:text-brand-100'
                        : isCompleted
                        ? 'text-green-900 dark:text-green-100'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}>
                      {step.title}
                    </p>
                    <p className={`text-xs ${
                      isActive
                        ? 'text-brand-700 dark:text-brand-300'
                        : isCompleted
                        ? 'text-green-700 dark:text-green-300'
                        : 'text-slate-500 dark:text-slate-500'
                    }`}>
                      {step.description}
                    </p>
                  </div>
                  {isCompleted && (
                    <Check size={14} className="absolute text-green-600" />
                  )}
                </motion.div>

                {idx < WORKFLOW_STEPS.length - 1 && (
                  <ChevronRight
                    size={20}
                    className={`mx-1 ${
                      isCompleted
                        ? 'text-green-500'
                        : isActive
                        ? 'text-brand-500'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
