'use client'

import { useState } from 'react'
import { Task, TeamMember, TaskStatus, TaskPriority, Subtask } from '@/lib/types'
import { X, Wand2, Plus, Check, Trash2, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import { v4 as uuidv4 } from 'uuid'

interface Props {
  task: Task
  members: TeamMember[]
  onClose: () => void
  onUpdate: (task: Task) => void
  onDelete: (id: string) => void
}

const STATUS_OPTIONS: { value: TaskStatus; label: string; color: string }[] = [
  { value: 'todo', label: 'Todo', color: 'bg-slate-500' },
  { value: 'in_progress', label: '進行中', color: 'bg-blue-500' },
  { value: 'review', label: 'レビュー', color: 'bg-yellow-500' },
  { value: 'done', label: '完了', color: 'bg-green-500' },
]

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'urgent', label: '緊急' },
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
]

export default function TaskDetailModal({ task, members, onClose, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(task)
  const [genLoading, setGenLoading] = useState(false)

  const save = async (updates: Partial<Task>) => {
    const updated = { ...editing, ...updates }
    setEditing(updated)
    await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    })
    onUpdate(updated)
  }

  const generateSubtasks = async () => {
    setGenLoading(true)
    try {
      const res = await fetch('/api/ai/generate-subtasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: editing }),
      })
      const { subtasks } = await res.json()
      const newSubtasks: Subtask[] = subtasks.map((s: { title: string }) => ({
        id: `st-${uuidv4().slice(0, 6)}`,
        title: s.title,
        done: false,
      }))
      await save({ subtasks: [...editing.subtasks, ...newSubtasks] })
    } finally {
      setGenLoading(false)
    }
  }

  const toggleSubtask = async (id: string) => {
    const updated = editing.subtasks.map(s => s.id === id ? { ...s, done: !s.done } : s)
    await save({ subtasks: updated })
  }

  const deleteSubtask = async (id: string) => {
    await save({ subtasks: editing.subtasks.filter(s => s.id !== id) })
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#13132a] border border-[#2a2a50] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <input
              className="text-xl font-semibold bg-transparent border-none outline-none text-[#e8e8f0] flex-1 mr-4"
              value={editing.title}
              onChange={e => setEditing({ ...editing, title: e.target.value })}
              onBlur={() => save({ title: editing.title })}
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => { onDelete(task.id); onClose() }}
                className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 size={16} />
              </button>
              <button onClick={onClose} className="p-2 rounded-lg text-[#8888aa] hover:bg-[#2a2a50] transition-colors">
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="text-xs text-[#8888aa] mb-1.5 block">ステータス</label>
              <div className="flex gap-1.5 flex-wrap">
                {STATUS_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => save({ status: opt.value })}
                    className={clsx(
                      'text-xs px-2.5 py-1 rounded-full border transition-all',
                      editing.status === opt.value
                        ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                        : 'border-[#2a2a50] text-[#8888aa] hover:border-purple-500/50'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-[#8888aa] mb-1.5 block">優先度</label>
              <div className="flex gap-1.5 flex-wrap">
                {PRIORITY_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => save({ priority: opt.value })}
                    className={clsx(
                      'text-xs px-2.5 py-1 rounded-full border transition-all',
                      editing.priority === opt.value
                        ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                        : 'border-[#2a2a50] text-[#8888aa] hover:border-purple-500/50'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Assignee & Due Date */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="text-xs text-[#8888aa] mb-1.5 block">担当者</label>
              <select
                className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                value={editing.assigneeId || ''}
                onChange={e => save({ assigneeId: e.target.value || undefined })}
              >
                <option value="">未割り当て</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-[#8888aa] mb-1.5 block">期限日</label>
              <input
                type="date"
                className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500"
                value={editing.dueDate || ''}
                onChange={e => save({ dueDate: e.target.value || undefined })}
              />
            </div>
          </div>

          {/* Description */}
          <div className="mb-5">
            <label className="text-xs text-[#8888aa] mb-1.5 block">説明</label>
            <textarea
              className="w-full bg-[#1a1a35] border border-[#2a2a50] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] outline-none focus:border-purple-500 resize-none h-24"
              value={editing.description}
              onChange={e => setEditing({ ...editing, description: e.target.value })}
              onBlur={() => save({ description: editing.description })}
            />
          </div>

          {/* Subtasks */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-[#8888aa]">サブタスク ({editing.subtasks.filter(s => s.done).length}/{editing.subtasks.length})</label>
              <button
                onClick={generateSubtasks}
                disabled={genLoading}
                className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-purple-600/20 text-purple-300 border border-purple-600/30 hover:bg-purple-600/30 transition-colors disabled:opacity-50"
              >
                {genLoading ? <Loader2 size={11} className="animate-spin" /> : <Wand2 size={11} />}
                AIで生成
              </button>
            </div>
            <div className="space-y-1.5">
              {editing.subtasks.map(st => (
                <div key={st.id} className="flex items-center gap-2 group">
                  <button
                    onClick={() => toggleSubtask(st.id)}
                    className={clsx(
                      'w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-all',
                      st.done ? 'bg-purple-500 border-purple-500' : 'border-[#3a3a60] hover:border-purple-500'
                    )}
                  >
                    {st.done && <Check size={10} className="text-white" />}
                  </button>
                  <span className={clsx('text-sm flex-1', st.done ? 'line-through text-[#5a5a7a]' : 'text-[#c8c8e0]')}>{st.title}</span>
                  <button
                    onClick={() => deleteSubtask(st.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#5a5a7a] hover:text-red-400 transition-all"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
