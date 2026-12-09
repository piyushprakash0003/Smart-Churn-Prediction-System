import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import PageHeader from '../components/PageHeader'
import DatasetComparison from '../components/analytics/DatasetComparison'
import DynamicChart from '../components/analytics/DynamicChart'
import DataTable from '../components/analytics/DataTable'
import InsightsPanel from '../components/analytics/InsightsPanel'
import FeedbackSystem from '../components/analytics/FeedbackSystem'
import CustomColumnForm from '../components/analytics/CustomColumnForm'
import SummaryPanel from '../components/analytics/SummaryPanel'
import { useAnalyticsStore } from '../store'
import { BarChart3, Upload } from 'lucide-react'
import toast from 'react-hot-toast'

// Mock data for demonstration
const MOCK_PREVIOUS_DATASET = {
  uploadDate: '2024-01-15',
  totalCustomers: 7650,
  churnRate: 9.2,
  highRiskCount: 120,
  churnReasons: [
    { reason: 'High monthly charges', count: 245, percent: 32 },
    { reason: 'No tech support', count: 189, percent: 25 },
    { reason: 'Month-to-month contract', count: 156, percent: 20 },
  ]
}

const MOCK_CURRENT_DATASET = {
  uploadDate: '2024-04-16',
  totalCustomers: 8200,
  churnRate: 5.9,
  highRiskCount: 85,
  churnReasons: [
    { reason: 'High monthly charges', count: 180, percent: 28 },
    { reason: 'No tech support', count: 145, percent: 22 },
    { reason: 'Month-to-month contract', count: 120, percent: 18 },
  ]
}

const MOCK_CHURN_TREND = [
  { name: 'Jan', previous: 8.2, current: 7.8 },
  { name: 'Feb', previous: 7.9, current: 7.5 },
  { name: 'Mar', previous: 9.1, current: 8.3 },
  { name: 'Apr', previous: 8.5, current: 6.8 },
  { name: 'May', previous: 8.8, current: 7.2 },
  { name: 'Jun', previous: 9.2, current: 5.9 },
]

const MOCK_CHURN_DISTRIBUTION = [
  { name: 'Churned', value: 500 },
  { name: 'Retained', value: 7700 },
]

const MOCK_TABLE_DATA = [
  { id: 1, customerName: 'John Smith', tenure: 24, monthlyCharges: 89.99, churnRisk: 0.92, status: 'High Risk' },
  { id: 2, customerName: 'Sarah Johnson', tenure: 8, monthlyCharges: 65.50, churnRisk: 0.88, status: 'High Risk' },
  { id: 3, customerName: 'Mike Davis', tenure: 36, monthlyCharges: 120.00, churnRisk: 0.15, status: 'Low Risk' },
  { id: 4, customerName: 'Emily Wilson', tenure: 12, monthlyCharges: 45.00, churnRisk: 0.72, status: 'High Risk' },
  { id: 5, customerName: 'James Brown', tenure: 48, monthlyCharges: 150.00, churnRisk: 0.08, status: 'Low Risk' },
  { id: 6, customerName: 'Lisa Anderson', tenure: 6, monthlyCharges: 55.00, churnRisk: 0.85, status: 'High Risk' },
  { id: 7, customerName: 'Robert Taylor', tenure: 18, monthlyCharges: 95.00, churnRisk: 0.45, status: 'Medium Risk' },
  { id: 8, customerName: 'Jennifer Lee', tenure: 30, monthlyCharges: 110.00, churnRisk: 0.12, status: 'Low Risk' },
]

export default function AdvancedAnalyticsPage() {
  const navigate = useNavigate()
  const {
    previousDataset,
    currentDataset,
    customColumns,
    userFeedback,
    selectedChartType,
    addCustomColumn,
    removeCustomColumn,
    addFeedback,
    setSelectedChartType,
    setPreviousDataset,
    setCurrentDataset,
  } = useAnalyticsStore()

  const [showUploadGuide, setShowUploadGuide] = useState(
    !previousDataset && !currentDataset
  )

  // Use mock data if nothing is loaded
  const previousData = previousDataset || MOCK_PREVIOUS_DATASET
  const currentData = currentDataset || MOCK_CURRENT_DATASET

  const handleRemoveFeedback = (id) => {
    // Implement feedback removal in store if needed
  }

  return (
    <div className="space-y-8 animate-slide-up">
      <PageHeader
        title="Advanced Analytics Dashboard"
        subtitle="Compare datasets, visualize insights, and make data-driven decisions"
        purpose="Analyze customer churn patterns across time periods, customize your data, and get actionable recommendations"
        completed={true}
        tips={[
          '📊 Upload both datasets to see side-by-side comparison',
          '🔄 Switch between chart types to find the best visualization',
          '⚙️ Add custom columns to enhance predictions',
          '💬 Share feedback to help us improve',
        ]}
      />

      {/* Upload Guide */}
      {showUploadGuide && (
        <Card animate={false} className="p-6 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
          <div className="flex items-start gap-4">
            <Upload className="text-blue-600 flex-shrink-0 mt-1" size={24} />
            <div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">📂 Load Your Data</h3>
              <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                To see real comparisons and insights, upload your CSV files with customer data. This demo uses sample data.
              </p>
              <button
                onClick={() => {
                  navigate('/upload')
                  setShowUploadGuide(false)
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                Go to Upload
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Dataset Comparison */}
      <DatasetComparison previous={previousData} current={currentData} />

      {/* Chart Selection & Dynamic Chart */}
      <Card animate={false} className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 size={20} />
            Dynamic Chart Selection
          </h2>
          <div className="flex gap-2">
            {['line', 'bar', 'pie', 'area'].map(type => (
              <button
                key={type}
                onClick={() => setSelectedChartType(type)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                  selectedChartType === type
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-300'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
          Switch between different chart types to find the visualization that works best for your data analysis
        </p>
      </Card>

      <DynamicChart
        data={MOCK_CHURN_TREND}
        chartType={selectedChartType}
        title={`${selectedChartType.toUpperCase()} - Churn Trend Over Time (Old vs New)`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DynamicChart
          data={MOCK_CHURN_DISTRIBUTION}
          chartType="pie"
          title="Churn vs Retention Distribution"
        />
        <DataTable
          data={MOCK_TABLE_DATA}
          columns={['customerName', 'tenure', 'monthlyCharges', 'churnRisk', 'status']}
          title="Customer Dataset"
        />
      </div>

      {/* Insights Panel */}
      <InsightsPanel
        previous={previousData}
        current={currentData}
        customColumns={customColumns}
      />

      {/* Custom Columns */}
      <CustomColumnForm
        customColumns={customColumns}
        onAddColumn={addCustomColumn}
        onRemoveColumn={removeCustomColumn}
      />

      {/* User Feedback */}
      <FeedbackSystem
        feedback={userFeedback}
        onAddFeedback={addFeedback}
        onRemoveFeedback={handleRemoveFeedback}
      />

      {/* Summary Panel */}
      <SummaryPanel
        previous={previousData}
        current={currentData}
        topChurnReasons={currentData.churnReasons}
      />

      {/* Call to Action */}
      <Card animate={false} className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border border-purple-200 dark:border-purple-900">
        <div className="text-center">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Ready to Take Action?</h3>
          <p className="text-slate-700 dark:text-slate-300 mb-4">
            Based on the insights above, start retention campaigns for high-risk customers
          </p>
          <button
            onClick={() => navigate('/high-risk')}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition-colors"
          >
            View High-Risk Customers
          </button>
        </div>
      </Card>
    </div>
  )
}
