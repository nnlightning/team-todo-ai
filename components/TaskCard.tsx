'use client'

import { Task, TeamMember, TaskPriority } from '@/lib/types'
import { Calendar, User, CheckSquare, Wand2 } from 'lucide-react'
import { format, isPast, parseISO } from 'date-fns'
import { ja } from 'date-fns/locale'
import clsx from 'clsx'

interface Props {
  task: Task
  members: TeamMember[]
  onClick: () => void
}

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  urgent: '緊急',
  high: '高',
  medium: '中',
  low: '低',
}

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  urgent: 'bg-red-500/20 text-red-300',
  high: 'bg-orange-500/20 text-orange-300',
  medium: 'bg-yellow-500/20 text-yellow-300',
  low: 'bg-green-500/20 text-green-300',
}

export default function TaskCard({ task, members, onClick }: Props) {
  const assignee = members.find(m => m.id === task.assigneeId)
  const doneSubtasks = task.subtasks.filter(s => s.done).length
  const isOverdue = task.dueDate && isPast(parseISO(task.dueDate)) && task.status !== 'done'

  return (
    <div
      className={clsx(
        'task-card bg-[#1a1a35] rounded-xl p-3.5 cursor-pointer border border-[#2a2a50] hover:border-purple-700/50 group',
        `priority-${task.priority}`,
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="text-sm font-medium text-[#e8e8f0] leading-snug flex-1">{task.title}</h4>
        <span className={clsx('text-xs px-1.5 py-0.5 rounded-full font-medium shrink-0', PRIORITY_COLORS[task.priority])}>
          {PRIORITY_LABELS[task.priority]}
        </span>
      </div>

      {task.description && (
        <p className="text-xs text-[#8888aa] mb-2.5 line-clamp-2">{task.description}</p>
      )}

      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2.5">
          {task.tags.map(tag => (
            <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-[#2a2a50] text-[#8888aa]">{tag}</span>
          ))}
        </div>
      )}

      {task.subtasks.length > 0 && (
        <div className="flex items-center gap-1.5 mb-2.5">
          <CheckSquare size={12} className="text-purple-400" />
          <div className="flex-1 bg-[#2a2a50] rounded-full h-1.5">
            <div
              className="bg-purple-500 rounded-full h-1.5 transition-all"
              style={{ width: `${(doneSubtasks / task.subtasks.length) * 100}%` }}
            />
          </div>
          <span className="text-xs text-[#8888aa]">{doneSubtasks}/{task.subtasks.length}</span>
        </div>
      )}

      <div className="flex items-center justify-between mt-1">
        <div className="flex items-center gap-2">
          {assignee && (
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-[9px] font-bold text-white">
                {assignee.avatar}
              </div>
              <span className="text-xs text-[#8888aa]">{assignee.name.split(' ')[0]}</span>
            </div>
          )}
        </div>
        {task.dueDate && (
          <div className={clsx('flex items-center gap-1 text-xs', isOverdue ? 'text-red-400' : 'text-[#8888aa]')}>
            <Calendar size={11} />
            <span>{format(parseISO(task.dueDate), 'M/d', { locale: ja })}</span>
          </div>
        )}
      </div>
    </div>
  )
}
