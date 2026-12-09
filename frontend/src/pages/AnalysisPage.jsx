import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import PageHeader from '../components/PageHeader'
import { Filter, Play, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useWorkflowStore } from '../store'

const FEATURES = [
  { id: 'tenure', label: 'Tenure', category: 'Demographics', importance: '🔴 High' },
  { id: 'monthlyCharges', label: 'Monthly Charges', category: 'Billing', importance: '🟠 Medium' },
  { id: 'totalCharges', label: 'Total Charges', category: 'Billing', importance: '🟠 Medium' },
  { id: 'contract', label: 'Contract Type', category: 'Service', importance: '🔴 High' },
  { id: 'internet', label: 'Internet Service', category: 'Service', importance: '🟠 Medium' },
  { id: 'techSupport', label: 'Tech Support', category: 'Support', importance: '🟠 Medium' },
]

const TIME_RANGES = [
  { value: '1y', label: 'Last 1 Year' },
  { value: '2y', label: 'Last 2 Years' },
  { value: 'custom', label: 'Custom Range' },
]

export default function AnalysisPage() {
  const navigate = useNavigate()
  const { setCurrentStep } = useWorkflowStore()
  const [timeRange, setTimeRange] = useState('1y')
  const [selectedFeatures, setSelectedFeatures] = useState(
    FEATURES.slice(0, 4).map(f => f.id)
  )
  const [loading, setLoading] = useState(false)

  const toggleFeature = (featureId) => {
    setSelectedFeatures(prev =>
      prev.includes(featureId)
        ? prev.filter(id => id !== featureId)
        : [...prev, featureId]
    )
  }

  const handleRunModel = async () => {
    if (selectedFeatures.length === 0) {
      toast.error('Please select at least one feature')
      return
    }

    try {
      setLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      toast.success('Analysis complete! Viewing results...')
      setCurrentStep(5)
      navigate('/results')
    } finally {
      setLoading(false)
    }
  }

  // Group features by category
  const featuresByCategory = FEATURES.reduce((acc, feature) => {
    if (!acc[feature.category]) acc[feature.category] = []
    acc[feature.category].push(feature)
    return acc
  }, {})

  return (
    <div className="space-y-6 animate-slide-up">
      <PageHeader
        title="Customize Analysis"
        subtitle="Select the time period and features for churn prediction"
        purpose="Choose the right time range and important customer attributes that impact churn to get accurate predictions"
        nextAction="Click 'Run Analysis' to let the AI predict which customers will churn"
        nextButtonText="Run Analysis"
        tips={[
          'Red flags = High importance features - these strongly predict churn',
          'Select at least 3-4 features for best accuracy',
          'Last 1 Year is recommended for most businesses',
        ]}
        completed={selectedFeatures.length >= 3}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Filters Panel */}
        <div className="lg:col-span-1 space-y-6">
          {/* Time Range Filter */}
          <Card animate={false}>
            <div className="p-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                Time Range
              </h2>
              <div className="space-y-2">
                {TIME_RANGES.map(range => (
                  <label
                    key={range.value}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <input
                      type="radio"
                      name="timeRange"
                      value={range.value}
                      checked={timeRange === range.value}
                      onChange={(e) => setTimeRange(e.target.value)}
                      className="w-4 h-4"
                    />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {range.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </Card>

          {/* Smart Suggestions */}
          <Card animate={false} className="border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/20">
            <div className="p-6">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="text-blue-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                    💡 Smart Suggestions
                  </h3>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Adding login frequency and support ticket data would improve predictions by ~15%
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Features Selection */}
        <div className="lg:col-span-2">
          <Card animate={false}>
            <div className="p-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                Feature Selection
              </h2>

              <div className="space-y-6">
                {Object.entries(featuresByCategory).map(([category, features]) => (
                  <div key={category}>
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-3">
                      {category}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {features.map(feature => (
                        <label
                          key={feature.id}
                          className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            selectedFeatures.includes(feature.id)
                              ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/20'
                              : 'border-slate-200 dark:border-slate-700 hover:border-brand-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedFeatures.includes(feature.id)}
                            onChange={() => toggleFeature(feature.id)}
                            className="w-5 h-5 rounded accent-brand-600"
                          />
                          <span className="font-medium text-slate-900 dark:text-white">
                            {feature.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  {selectedFeatures.length} features selected
                </p>
                <button
                  onClick={handleRunModel}
                  disabled={loading || selectedFeatures.length === 0}
                  className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Play size={18} />
                  {loading ? 'Analyzing...' : 'Run Analysis'}
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
