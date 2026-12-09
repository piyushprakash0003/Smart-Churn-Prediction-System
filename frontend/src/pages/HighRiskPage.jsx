import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import PageHeader from '../components/PageHeader'
import { Mail, Bell, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useWorkflowStore } from '../store'

const getRiskBadge = (score) => {
  if (score >= 85) return { label: 'Critical', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400' }
  if (score >= 60) return { label: 'High', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400' }
  return { label: 'Medium', bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400' }
}

const reasonFromRow = (row) => {
  const reasons = []
  if (row.usage !== null && row.usage <= 25) reasons.push('Low usage')
  if (row.spend !== null && row.spend <= 50) reasons.push('Low spend')
  if (row.tenure !== null && row.tenure <= 3) reasons.push('Very new customer')
  return reasons.length ? reasons.join(' + ') : 'Elevated model risk score'
}

export default function HighRiskPage() {
  const navigate = useNavigate()
  const {
    setCurrentStep,
    analysisResults,
    selectedHighRiskUserIds,
    setSelectedHighRiskUserIds,
  } = useWorkflowStore()

  const customers = useMemo(() => {
    const rows = analysisResults?.scoredRows || []
    return rows
      .filter((r) => Number(r.riskScore) >= 60)
      .sort((a, b) => b.riskScore - a.riskScore)
      .map((r, idx) => ({
        id: r.rowKey || `${r.customerId || 'row'}-${idx}`,
        name: r.customerName || r.customerId || `Customer ${idx + 1}`,
        email: r.email || 'N/A',
        riskScore: Number(r.riskScore || 0),
        reason: reasonFromRow(r),
        revenue: Number(r.spend || 0),
      }))
  }, [analysisResults])

  const toggleCustomer = (id) => {
    setSelectedHighRiskUserIds(
      selectedHighRiskUserIds.includes(id)
        ? selectedHighRiskUserIds.filter(cid => cid !== id)
        : [...selectedHighRiskUserIds, id]
    )
  }

  const handleSendOffer = () => {
    if (selectedHighRiskUserIds.length === 0) {
      toast.error('Please select at least one customer')
      return
    }
    toast.success(`Retention offers sent to ${selectedHighRiskUserIds.length} customers`)
  }

  const handleSendNotification = () => {
    if (selectedHighRiskUserIds.length === 0) {
      toast.error('Please select at least one customer')
      return
    }
    toast.success(`Notifications sent to ${selectedHighRiskUserIds.length} customers`)
  }

  const handleStartRetention = () => {
    if (selectedHighRiskUserIds.length === 0 && customers.length > 0) {
      const shouldSelectAll = window.confirm('No users selected. Do you want to select all high-risk customers?')
      if (!shouldSelectAll) return
      setSelectedHighRiskUserIds(customers.map(c => c.id))
    }
    setCurrentStep(8)
    navigate('/retention')
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <PageHeader
        title="At-Risk Customers"
        subtitle="Customers predicted as high risk from your uploaded dataset"
        purpose="Prioritize high-risk users using real CSV-driven risk scores"
        nextAction="Select customers and trigger retention actions"
        nextButtonText="Start Retention Workflow"
        onNext={handleStartRetention}
        completed={true}
      />

      {customers.length === 0 ? (
        <Card animate={false}>
          <div className="p-8 text-center text-slate-500">
            No high-risk customers available yet. Run prediction from Results page first.
          </div>
        </Card>
      ) : (
        <>
          {selectedHighRiskUserIds.length > 0 && (
            <Card animate={false} className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
              <div className="p-4 flex items-center justify-between gap-4">
                <p className="font-medium text-blue-900 dark:text-blue-100">
                  {selectedHighRiskUserIds.length} customer(s) selected
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleSendOffer}
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg transition-colors"
                  >
                    Send Retention Offer
                  </button>
                  <button
                    onClick={handleSendNotification}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                  >
                    Send Notification
                  </button>
                </div>
              </div>
            </Card>
          )}

          <Card animate={false}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <input
                        type="checkbox"
                        checked={selectedHighRiskUserIds.length === customers.length && customers.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedHighRiskUserIds(customers.map(c => c.id))
                          else setSelectedHighRiskUserIds([])
                        }}
                        className="w-4 h-4 rounded accent-brand-600"
                      />
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">Customer</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">Risk Score</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">Churn Reason</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">Monthly Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {customers.map(customer => {
                    const badge = getRiskBadge(customer.riskScore)
                    return (
                      <tr key={customer.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 ${selectedHighRiskUserIds.includes(customer.id) ? 'bg-brand-50 dark:bg-brand-950/20' : ''}`}>
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedHighRiskUserIds.includes(customer.id)}
                            onChange={() => toggleCustomer(customer.id)}
                            className="w-4 h-4 rounded accent-brand-600"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">{customer.name}</p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">{customer.email}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${badge.bg} ${badge.text}`}>{customer.riskScore.toFixed(0)}%</span>
                            <AlertTriangle size={16} className="text-red-600" />
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{customer.reason}</td>
                        <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">${customer.revenue.toLocaleString()}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card animate={false} className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
            <div className="p-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">📋 Recommended Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex gap-3">
                  <Mail size={20} className="text-amber-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Send Offers</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Send personalized discounts or upgrades</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Bell size={20} className="text-amber-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Proactive Outreach</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Call or email high-risk customers</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
