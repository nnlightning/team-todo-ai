import { NextRequest, NextResponse } from 'next/server'
import { anthropic, MODEL } from '@/lib/anthropic'

export async function POST(req: NextRequest) {
  const { task } = await req.json()

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 512,
    messages: [{
      role: 'user',
      content: `以下のタスクに対して、具体的なサブタスクを5〜7個生成してください。
タスク名: ${task.title}
説明: ${task.description}
優先度: ${task.priority}

以下のJSON配列のみを返してください（説明不要）:
[{"title": "サブタスク1"}, {"title": "サブタスク2"}, ...]`,
    }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : '[]'
  const match = text.match(/\[[\s\S]*\]/)
  const subtasks = match ? JSON.parse(match[0]) : []

  return NextResponse.json({ subtasks })
}
