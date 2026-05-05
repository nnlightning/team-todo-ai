'use client'

import { useState, useRef, useEffect } from 'react'
import { AIChatMessage } from '@/lib/types'
import { Send, Loader2, Bot, Sparkles, FileText, Zap, X } from 'lucide-react'
import clsx from 'clsx'

interface Props {
  projectId?: string
  onClose: () => void
  onStandupGenerated: (report: string) => void
  onPrioritize: () => void
}

function renderMarkdown(text: string): string {
  return text
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code style="background:#2a2a50;padding:1px 4px;border-radius:3px">$1</code>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '<br/>')
}

const QUICK_PROMPTS = [
  { icon: '📊', label: '今日の優先タスクは？' },
  { icon: '👥', label: 'チームの作業状況は？' },
  { icon: '⚠️', label: '期限が近いタスクは？' },
  { icon: '💡', label: 'ボトルネックを教えて' },
]

export default function AIAssistant({ projectId, onClose, onStandupGenerated, onPrioritize }: Props) {
  const [messages, setMessages] = useState<AIChatMessage[]>([
    { role: 'assistant', content: 'こんにちは！チームのプロジェクト管理をお手伝いします。タスクの作成、優先度の確認、スタンドアップレポートの生成などができます。何でも聞いてください！' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [standupLoading, setStandupLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text?: string) => {
    const content = text || input.trim()
    if (!content || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content }])
    setLoading(true)

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content }],
          projectId,
        }),
      })

      if (!res.body) throw new Error('No response body')
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let assistantText = ''

      setMessages(prev => [...prev, { role: 'assistant', content: '' }])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        assistantText += decoder.decode(value, { stream: true })
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'assistant', content: assistantText }
          return updated
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const generateStandup = async () => {
    setStandupLoading(true)
    try {
      const res = await fetch('/api/ai/standup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })
      const { report } = await res.json()
      onStandupGenerated(report)
    } finally {
      setStandupLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#0d0d1a] border-l border-[#2a2a50]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a50] bg-[#13132a]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
            <Sparkles size={14} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#e8e8f0]">AI アシスタント</p>
            <p className="text-xs text-purple-400">Claude Sonnet</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg text-[#8888aa] hover:bg-[#2a2a50] transition-colors">
          <X size={14} />
        </button>
      </div>

      {/* Action buttons */}
      <div className="px-3 py-2.5 border-b border-[#2a2a50] flex gap-2">
        <button
          onClick={generateStandup}
          disabled={standupLoading}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#1a1a35] border border-[#2a2a50] text-xs text-[#c8c8e0] hover:border-purple-500/50 hover:bg-purple-500/10 transition-all disabled:opacity-50"
        >
          {standupLoading ? <Loader2 size={11} className="animate-spin" /> : <FileText size={11} />}
          スタンドアップ
        </button>
        <button
          onClick={onPrioritize}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#1a1a35] border border-[#2a2a50] text-xs text-[#c8c8e0] hover:border-purple-500/50 hover:bg-purple-500/10 transition-all"
        >
          <Zap size={11} />
          AI優先度分析
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={clsx('flex gap-2.5', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
            {msg.role === 'assistant' && (
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                <Bot size={12} className="text-white" />
              </div>
            )}
            <div className={clsx(
              'rounded-xl px-3.5 py-2.5 max-w-[85%] text-sm leading-relaxed',
              msg.role === 'user'
                ? 'bg-purple-600 text-white rounded-tr-sm'
                : 'bg-[#1a1a35] text-[#e8e8f0] rounded-tl-sm border border-[#2a2a50] prose-dark'
            )}>
              {msg.role === 'assistant'
                ? <div dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                : msg.content
              }
              {msg.role === 'assistant' && msg.content === '' && loading && (
                <div className="flex gap-1 py-1">
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div className="px-3 pb-2 grid grid-cols-2 gap-1.5">
          {QUICK_PROMPTS.map(p => (
            <button
              key={p.label}
              onClick={() => sendMessage(p.label)}
              className="text-left text-xs p-2 rounded-lg bg-[#1a1a35] border border-[#2a2a50] text-[#8888aa] hover:border-purple-500/50 hover:text-purple-300 transition-all"
            >
              <span className="mr-1">{p.icon}</span>{p.label}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t border-[#2a2a50]">
        <div className="flex gap-2 bg-[#1a1a35] border border-[#2a2a50] rounded-xl px-3 py-2 focus-within:border-purple-500 transition-colors">
          <input
            className="flex-1 bg-transparent text-sm text-[#e8e8f0] outline-none placeholder-[#5a5a7a]"
            placeholder="AIに聞く..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="text-purple-400 hover:text-purple-300 disabled:opacity-40 transition-colors"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  )
}
