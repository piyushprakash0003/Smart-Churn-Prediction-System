import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Upload, Filter, TrendingUp, Users,
  Activity, History, Settings, LogOut, ChevronRight, Zap, BarChart3,
  Bell, Download, MessageCircle, Brain
} from 'lucide-react'
import { useAuthStore } from '../../store'
import { cn } from '../../utils/helpers'

const NAV = [
  { to: '/dashboard',      icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/customers',      icon: Users,           label: 'Customers' },
  { to: '/upload',         icon: Upload,          label: 'Upload Data' },
  { to: '/analysis',       icon: Filter,          label: 'Data Analysis' },
  { to: '/prediction',     icon: Brain,           label: 'Churn Prediction' },
  { to: '/results',        icon: TrendingUp,      label: 'Results' },
  { to: '/chatbot',        icon: MessageCircle,   label: 'AI Assistant' },
  { to: '/notifications',  icon: Bell,            label: 'Notifications' },
  { to: '/export',         icon: Download,        label: 'Export Center' },
  { to: '/analytics',      icon: BarChart3,       label: 'Advanced Analytics' },
  { to: '/high-risk',      icon: Users,           label: 'High-Risk' },
  { to: '/retention',      icon: Activity,        label: 'Retention' },
  { to: '/comparison',     icon: History,         label: 'Comparison' },
  { to: '/settings',       icon: Settings,        label: 'Settings' },
]

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-full bg-slate-900 dark:bg-slate-950 border-r border-slate-800 z-40 flex flex-col overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center flex-shrink-0">
          <Zap size={18} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-white font-bold text-base leading-tight">RetainAI</p>
              <p className="text-slate-400 text-xs">Retention Platform</p>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={onToggle}
          className="ml-auto p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors flex-shrink-0"
        >
          <motion.div animate={{ rotate: collapsed ? 0 : 180 }}>
            <ChevronRight size={16} />
          </motion.div>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
        {NAV.map((item) => {
          const { to, icon: Icon, label } = item
          return (
            <NavLink
              key={to} to={to}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group',
                isActive
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              )}
            >
              <Icon size={18} className="flex-shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                    className="text-sm font-medium whitespace-nowrap"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          )
        })}
      </nav>

      {/* User */}
      <div className="border-t border-slate-800 p-3 space-y-1">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-all"
        >
          <LogOut size={18} className="flex-shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-sm font-medium">Sign Out</motion.span>
            )}
          </AnimatePresence>
        </button>
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user.fullName?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold truncate">{user.fullName}</p>
              <p className="text-slate-400 text-xs truncate">{user.email}</p>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  )
}
