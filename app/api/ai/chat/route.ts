import { NextRequest, NextResponse } from 'next/server'
import { anthropic, MODEL, SYSTEM_PROMPT } from '@/lib/anthropic'
import { readDB, writeDB } from '@/lib/storage'
import { Task } from '@/lib/types'
import { v4 as uuidv4 } from 'uuid'

export async function POST(req: NextRequest) {
  const { messages, projectId } = await req.json()
  const db = readDB()
  const tasks = db.tasks.filter(t => !projectId || t.projectId === projectId)
  const members = db.members

  const contextBlock = `
現在のタスク一覧 (JSON):
${JSON.stringify(tasks.map(t => ({
  id: t.id, title: t.title, status: t.status,
  priority: t.priority, assigneeId: t.assigneeId, dueDate: t.dueDate,
})), null, 2)}

チームメンバー:
${members.map(m => `- ${m.id}: ${m.name} (${m.role})`).join('\n')}

今日の日付: ${new Date().toISOString().split('T')[0]}
`

  const stream = await anthropic.messages.stream({
    model: MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: contextBlock,
            // @ts-ignore - cache_control for prompt caching
            cache_control: { type: 'ephemeral' },
          },
          {
            type: 'text',
            text: messages[messages.length - 1].content,
          },
        ],
      },
    ],
  })

  const encoder = new TextEncoder()
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          controller.enqueue(encoder.encode(chunk.delta.text))
        }
      }
      controller.close()
    },
  })

  return new Response(readable, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
