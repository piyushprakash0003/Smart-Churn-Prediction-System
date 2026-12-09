import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, StatCard } from '../components/ui/Card'
import PageHeader from '../components/PageHeader'
import { CheckCircle, Clock, AlertCircle, Send, MessageSquare, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useWorkflowStore } from '../store'

const RETENTION_STEPS = [
  { id: 1, title: 'Offer Sent', icon: Send, desc: 'Personalized retention offer', status: 'completed' },
  { id: 2, title: 'Waiting Response', icon: Clock, desc: 'Customer response pending', status: 'active' },
  { id: 3, title: 'Escalation', icon: AlertCircle, desc: 'Manager follow-up', status: 'pending' },
]

const RETENTION_ACTIONS = [
  { id: 1, customer: 'John Smith', action: 'Discount Offer (20%)', status: 'Sent', date: '2 hours ago' },
  { id: 2, customer: 'Sarah Johnson', action: 'Upgrade Plan', status: 'In Progress', date: '5 hours ago' },
  { id: 3, customer: 'Mike Davis', action: 'Tech Support Plan', status: 'Completed', date: 'Yesterday' },
  { id: 4, customer: 'Emily Wilson', action: 'Free Month Trial', status: 'Sent', date: '3 days ago' },
]

export default function RetentionPage() {
  const navigate = useNavigate()
  const { setCurrentStep, analysisResults, selectedHighRiskUserIds, retentionStats, setRetentionStats } = useWorkflowStore()
  const [selectedAction, setSelectedAction] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const scoredRows = analysisResults?.scoredRows || []
  const selectedSet = new Set(selectedHighRiskUserIds || [])
  const highRiskRows = scoredRows
    .filter((r) => Number(r.riskScore || 0) >= 60)
    .filter((r, idx) => {
      const id = r.rowKey || `${r.customerId || 'row'}-${idx}`
      return selectedSet.size ? selectedSet.has(id) : false
    })
    .slice(0, 20)

  const retentionActions = highRiskRows.map((r, idx) => {
    const status = idx % 3 === 0 ? 'Sent' : idx % 3 === 1 ? 'In Progress' : 'Completed'
    const action = Number(r.spend || 0) > 100
      ? 'Loyalty Discount Offer'
      : Number(r.tenure || 0) < 6
      ? 'Onboarding Support Call'
      : 'Upgrade Plan Proposal'
    return {
      id: r.rowKey || `${r.customerId || 'row'}-${idx}`,
      customer: r.customerName || r.customerId || `Customer ${idx + 1}`,
      action,
      status,
      date: status === 'Sent' ? 'Today' : status === 'In Progress' ? '1 day ago' : '2 days ago',
    }
  })

  const offersSent = retentionStats?.offersSent ?? retentionActions.length
  const completed = retentionStats?.completed ?? retentionActions.filter((a) => a.status === 'Completed').length
  const inProgress = retentionStats?.inProgress ?? retentionActions.filter((a) => a.status === 'In Progress').length
  const conversionRate = `${retentionStats?.conversionRate ?? (offersSent ? Math.round((completed / offersSent) * 100) : 0)}%`

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
      case 'In Progress':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
      case 'Sent':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400'
    }
  }

  const handleSendAction = () => {
    toast.success('Retention action initiated for ' + selectedAction?.customer)
    setShowModal(false)
  }

  const handleViewComparison = () => {
    setCurrentStep(9)
    navigate('/comparison')
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <PageHeader
        title="Retention Actions"
        subtitle="Track customer response to retention offers"
        purpose="Monitor your retention workflow and measure which actions work best to prevent churn"
        nextAction="See how your retention actions are performing and revenue saved"
        nextButtonText="View Impact & Analytics"
        onNext={handleViewComparison}
        completed={true}
        tips={[
          '✅ Actions marked "Completed" already saved customers from churning',
          '⏳ "In Progress" actions - follow up to increase conversion rate',
          '📈 Best strategy: Personalized discounts + upgrade offers have highest success rate',
        ]}
      />

      {scoredRows.length === 0 && (
        <Card animate={false}>
          <div className="p-8 text-center text-slate-500">
            No churn prediction data found. Run prediction from Results page first.
          </div>
        </Card>
      )}
      {scoredRows.length > 0 && selectedHighRiskUserIds.length === 0 && (
        <Card animate={false}>
          <div className="p-6 text-center text-amber-700 dark:text-amber-300">
            No high-risk customers selected. Please select users from High-Risk page first.
          </div>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Offers Sent"
          value={offersSent}
          icon={Send}
          color="brand"
          subtitle="From high-risk dataset"
        />
        <StatCard
          title="Conversion Rate"
          value={conversionRate}
          icon={CheckCircle}
          color="green"
          subtitle="Completed actions"
        />
        <StatCard
          title="In Progress"
          value={inProgress}
          icon={Clock}
          color="blue"
          subtitle="Waiting response"
        />
      </div>

      {/* Retention Workflow Steps */}
      <Card animate={false}>
        <div className="p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-8">
            Retention Workflow
          </h2>

          <div className="flex items-center justify-between mb-8">
            {RETENTION_STEPS.map((step, idx) => {
              const Icon = step.icon
              const isCompleted = step.status === 'completed'
              const isActive = step.status === 'active'

              return (
                <div key={step.id} className="flex-1">
                  <div className="flex flex-col items-center">
                    <motion.div
                      animate={{
                        scale: isActive ? 1.1 : 1,
                        boxShadow: isActive ? '0 0 20px rgba(59, 130, 246, 0.4)' : 'none',
                      }}
                      className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 flex-shrink-0 ${
                        isCompleted
                          ? 'bg-green-100 dark:bg-green-900/30'
                          : isActive
                          ? 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      <Icon
                        size={24}
                        className={
                          isCompleted
                            ? 'text-green-600'
                            : isActive
                            ? 'text-blue-600'
                            : 'text-slate-600 dark:text-slate-400'
                        }
                      />
                    </motion.div>
                    <p className="font-semibold text-slate-900 dark:text-white text-center text-sm">
                      {step.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 text-center mt-1">
                      {step.desc}
                    </p>
                  </div>

                  {idx < RETENTION_STEPS.length - 1 && (
                    <div className="h-1 bg-slate-200 dark:bg-slate-700 mt-6 flex-1 mx-2"></div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </Card>

      {/* Recent Actions */}
      <Card animate={false}>
        <div className="p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
            Recent Retention Actions
          </h2>

          <div className="space-y-3">
            {retentionActions.map(action => (
              <div
                key={action.id}
                className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {action.customer}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {action.action}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(action.status)}`}>
                    {action.status}
                  </span>
                  <span className="text-sm text-slate-600 dark:text-slate-400 min-w-[80px] text-right">
                    {action.date}
                  </span>
                  <button
                    onClick={() => {
                      setSelectedAction(action)
                      setShowModal(true)
                    }}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
            {retentionActions.length === 0 && (
              <p className="text-sm text-slate-500">No high-risk customers available to create retention actions.</p>
            )}
          </div>
        </div>
      </Card>

      {/* Quick Action */}
      <Card animate={false} className="bg-gradient-to-br from-brand-50 to-blue-50 dark:from-brand-950/20 dark:to-blue-950/20">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <MessageSquare size={24} className="text-brand-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                💬 Send Personal Message
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">
                Connect with high-risk customers through personalized messages
              </p>
              <button className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg transition-colors">
                Compose Message
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Modal */}
      {showModal && selectedAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card animate={false} className="max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                Action Details
              </h2>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Customer</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {selectedAction.customer}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Action</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {selectedAction.action}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedAction.status)}`}>
                    {selectedAction.status}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSendAction}
                  className="flex-1 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg transition-colors"
                >
                  Follow Up
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg font-medium text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
