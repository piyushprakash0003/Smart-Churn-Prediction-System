import React, { useState } from 'react'
import { Card } from '../ui/Card'
import { Plus, Trash2, Settings } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function CustomColumnForm({ customColumns = [], onAddColumn, onRemoveColumn }) {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    type: 'numeric',
    description: '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast.error('Please enter column name')
      return
    }

    onAddColumn({
      id: Date.now(),
      name: formData.name,
      type: formData.type,
      description: formData.description,
      createdAt: new Date().toISOString(),
    })

    setFormData({ name: '', type: 'numeric', description: '' })
    setShowForm(false)
    toast.success('Custom column added!')
  }

  const suggestedColumns = [
    { name: 'engagement_score', type: 'numeric', desc: 'Customer engagement level (0-100)' },
    { name: 'loyalty_level', type: 'categorical', desc: 'Customer loyalty tier' },
    { name: 'last_login', type: 'numeric', desc: 'Days since last login' },
    { name: 'support_tickets', type: 'numeric', desc: 'Number of support tickets' },
    { name: 'nps_score', type: 'numeric', desc: 'Net Promoter Score' },
    { name: 'usage_frequency', type: 'numeric', desc: 'Times used per month' },
  ]

  const addSuggestedColumn = (col) => {
    onAddColumn({
      id: Date.now(),
      name: col.name,
      type: col.type,
      description: col.desc,
      createdAt: new Date().toISOString(),
    })
    toast.success(`Added ${col.name}!`)
  }

  return (
    <Card animate={false} className="p-6">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
        <Settings size={20} />
        Custom Columns
      </h2>

      {/* Add Custom Column Form */}
      {showForm ? (
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              Column Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., engagement_score"
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                Data Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
              >
                <option value="numeric">Numeric</option>
                <option value="categorical">Categorical</option>
                <option value="date">Date</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              Description (Optional)
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What does this column represent?"
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Add Column
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full mb-6 flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <Plus size={18} />
          <span className="font-medium">Add Custom Column</span>
        </button>
      )}

      {/* Current Custom Columns */}
      {customColumns.length > 0 && (
        <div className="mb-8">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Your Columns ({customColumns.length})</h3>
          <div className="space-y-2">
            {customColumns.map((col) => (
              <motion.div
                key={col.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-3 bg-slate-100 dark:bg-slate-800 rounded-lg"
              >
                <div className="flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">{col.name}</p>
                  {col.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-400">{col.description}</p>
                  )}
                  <p className="text-xs text-slate-500 mt-1">Type: {col.type}</p>
                </div>
                <button
                  onClick={() => {
                    onRemoveColumn(col.id)
                    toast.success('Column removed')
                  }}
                  className="text-slate-400 hover:text-red-600 transition-colors p-2"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Columns */}
      <div>
        <h3 className="font-semibold text-slate-900 dark:text-white mb-3">💡 Suggested Features</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
          Adding these columns can improve model accuracy:
        </p>
        <div className="space-y-2">
          {suggestedColumns.map((col) => (
            <div
              key={col.name}
              className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg"
            >
              <div>
                <p className="font-medium text-blue-900 dark:text-blue-100">{col.name}</p>
                <p className="text-xs text-blue-800 dark:text-blue-200">{col.desc}</p>
              </div>
              <button
                onClick={() => addSuggestedColumn(col)}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors"
              >
                Add
              </button>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
