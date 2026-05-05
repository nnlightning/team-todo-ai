'use client'

import { Task, TeamMember, TaskStatus } from '@/lib/types'
import TaskCard from './TaskCard'
import { Plus } from 'lucide-react'
import clsx from 'clsx'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'

interface Props {
  tasks: Task[]
  members: TeamMember[]
  onTaskClick: (task: Task) => void
  onAddTask: (status: TaskStatus) => void
  onTaskMove: (taskId: string, newStatus: TaskStatus) => void
}

const COLUMNS: { id: TaskStatus; label: string; color: string; dot: string }[] = [
  { id: 'todo', label: 'Todo', color: 'text-slate-400', dot: 'bg-slate-400' },
  { id: 'in_progress', label: '進行中', color: 'text-blue-400', dot: 'bg-blue-400' },
  { id: 'review', label: 'レビュー', color: 'text-yellow-400', dot: 'bg-yellow-400' },
  { id: 'done', label: '完了', color: 'text-green-400', dot: 'bg-green-400' },
]

export default function KanbanBoard({ tasks, members, onTaskClick, onAddTask, onTaskMove }: Props) {
  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return
    const newStatus = result.destination.droppableId as TaskStatus
    onTaskMove(result.draggableId, newStatus)
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-4 h-full overflow-x-auto pb-4">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.id)
          return (
            <div key={col.id} className="flex-shrink-0 w-72 flex flex-col">
              {/* Column header */}
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <span className={clsx('w-2 h-2 rounded-full', col.dot)} />
                  <span className={clsx('text-sm font-semibold', col.color)}>{col.label}</span>
                  <span className="text-xs text-[#5a5a7a] bg-[#1a1a35] px-1.5 py-0.5 rounded-full">{colTasks.length}</span>
                </div>
                <button
                  onClick={() => onAddTask(col.id)}
                  className="p-1 rounded-lg text-[#5a5a7a] hover:text-purple-400 hover:bg-purple-500/10 transition-all"
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Tasks droppable */}
              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={clsx(
                      'flex-1 rounded-xl p-2 min-h-[100px] space-y-2 transition-colors',
                      snapshot.isDraggingOver ? 'bg-purple-500/5 border border-purple-500/20' : 'bg-[#13132a]/50'
                    )}
                  >
                    {colTasks.map((task, idx) => (
                      <Draggable key={task.id} draggableId={task.id} index={idx}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{
                              ...provided.draggableProps.style,
                              opacity: snapshot.isDragging ? 0.85 : 1,
                            }}
                          >
                            <TaskCard
                              task={task}
                              members={members}
                              onClick={() => onTaskClick(task)}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}

                    {colTasks.length === 0 && !snapshot.isDraggingOver && (
                      <div className="text-center py-8 text-[#3a3a5a] text-xs">
                        タスクなし
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          )
        })}
      </div>
    </DragDropContext>
  )
}
