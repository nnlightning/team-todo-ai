import { NextRequest, NextResponse } from 'next/server'
import { readDB, writeDB } from '@/lib/storage'
import { Task, TaskStatus } from '@/lib/types'
import { v4 as uuidv4 } from 'uuid'

export async function GET(req: NextRequest) {
  const db = readDB()
  const projectId = req.nextUrl.searchParams.get('projectId')
  const tasks = projectId ? db.tasks.filter(t => t.projectId === projectId) : db.tasks
  return NextResponse.json(tasks)
}

export async function POST(req: NextRequest) {
  const db = readDB()
  const body = await req.json()
  const task: Task = {
    id: `task-${uuidv4().slice(0, 8)}`,
    projectId: body.projectId || db.projects[0]?.id,
    title: body.title,
    description: body.description || '',
    status: body.status || 'todo',
    priority: body.priority || 'medium',
    assigneeId: body.assigneeId,
    dueDate: body.dueDate,
    tags: body.tags || [],
    subtasks: body.subtasks || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  db.tasks.push(task)
  writeDB(db)
  return NextResponse.json(task, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const db = readDB()
  const body = await req.json()
  const idx = db.tasks.findIndex(t => t.id === body.id)
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  db.tasks[idx] = { ...db.tasks[idx], ...body, updatedAt: new Date().toISOString() }
  writeDB(db)
  return NextResponse.json(db.tasks[idx])
}

export async function DELETE(req: NextRequest) {
  const db = readDB()
  const id = req.nextUrl.searchParams.get('id')
  db.tasks = db.tasks.filter(t => t.id !== id)
  writeDB(db)
  return NextResponse.json({ ok: true })
}
