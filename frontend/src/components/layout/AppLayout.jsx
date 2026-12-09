import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import WorkflowProgress from '../WorkflowProgress'
import { useWorkflowStore } from '../../store'

const PAGE_TITLES = {
  '/dashboard':  'Dashboard',
  '/customers':  'Customers',
  '/upload':     'Upload Data',
  '/analysis':   'Data Analysis',
  '/prediction': 'Churn Prediction',
  '/results':    'Results & Insights',
  '/chatbot':    'AI Assistant',
  '/notifications': 'Notifications',
  '/export':     'Export Center',
  '/analytics':  'Advanced Analytics',
  '/high-risk':  'High-Risk Customers',
  '/retention':  'Retention Actions',
  '/comparison': 'History & Comparison',
  '/settings':   'Settings',
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const { currentStep } = useWorkflowStore()
  const title = location.pathname.startsWith('/customers/')
    ? 'Customer Profile'
    : PAGE_TITLES[location.pathname] || 'RetainAI'

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(p => !p)} />
      <div
        className="transition-all duration-300"
        style={{ marginLeft: collapsed ? 72 : 240 }}
      >
        <Topbar title={title} />
        <WorkflowProgress currentStep={currentStep} />
        <main className="p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
