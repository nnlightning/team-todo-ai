'use client'

import { useState } from 'react'
import { Task, TeamMember, Project, TaskStatus, TaskPriority } from '@/lib/types'
import { X, Loader2 } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

interface Props {
  projects: Project[]
  members: TeamMember[]
  defaultProjectId?: string
  defaultStatus?: TaskStatus
  onCreated: (task: Task) => void
  onClose: () => void
}

export default function CreateTaskModal({ projects, members, defaultProjectId, defaultStatus, onCreated, onClose }: Props) {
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

  const submit = () => {
    if (!form.title.trim()) return
    setSaving(true)
    const task: Task = {
      id: `task-${uuidv4().slice(0, 8)}`,
      projectId: form.projectId,
      title: form.title.trim(),
      description: form.description,
      status: form.status,
      priority: form.priority,
      assigneeId: form.assigneeId || undefined,
      dueDate: form.dueDate || undefined,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      subtasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    onCreated(task)
    onClose()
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

          <div className="space-y-3.5">
            <div>
              <label className="text-xs text-[#8888aa] mb-1 block">タイトル *</label>
              <input
                autoFocus
                className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && submit()}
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
        </div>
      </div>
    </div>
  )
}
