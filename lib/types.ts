export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Subtask {
  id: string
  title: string
  done: boolean
}

export interface Task {
  id: string
  projectId: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId?: string
  dueDate?: string
  tags: string[]
  subtasks: Subtask[]
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  description: string
  color: string
  createdAt: string
}

export interface TeamMember {
  id: string
  name: string
  avatar: string
  role: string
}

export interface DB {
  projects: Project[]
  tasks: Task[]
  members: TeamMember[]
}

export interface AIChatMessage {
  role: 'user' | 'assistant'
  content: string
}
