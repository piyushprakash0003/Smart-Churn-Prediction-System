import React, { useState } from 'react'
import { Card } from '../ui/Card'
import { Send, MessageSquare, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function FeedbackSystem({ feedback = [], onAddFeedback, onRemoveFeedback }) {
  const [feedbackText, setFeedbackText] = useState('')
  const [category, setCategory] = useState('suggestion')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!feedbackText.trim()) {
      toast.error('Please enter feedback')
      return
    }

    onAddFeedback({
      text: feedbackText,
      category,
    })
    setFeedbackText('')
    toast.success('Thank you for your feedback!')
  }

  return (
    <Card animate={false} className="p-6">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
        <MessageSquare size={20} />
        User Feedback & Suggestions
      </h2>

      {/* Feedback Form */}
      <form onSubmit={handleSubmit} className="mb-8 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
            Type
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
          >
            <option value="suggestion">💡 Suggestion</option>
            <option value="bug">🐛 Bug Report</option>
            <option value="improvement">📈 Improvement Idea</option>
            <option value="feature">✨ Feature Request</option>
            <option value="other">📝 Other</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
            Your Feedback
          </label>
          <textarea
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="Share your thoughts, ideas, or report issues..."
            rows={4}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white resize-none"
          />
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          <Send size={16} />
          Submit Feedback
        </button>
      </form>

      {/* Previous Feedback */}
      <div>
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
          Previous Feedback ({feedback.length})
        </h3>
        
        {feedback.length === 0 ? (
          <p className="text-slate-500 text-sm">No feedback yet. Share your thoughts above!</p>
        ) : (
          <div className="space-y-3">
            {feedback.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded">
                        {category === 'suggestion' && '💡 Suggestion'}
                        {category === 'bug' && '🐛 Bug'}
                        {category === 'improvement' && '📈 Improvement'}
                        {category === 'feature' && '✨ Feature'}
                        {category === 'other' && '📝 Other'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(item.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{item.text}</p>
                  </div>
                  <button
                    onClick={() => {
                      onRemoveFeedback(item.id)
                      toast.success('Feedback deleted')
                    }}
                    className="text-slate-400 hover:text-red-600 transition-colors p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
