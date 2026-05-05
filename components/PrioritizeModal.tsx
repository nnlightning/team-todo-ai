'use client'

import { useState, useEffect } from 'react'
import { Task, TaskPriority } from '@/lib/types'
import { X, Zap, Loader2, Check, ArrowRight } from 'lucide-react'
import clsx from 'clsx'

interface Recommendation {
  id: string
  suggestedPriority: TaskPriority
  reason: string
}

interface Props {
  tasks: Task[]
  onApply: (updates: { id: string; priority: TaskPriority }[]) => void
  onClose: () => void
}

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  urgent: 'text-red-400 bg-red-500/10',
  high: 'text-orange-400 bg-orange-500/10',
  medium: 'text-yellow-400 bg-yellow-500/10',
  low: 'text-green-400 bg-green-500/10',
}

export default function PrioritizeModal({ tasks, onApply, onClose }: Props) {
  const [loading, setLoading] = useState(true)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [summary, setSummary] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  useEffect(() => {
    const run = async () => {
      const res = await fetch('/api/ai/prioritize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: tasks.filter(t => t.status !== 'done') }),
      })
      const data = await res.json()
      setRecommendations(data.recommendations || [])
      setSummary(data.summary || '')
      setSelected(new Set(data.recommendations?.map((r: Recommendation) => r.id) || []))
      setLoading(false)
    }
    run()
  }, [])

  const applySelected = () => {
    const updates = recommendations
      .filter(r => selected.has(r.id))
      .map(r => ({ id: r.id, priority: r.suggestedPriority }))
    onApply(updates)
    onClose()
  }

  const getTask = (id: string) => tasks.find(t => t.id === id)

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#13132a] border border-purple-600/30 rounded-2xl w-full max-w-xl max-h-[80vh] flex flex-col shadow-2xl ai-glow animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2a50]">
          <div className="flex items-center gap-2">
            <Zap size={16} className="text-purple-400" />
            <h2 className="text-base font-semibold text-[#e8e8f0]">AI優先度分析</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[#8888aa] hover:bg-[#2a2a50]">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 size={28} className="text-purple-400 animate-spin" />
              <p className="text-sm text-[#8888aa]">AIがタスクを分析中...</p>
            </div>
          ) : (
            <>
              {summary && (
                <div className="mb-4 p-3.5 rounded-xl bg-purple-600/10 border border-purple-600/20 text-sm text-[#c8c8e0]">
                  {summary}
                </div>
              )}
              <div className="space-y-2">
                {recommendations.map(rec => {
                  const task = getTask(rec.id)
                  if (!task) return null
                  const changed = task.priority !== rec.suggestedPriority
                  return (
                    <div
                      key={rec.id}
                      onClick={() => setSelected(prev => {
                        const next = new Set(prev)
                        next.has(rec.id) ? next.delete(rec.id) : next.add(rec.id)
                        return next
                      })}
                      className={clsx(
                        'flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all',
                        selected.has(rec.id) ? 'border-purple-500/50 bg-purple-500/5' : 'border-[#2a2a50] bg-[#1a1a35] opacity-60'
                      )}
                    >
                      <div className={clsx('w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-all',
                        selected.has(rec.id) ? 'bg-purple-500 border-purple-500' : 'border-[#3a3a60]')}>
                        {selected.has(rec.id) && <Check size={10} className="text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#e8e8f0] truncate">{task.title}</p>
                        {changed && (
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className={clsx('text-xs px-1.5 py-0.5 rounded-full', PRIORITY_COLORS[task.priority])}>
                              {task.priority}
                            </span>
                            <ArrowRight size={11} className="text-[#5a5a7a]" />
                            <span className={clsx('text-xs px-1.5 py-0.5 rounded-full font-medium', PRIORITY_COLORS[rec.suggestedPriority])}>
                              {rec.suggestedPriority}
                            </span>
                          </div>
                        )}
                        <p className="text-xs text-[#8888aa] mt-1">{rec.reason}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {!loading && (
          <div className="px-5 py-4 border-t border-[#2a2a50] flex gap-3">
            <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-[#2a2a50] text-sm text-[#8888aa] hover:bg-[#2a2a50] transition-colors">
              キャンセル
            </button>
            <button
              onClick={applySelected}
              disabled={selected.size === 0}
              className="flex-1 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-medium hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 transition-all"
            >
              {selected.size}件を適用
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
