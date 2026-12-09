import { Bell, Sun, Moon, Search, User, Shield, LogOut, Settings, ChevronDown } from 'lucide-react'
import { useThemeStore, useAuthStore } from '../../store'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { alertApi } from '../../services/api'
import { Badge, Spinner } from '../ui'
import { fmt } from '../../utils/helpers'
import { motion, AnimatePresence } from 'framer-motion'

export default function Topbar({ title, onMenuClick, isMobile }) {
  const { theme, toggleTheme } = useThemeStore()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [alerts, setAlerts] = useState([])
  const [loadingAlerts, setLoadingAlerts] = useState(false)

  const notificationsRef = useRef(null)
  const profileRef = useRef(null)
  const searchInputRef = useRef(null)

  // Sync search input with URL search param if on /customers
  const isCustomersPage = location.pathname === '/customers'
  const searchValue = isCustomersPage ? (searchParams.get('q') || '') : ''

  const handleSearchChange = (e) => {
    const val = e.target.value
    if (isCustomersPage) {
      setSearchParams(prev => {
        if (val) prev.set('q', val)
        else prev.delete('q')
        return prev
      })
    } else {
      // If not on customers page, navigate to customers page with search query
      navigate(`/customers?q=${encodeURIComponent(val)}`)
    }
  }

  // Handle Command+K / Ctrl+K keyboard shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const loadAlerts = async () => {
    setLoadingAlerts(true)
    try {
      const { data } = await alertApi.getUnread()
      setAlerts(data || [])
    } catch {
      setAlerts([])
    } finally {
      setLoadingAlerts(false)
    }
  }

  useEffect(() => {
    loadAlerts()
    const interval = setInterval(loadAlerts, 60000)
    return () => clearInterval(interval)
  }, [])

  // Handle click outside for dropdowns
  useEffect(() => {
    const onClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setNotificationsOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const openAlert = async (alert) => {
    try {
      await alertApi.markRead(alert.id)
      setAlerts((prev) => prev.filter((item) => item.id !== alert.id))
    } catch {}
    setNotificationsOpen(false)
    navigate(`/customers/${alert.customerId}`)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getRoleLabel = (role) => {
    if (role === 'ROLE_ADMIN') return 'Administrator'
    return 'Analytics User'
  }

  return (
    <header className="h-16 bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 flex items-center px-4 sm:px-6 gap-4 sticky top-0 z-30 justify-between">
      {/* Page Title / Mobile menu toggle */}
      <div className="flex items-center gap-3">
        {isMobile && (
          <button
            onClick={onMenuClick}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <Search size={18} />
          </button>
        )}
        <h1 className="text-lg font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-brand-600 dark:from-white dark:via-slate-200 dark:to-brand-400 bg-clip-text text-transparent hidden sm:block">
          {title}
        </h1>
      </div>

      {/* Global Live Search Bar */}
      <div className="flex-1 max-w-md mx-4 relative hidden md:block">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            ref={searchInputRef}
            type="text"
            className="w-full pl-10 pr-16 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition-all"
            placeholder="Search customers by name or ID... (⌘K)"
            value={searchValue}
            onChange={handleSearchChange}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[10px] text-slate-400 font-mono select-none pointer-events-none">
            <span>⌘</span><span>K</span>
          </div>
        </div>
      </div>

      {/* Action Buttons & Profile Dropdown */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all duration-200 hover:scale-105"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} className="text-amber-500" /> : <Moon size={18} />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setNotificationsOpen((prev) => !prev)}
            className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all duration-200 hover:scale-105"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {alerts.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {alerts.length > 9 ? '9+' : alerts.length}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notificationsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-[min(92vw,22rem)] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl overflow-hidden z-50 glass-card"
              >
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <p className="font-semibold text-slate-900 dark:text-white">Risk Alerts</p>
                  {alerts.length > 0 && (
                    <span className="text-xs bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">
                      {alerts.length} New
                    </span>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {loadingAlerts ? (
                    <div className="p-8 flex justify-center"><Spinner /></div>
                  ) : alerts.length === 0 ? (
                    <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                      <Shield className="mx-auto text-emerald-500 mb-2" size={24} />
                      <p className="font-medium">All stable</p>
                      <p className="text-xs text-slate-400 mt-0.5">No high-risk customer alerts.</p>
                    </div>
                  ) : (
                    alerts.slice(0, 5).map((alert) => (
                      <button
                        key={alert.id}
                        onClick={() => openAlert(alert)}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{alert.customerName}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{alert.message}</p>
                            <p className="text-[10px] text-slate-400 mt-1">{fmt.relativeTime(alert.createdAt)}</p>
                          </div>
                          <Badge variant={alert.riskLevel}>{alert.riskLevel}</Badge>
                        </div>
                      </button>
                    ))
                  )}
                </div>
                <button
                  onClick={() => { setNotificationsOpen(false); navigate('/alerts') }}
                  className="w-full px-4 py-3 text-sm font-semibold text-brand-600 dark:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800 border-t border-slate-100 dark:border-slate-800 text-center transition-colors block"
                >
                  View all alerts
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Dropdown */}
        {user && (
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
              aria-label="User Profile"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-brand-500/20">
                {user.fullName?.[0]?.toUpperCase() || 'U'}
              </div>
              <ChevronDown size={14} className={`text-slate-500 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''} hidden sm:block`} />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl overflow-hidden z-50 glass-card p-1.5"
                >
                  {/* User Profile Header */}
                  <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800/80">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.fullName}</p>
                    <p className="text-xs text-slate-400 truncate mb-2">{user.email}</p>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 border border-brand-200/20">
                      <Shield size={10} />
                      {getRoleLabel(user.role)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="py-1">
                    <button
                      onClick={() => { setProfileOpen(false); navigate('/settings') }}
                      className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <User size={16} />
                      My Profile
                    </button>
                    <button
                      onClick={() => { setProfileOpen(false); navigate('/settings') }}
                      className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <Settings size={16} />
                      Settings
                    </button>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-slate-100 dark:border-slate-800/80 pt-1">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </header>
  )
}
