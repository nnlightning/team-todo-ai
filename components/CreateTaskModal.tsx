'use client'

import { useState } from 'react'
import { Task, TeamMember, Project, TaskStatus, TaskPriority } from '@/lib/types'
import { X, Wand2, Loader2, Sparkles } from 'lucide-react'
import clsx from 'clsx'

interface Props {
  projects: Project[]
  members: TeamMember[]
  defaultProjectId?: string
  defaultStatus?: TaskStatus
  onCreated: (task: Task) => void
  onClose: () => void
}

export default function CreateTaskModal({ projects, members, defaultProjectId, defaultStatus, onCreated, onClose }: Props) {
  const [mode, setMode] = useState<'manual' | 'ai'>('ai')
  const [aiInput, setAiInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
    status: defaultStatus || 'todo' as TaskStatus,
    assigneeId: '',
    dueDate: '',
    tags: '',
    projectId: defaultProjectId || projects[0]?.id || '',
  })
  const [saving, setSaving] = useState(false)

  const parseWithAI = async () => {
    if (!aiInput.trim()) return
    setAiLoading(true)
    try {
      const res = await fetch('/api/ai/parse-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: aiInput }),
      })
      const data = await res.json()
      setForm(prev => ({
        ...prev,
        title: data.title || prev.title,
        description: data.description || prev.description,
        priority: data.priority || prev.priority,
        dueDate: data.dueDate || prev.dueDate,
        assigneeId: data.assigneeId || prev.assigneeId,
        tags: Array.isArray(data.tags) ? data.tags.join(', ') : prev.tags,
      }))
      setMode('manual')
    } finally {
      setAiLoading(false)
    }
  }

  const submit = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    try {
      const body = {
        ...form,
        assigneeId: form.assigneeId || undefined,
        dueDate: form.dueDate || undefined,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      }
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const task = await res.json()
      onCreated(task)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#13132a] border border-[#2a2a50] rounded-2xl w-full max-w-lg shadow-2xl animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-[#e8e8f0]">新しいタスク</h2>
            <button onClick={onClose} className="p-2 rounded-lg text-[#8888aa] hover:bg-[#2a2a50]">
              <X size={16} />
            </button>
          </div>

          {/* Mode toggle */}
          <div className="flex gap-1 mb-5 bg-[#0d0d1a] rounded-lg p-1">
            <button
              onClick={() => setMode('ai')}
              className={clsx('flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-sm transition-all',
                mode === 'ai' ? 'bg-purple-600 text-white' : 'text-[#8888aa] hover:text-[#e8e8f0]')}
            >
              <Sparkles size={13} /> AIで作成
            </button>
            <button
              onClick={() => setMode('manual')}
              className={clsx('flex-1 py-1.5 rounded-md text-sm transition-all',
                mode === 'manual' ? 'bg-[#2a2a50] text-[#e8e8f0]' : 'text-[#8888aa] hover:text-[#e8e8f0]')}
            >
              手動で入力
            </button>
          </div>

          {mode === 'ai' && (
            <div className="mb-4">
              <label className="text-xs text-[#8888aa] mb-1.5 block">タスクを自然言語で入力</label>
              <textarea
                className="w-full bg-[#1a1a35] border border-purple-600/40 rounded-xl px-4 py-3 text-sm text-[#e8e8f0] outline-none focus:border-purple-500 resize-none h-24 placeholder-[#5a5a7a]"
                placeholder="例: ログイン画面のバグを修正。Aliceに割り当て、高優先度、今週金曜まで"
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && e.metaKey && parseWithAI()}
              />
              <button
                onClick={parseWithAI}
                disabled={aiLoading || !aiInput.trim()}
                className="mt-2 w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-medium hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 transition-all"
              >
                {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                AIで解析
              </button>
            </div>
          )}

          {mode === 'manual' && (
            <div className="space-y-3.5">
              <div>
                <label className="text-xs text-[#8888aa] mb-1 block">タイトル *</label>
                <input
                  autoFocus
                  className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="タスクのタイトル"
                />
              </div>
              <div>
                <label className="text-xs text-[#8888aa] mb-1 block">説明</label>
                <textarea
                  className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500 resize-none h-20"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="詳細説明"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#8888aa] mb-1 block">優先度</label>
                  <select className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                    value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as TaskPriority })}>
                    <option value="urgent">緊急</option>
                    <option value="high">高</option>
                    <option value="medium">中</option>
                    <option value="low">低</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#8888aa] mb-1 block">ステータス</label>
                  <select className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                    value={form.status} onChange={e => setForm({ ...form, status: e.target.value as TaskStatus })}>
                    <option value="todo">Todo</option>
                    <option value="in_progress">進行中</option>
                    <option value="review">レビュー</option>
                    <option value="done">完了</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#8888aa] mb-1 block">担当者</label>
                  <select className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                    value={form.assigneeId} onChange={e => setForm({ ...form, assigneeId: e.target.value })}>
                    <option value="">未割り当て</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#8888aa] mb-1 block">期限日</label>
                  <input type="date" className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                    value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#8888aa] mb-1 block">タグ (カンマ区切り)</label>
                <input className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                  value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="UI, バグ修正, ..." />
              </div>
              <div>
                <label className="text-xs text-[#8888aa] mb-1 block">プロジェクト</label>
                <select className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                  value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })}>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              <button
                onClick={submit}
                disabled={saving || !form.title.trim()}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-medium hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {saving && <Loader2 size={14} className="animate-spin" />}
                タスクを作成
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
