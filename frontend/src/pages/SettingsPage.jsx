import React, { useState, useEffect } from 'react'
import { Card } from '../components/ui/Card'
import { User, Bell, Lock, LogOut, Save, History, BarChart3, Database, Trash2, Calendar, FileText, Settings, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { datasetApi } from '../services/api'
import { useAuthStore } from '../store'
import { motion } from 'framer-motion'

export default function SettingsPage() {
  const { user, logout } = useAuthStore()
  const [activeTab, setActiveTab] = useState('profile')
  const [datasets, setDatasets] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [profile, setProfile] = useState({
    name: user?.fullName || 'Admin User',
    email: user?.email || 'admin@retainai.com',
    company: 'RetainAI Corp',
    phone: '+1 (555) 123-4567',
  })

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    weeklyReport: true,
    newChurnDetected: true,
    campaignResults: false,
  })

  const [editMode, setEditMode] = useState(false)
  const [tempProfile, setTempProfile] = useState(profile)

  // Fetch upload history
  const fetchHistory = async () => {
    setLoadingHistory(true)
    try {
      const response = await datasetApi.getMyDatasets()
      setDatasets(response.data || [])
    } catch (error) {
      console.error("Failed to fetch upload history:", error)
    } finally {
      setLoadingHistory(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  const handleDeleteDataset = async (id) => {
    if (!window.confirm("Are you sure you want to delete this dataset from your history?")) return
    try {
      await datasetApi.deleteDataset(id)
      toast.success('Dataset deleted successfully')
      fetchHistory()
    } catch (error) {
      toast.error('Failed to delete dataset')
    }
  }

  const handleSaveProfile = () => {
    setProfile(tempProfile)
    setEditMode(false)
    toast.success('Profile updated successfully')
  }

  const handleNotificationChange = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }))
    toast.success('Notification settings updated')
  }

  // Calculate statistics
  const totalDatasets = datasets.length
  const totalRecordsAnalyzed = datasets.reduce((sum, d) => sum + (d.rowCount || d.totalRecords || 0), 0)
  const autoCleanedCount = datasets.filter(d => d.autoCleaned).length

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings & Profile</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Manage your account stats, analysis history, preferences, and security settings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="p-4 space-y-2 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-slate-800">
            {[
              { id: 'profile', label: 'Profile & Statistics', icon: User },
              { id: 'history', label: 'Analysis History', icon: History },
              { id: 'notifications', label: 'Notifications', icon: Bell },
              { id: 'security', label: 'Security & Auth', icon: Lock },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full px-4 py-3 flex items-center gap-3 rounded-xl text-left font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* User Stats Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-gradient-to-br from-brand-500/10 to-indigo-500/10 border border-brand-500/20">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-brand-500 rounded-xl text-white">
                      <Database size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Uploads</p>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{totalDatasets}</h3>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-500 rounded-xl text-white">
                      <BarChart3 size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Rows Processed</p>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{totalRecordsAnalyzed.toLocaleString()}</h3>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-amber-50 rounded-xl text-amber-600 dark:bg-amber-950/20 dark:text-amber-400">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Cleaned Datasets</p>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{autoCleanedCount}</h3>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Profile Details */}
              <Card>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Profile Information
                    </h2>
                    {!editMode && (
                      <button
                        onClick={() => {
                          setEditMode(true)
                          setTempProfile(profile)
                        }}
                        className="text-brand-600 hover:text-brand-700 font-medium text-sm border border-brand-200 dark:border-brand-800 px-3 py-1.5 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-950/20 transition-all"
                      >
                        Edit Details
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { label: 'Full Name', key: 'name' },
                      { label: 'Email Address', key: 'email' },
                      { label: 'Company Name', key: 'company' },
                      { label: 'Phone Number', key: 'phone' },
                    ].map(field => (
                      <div key={field.key} className="space-y-1">
                        <label className="block text-sm font-medium text-slate-500 dark:text-slate-400">
                          {field.label}
                        </label>
                        {editMode ? (
                          <input
                            type="text"
                            value={tempProfile[field.key]}
                            onChange={(e) =>
                              setTempProfile({ ...tempProfile, [field.key]: e.target.value })
                            }
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                          />
                        ) : (
                          <p className="text-base font-semibold text-slate-900 dark:text-white">{profile[field.key]}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  {editMode && (
                    <div className="flex gap-3 pt-6 border-t border-slate-200 dark:border-slate-800 mt-6">
                      <button
                        onClick={handleSaveProfile}
                        className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                      >
                        <Save size={18} />
                        Save Changes
                      </button>
                      <button
                        onClick={() => setEditMode(false)}
                        className="px-6 py-2 border border-slate-300 dark:border-slate-700 rounded-lg font-medium text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'history' && (
            <Card>
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Analysis & Upload History</h2>
                  <button onClick={fetchHistory} className="text-sm font-semibold text-brand-600 hover:underline">
                    Refresh History
                  </button>
                </div>

                {loadingHistory ? (
                  <div className="text-center py-12">
                    <p className="text-slate-500">Loading analysis history...</p>
                  </div>
                ) : datasets.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    <FileText className="mx-auto text-slate-400 mb-3" size={32} />
                    <p className="font-semibold text-slate-600 dark:text-slate-400">No Uploads Found</p>
                    <p className="text-xs text-slate-500 mt-1">Upload a customer CSV file to start building your history.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 text-xs uppercase font-semibold">
                          <th className="pb-3 font-semibold">Dataset Name</th>
                          <th className="pb-3 font-semibold">Rows</th>
                          <th className="pb-3 font-semibold">Columns</th>
                          <th className="pb-3 font-semibold">Auto-Cleaned</th>
                          <th className="pb-3 font-semibold">Uploaded At</th>
                          <th className="pb-3 font-semibold text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {datasets.map((d) => (
                          <tr key={d.id} className="text-slate-700 dark:text-slate-300 text-sm hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                            <td className="py-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                              <FileText size={16} className="text-slate-400" />
                              {d.fileName}
                            </td>
                            <td className="py-4">{d.rowCount || d.totalRecords || 0}</td>
                            <td className="py-4">{d.columnCount || 5}</td>
                            <td className="py-4">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                d.autoCleaned 
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              }`}>
                                {d.autoCleaned ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td className="py-4 text-xs text-slate-500">
                              <div className="flex items-center gap-1.5">
                                <Calendar size={12} />
                                {new Date(d.uploadedAt || d.createdAt).toLocaleDateString()}
                              </div>
                            </td>
                            <td className="py-4 text-right">
                              <button
                                onClick={() => handleDeleteDataset(d.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                                title="Delete dataset"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card animate={false}>
              <div className="p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                  Notification Preferences
                </h2>

                <div className="space-y-4">
                  {[
                    { key: 'emailAlerts', label: 'Email Alerts', desc: 'Receive critical alerts via email' },
                    { key: 'weeklyReport', label: 'Weekly Report', desc: 'Get weekly summary reports' },
                    { key: 'newChurnDetected', label: 'New Churn Detected', desc: 'Alert when new churn risk detected' },
                    { key: 'campaignResults', label: 'Campaign Results', desc: 'Notification about campaign performance' },
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/20 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{item.label}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications[item.key]}
                          onChange={() => handleNotificationChange(item.key)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card animate={false}>
              <div className="p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                  Security Settings
                </h2>

                <div className="space-y-4">
                  <button className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 rounded-xl text-left font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all flex items-center gap-2">
                    <Lock size={18} />
                    Change Account Password
                  </button>
                  <button
                    onClick={() => {
                      logout()
                      toast.success("Signed out successfully")
                    }}
                    className="w-full px-4 py-3 border border-red-200 dark:border-red-900/30 rounded-xl text-left font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all flex items-center gap-2"
                  >
                    <LogOut size={18} />
                    Sign Out of RetainAI
                  </button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
