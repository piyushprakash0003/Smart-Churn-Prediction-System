import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles, RefreshCw } from 'lucide-react'
import { chatbotApi } from '../services/api'
import { Button } from '../components/ui'
import { Card } from '../components/ui/Card'
import { fmt } from '../utils/helpers'

const SUGGESTIONS = [
  'Why are customers churning?',
  'Show me high-risk customer patterns',
  'How can I reduce churn rate?',
  'What retention strategies work best?',
  'Which contract type has highest churn?',
]

export default function ChatbotPage() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi! I'm your AI retention analyst. Ask me about churn risk, high-risk customers, and what actions your team should take next.",
    time: new Date()
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg) return
    setInput('')
    setMessages(p => [...p, { role: 'user', content: msg, time: new Date() }])
    setLoading(true)
    try {
      const history = [...messages, { role: 'user', content: msg }].map(item => ({
        role: item.role,
        content: item.content,
      }))
      const { data } = await chatbotApi.sendMessage({ message: msg, history })
      setMessages(p => [...p, { role: 'assistant', content: data.reply, sources: data.sources, time: new Date() }])
    } catch {
      setMessages(p => [...p, { role: 'assistant', content: 'Sorry, I encountered an error while talking to the assistant.', time: new Date() }])
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: "Chat cleared. How can I help you?", time: new Date() }])
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto">
      <Card animate={false} className="flex flex-col flex-1 p-0 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
              <Sparkles size={16} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white text-sm">RetainAI Chatbot</p>
              <p className="text-xs text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Powered by Groq + RAG
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={clearChat}><RefreshCw size={14} /> Clear</Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'assistant'
                    ? 'bg-gradient-to-br from-brand-500 to-purple-600'
                    : 'bg-slate-200 dark:bg-slate-700'
                }`}>
                  {msg.role === 'assistant' ? <Bot size={14} className="text-white" /> : <User size={14} className="text-slate-600 dark:text-slate-300" />}
                </div>
                <div className={`max-w-[75%] space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#7F77DD] text-white rounded-tr-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-sm'
                  }`}>
                    {msg.content}
                  </div>
                  <p className="text-xs text-slate-400 px-1">{fmt.time(msg.time)}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
                <Bot size={14} className="text-white" />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-slate-100 dark:bg-slate-800 flex items-center gap-1.5">
                {[0, 1, 2].map(i => (
                  <span key={i} className="typing-dot w-2 h-2 rounded-full bg-slate-400" style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        <div className="px-6 py-2 flex gap-2 overflow-x-auto">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              onClick={() => sendMessage(s)}
              className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-brand-400 hover:text-brand-600 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800">
          <form onSubmit={(e) => { e.preventDefault(); sendMessage() }} className="flex gap-3">
            <textarea
              className="input flex-1 min-h-14 max-h-36"
              placeholder="Ask about churn patterns, retention strategies..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendMessage()
                }
              }}
              disabled={loading}
            />
            <Button type="submit" loading={loading} disabled={!input.trim()}>
              <Send size={16} />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  )
}
