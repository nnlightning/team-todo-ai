'use client'

import { useEffect, useState, useCallback } from 'react'
import { Task, Project, TeamMember, TaskStatus, TaskPriority } from '@/lib/types'
import KanbanBoard from '@/components/KanbanBoard'
import AIAssistant from '@/components/AIAssistant'
import CreateTaskModal from '@/components/CreateTaskModal'
import TaskDetailModal from '@/components/TaskDetailModal'
import StandupModal from '@/components/StandupModal'
import PrioritizeModal from '@/components/PrioritizeModal'
import { Plus, Sparkles, ChevronDown, LayoutGrid, List, Users, Search, X } from 'lucide-react'
import clsx from 'clsx'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  const [showAI, setShowAI] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [createStatus, setCreateStatus] = useState<TaskStatus>('todo')
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [standupReport, setStandupReport] = useState<string | null>(null)
  const [showPrioritize, setShowPrioritize] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [view, setView] = useState<'kanban' | 'list'>('kanban')

  const loadData = useCallback(async () => {
    const [projRes, taskRes] = await Promise.all([
      fetch('/api/projects'),
      fetch('/api/tasks'),
    ])
    const { projects: ps, members: ms } = await projRes.json()
    const ts = await taskRes.json()
    setProjects(ps)
    setMembers(ms)
    setTasks(ts)
    if (ps.length > 0 && !activeProject) setActiveProject(ps[0])
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const filteredTasks = tasks.filter(t => {
    const matchProject = !activeProject || t.projectId === activeProject.id
    const matchSearch = !searchQuery || t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchProject && matchSearch
  })

  const handleTaskMove = async (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t))
    await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: taskId, status: newStatus }),
    })
  }

  const handleTaskUpdate = (updated: Task) => {
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t))
    setSelectedTask(updated)
  }

  const handleTaskDelete = async (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
    await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' })
  }

  const handleTaskCreated = (task: Task) => {
    setTasks(prev => [...prev, task])
  }

  const handleApplyPriorities = async (updates: { id: string; priority: TaskPriority }[]) => {
    for (const u of updates) {
      await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(u),
      })
    }
    setTasks(prev => prev.map(t => {
      const u = updates.find(x => x.id === t.id)
      return u ? { ...t, priority: u.priority } : t
    }))
  }

  const stats = {
    total: filteredTasks.length,
    todo: filteredTasks.filter(t => t.status === 'todo').length,
    inProgress: filteredTasks.filter(t => t.status === 'in_progress').length,
    done: filteredTasks.filter(t => t.status === 'done').length,
    urgent: filteredTasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length,
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d0d1a]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center animate-pulse">
            <Sparkles size={20} className="text-white" />
          </div>
          <p className="text-[#8888aa] text-sm">読み込み中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0d0d1a] flex flex-col">
      {/* Header */}
      <header className="bg-[#13132a] border-b border-[#2a2a50] px-5 py-3 flex items-center gap-4 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <h1 className="text-base font-bold text-[#e8e8f0]">TeamAI</h1>
        </div>

        {/* Project selector */}
        <div className="flex items-center gap-1 ml-2">
          {projects.map(p => (
            <button
              key={p.id}
              onClick={() => setActiveProject(p)}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all',
                activeProject?.id === p.id
                  ? 'bg-[#2a2a50] text-[#e8e8f0]'
                  : 'text-[#8888aa] hover:text-[#e8e8f0] hover:bg-[#1a1a35]'
              )}
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
              {p.name}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5a5a7a]" />
          <input
            className="bg-[#1a1a35] border border-[#2a2a50] rounded-lg pl-8 pr-4 py-1.5 text-sm text-[#e8e8f0] outline-none focus:border-purple-500 w-48 placeholder-[#5a5a7a] transition-all focus:w-64"
            placeholder="検索..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#5a5a7a] hover:text-[#8888aa]">
              <X size={12} />
            </button>
          )}
        </div>

        {/* View toggle */}
        <div className="flex gap-1 bg-[#1a1a35] rounded-lg p-1">
          <button onClick={() => setView('kanban')} className={clsx('p-1.5 rounded-md transition-all', view === 'kanban' ? 'bg-[#2a2a50] text-purple-300' : 'text-[#5a5a7a] hover:text-[#8888aa]')}>
            <LayoutGrid size={14} />
          </button>
          <button onClick={() => setView('list')} className={clsx('p-1.5 rounded-md transition-all', view === 'list' ? 'bg-[#2a2a50] text-purple-300' : 'text-[#5a5a7a] hover:text-[#8888aa]')}>
            <List size={14} />
          </button>
        </div>

        {/* Add task */}
        <button
          onClick={() => { setCreateStatus('todo'); setShowCreate(true) }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-medium hover:from-purple-700 hover:to-indigo-700 transition-all"
        >
          <Plus size={14} />
          新規タスク
        </button>

        {/* AI toggle */}
        <button
          onClick={() => setShowAI(!showAI)}
          className={clsx(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border',
            showAI
              ? 'bg-purple-600/20 text-purple-300 border-purple-600/40'
              : 'text-[#8888aa] border-[#2a2a50] hover:border-purple-500/50 hover:text-purple-300'
          )}
        >
          <Sparkles size={14} />
          AI
        </button>
      </header>

      {/* Stats bar */}
      <div className="bg-[#13132a]/50 border-b border-[#2a2a50] px-5 py-2 flex items-center gap-6 shrink-0">
        <p className="text-xs text-[#5a5a7a]">{format(new Date(), 'yyyy年M月d日 (EEE)', { locale: ja })}</p>
        <div className="flex items-center gap-4">
          <StatBadge label="全タスク" value={stats.total} color="text-[#8888aa]" />
          <StatBadge label="Todo" value={stats.todo} color="text-slate-400" />
          <StatBadge label="進行中" value={stats.inProgress} color="text-blue-400" />
          <StatBadge label="完了" value={stats.done} color="text-green-400" />
          {stats.urgent > 0 && <StatBadge label="緊急" value={stats.urgent} color="text-red-400" urgent />}
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          {members.map(m => (
            <div key={m.id} title={m.name} className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-[9px] font-bold text-white cursor-default">
              {m.avatar}
            </div>
          ))}
          <span className="text-xs text-[#5a5a7a] ml-1">{members.length}名</span>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-hidden p-5">
          {view === 'kanban' ? (
            <KanbanBoard
              tasks={filteredTasks}
              members={members}
              onTaskClick={setSelectedTask}
              onAddTask={(status) => { setCreateStatus(status); setShowCreate(true) }}
              onTaskMove={handleTaskMove}
            />
          ) : (
            <ListView tasks={filteredTasks} members={members} onTaskClick={setSelectedTask} />
          )}
        </div>

        {/* AI Panel */}
        {showAI && (
          <div className="w-80 shrink-0 flex flex-col overflow-hidden">
            <AIAssistant
              projectId={activeProject?.id}
              onClose={() => setShowAI(false)}
              onStandupGenerated={setStandupReport}
              onPrioritize={() => setShowPrioritize(true)}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreate && (
        <CreateTaskModal
          projects={projects}
          members={members}
          defaultProjectId={activeProject?.id}
          defaultStatus={createStatus}
          onCreated={handleTaskCreated}
          onClose={() => setShowCreate(false)}
        />
      )}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          members={members}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleTaskUpdate}
          onDelete={handleTaskDelete}
        />
      )}
      {standupReport && (
        <StandupModal report={standupReport} onClose={() => setStandupReport(null)} />
      )}
      {showPrioritize && (
        <PrioritizeModal
          tasks={filteredTasks}
          onApply={handleApplyPriorities}
          onClose={() => setShowPrioritize(false)}
        />
      )}
    </div>
  )
}

function StatBadge({ label, value, color, urgent }: { label: string; value: number; color: string; urgent?: boolean }) {
  return (
    <div className={clsx('flex items-center gap-1.5', urgent && 'animate-pulse-slow')}>
      <span className={clsx('text-xs font-semibold', color)}>{value}</span>
      <span className="text-xs text-[#5a5a7a]">{label}</span>
    </div>
  )
}

function ListView({ tasks, members, onTaskClick }: { tasks: Task[]; members: TeamMember[]; onTaskClick: (t: Task) => void }) {
  const PRIORITY_COLORS: Record<string, string> = {
    urgent: 'bg-red-500/20 text-red-300',
    high: 'bg-orange-500/20 text-orange-300',
    medium: 'bg-yellow-500/20 text-yellow-300',
    low: 'bg-green-500/20 text-green-300',
  }
  const STATUS_LABELS: Record<string, string> = {
    todo: 'Todo', in_progress: '進行中', review: 'レビュー', done: '完了'
  }
  const STATUS_COLORS: Record<string, string> = {
    todo: 'text-slate-400', in_progress: 'text-blue-400', review: 'text-yellow-400', done: 'text-green-400'
  }

  return (
    <div className="bg-[#13132a] border border-[#2a2a50] rounded-xl overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[#2a2a50]">
            <th className="text-left text-xs text-[#5a5a7a] font-medium px-4 py-3">タスク</th>
            <th className="text-left text-xs text-[#5a5a7a] font-medium px-4 py-3 w-24">ステータス</th>
            <th className="text-left text-xs text-[#5a5a7a] font-medium px-4 py-3 w-20">優先度</th>
            <th className="text-left text-xs text-[#5a5a7a] font-medium px-4 py-3 w-28">担当者</th>
            <th className="text-left text-xs text-[#5a5a7a] font-medium px-4 py-3 w-24">期限</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(task => {
            const assignee = members.find(m => m.id === task.assigneeId)
            return (
              <tr key={task.id} onClick={() => onTaskClick(task)}
                className="border-b border-[#1a1a35] hover:bg-[#1a1a35] cursor-pointer transition-colors">
                <td className="px-4 py-3">
                  <p className="text-sm text-[#e8e8f0]">{task.title}</p>
                  {task.tags.length > 0 && (
                    <div className="flex gap-1 mt-1">
                      {task.tags.slice(0, 2).map(tag => (
                        <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-[#2a2a50] text-[#8888aa]">{tag}</span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={clsx('text-xs font-medium', STATUS_COLORS[task.status])}>
                    {STATUS_LABELS[task.status]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={clsx('text-xs px-1.5 py-0.5 rounded-full', PRIORITY_COLORS[task.priority])}>
                    {task.priority}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {assignee ? (
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-[9px] font-bold text-white">
                        {assignee.avatar}
                      </div>
                      <span className="text-xs text-[#8888aa]">{assignee.name.split(' ')[0]}</span>
                    </div>
                  ) : <span className="text-xs text-[#3a3a5a]">—</span>}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-[#8888aa]">{task.dueDate || '—'}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {tasks.length === 0 && (
        <div className="text-center py-12 text-[#3a3a5a] text-sm">タスクなし</div>
      )}
    </div>
  )
}
