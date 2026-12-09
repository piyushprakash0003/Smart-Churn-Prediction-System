import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import { useAuthStore, useThemeStore } from './store'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import UploadPage from './pages/UploadPage'
import AnalysisPage from './pages/AnalysisPage'
import ResultsPage from './pages/ResultsPage'
import HighRiskPage from './pages/HighRiskPage'
import RetentionPage from './pages/RetentionPage'
import ComparisonPage from './pages/ComparisonPage'
import SettingsPage from './pages/SettingsPage'
import AdvancedAnalyticsPage from './pages/AdvancedAnalyticsPage'
import CustomersPage from './pages/CustomersPage'
import CustomerDetailPage from './pages/CustomerDetailPage'
import PredictionPage from './pages/PredictionPage'
import NotificationPage from './pages/NotificationPage'
import ExportPage from './pages/ExportPage'
import ChatbotPage from './pages/ChatbotPage'

function PrivateRoute({ children }) {
  const { isAuthenticated, hasHydrated } = useAuthStore()
  if (!hasHydrated) {
    return <div className="min-h-screen bg-slate-50 dark:bg-slate-950" />
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  const { init, theme } = useThemeStore()
  useEffect(() => { init() }, [init])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'dark:bg-slate-800 dark:text-white text-sm font-medium',
          duration: 3500,
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"    element={<DashboardPage />} />
          <Route path="customers"    element={<CustomersPage />} />
          <Route path="customers/:id" element={<CustomerDetailPage />} />
          <Route path="upload"       element={<UploadPage />} />
          <Route path="analysis"     element={<AnalysisPage />} />
          <Route path="prediction"   element={<PredictionPage />} />
          <Route path="results"      element={<ResultsPage />} />
          <Route path="chatbot"      element={<ChatbotPage />} />
          <Route path="notifications" element={<NotificationPage />} />
          <Route path="export"       element={<ExportPage />} />
          <Route path="high-risk"    element={<HighRiskPage />} />
          <Route path="retention"    element={<RetentionPage />} />
          <Route path="comparison"   element={<ComparisonPage />} />
          <Route path="analytics"    element={<AdvancedAnalyticsPage />} />
          <Route path="settings"     element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
