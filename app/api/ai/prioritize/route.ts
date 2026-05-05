import { NextRequest, NextResponse } from 'next/server'
import { anthropic, MODEL } from '@/lib/anthropic'

export async function POST(req: NextRequest) {
  const { tasks } = await req.json()
  const today = new Date().toISOString().split('T')[0]

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `今日は${today}です。以下のタスクを分析し、優先度の推奨を行ってください。

タスク一覧:
${JSON.stringify(tasks.map((t: any) => ({
  id: t.id, title: t.title, priority: t.priority,
  status: t.status, dueDate: t.dueDate,
})), null, 2)}

以下のJSON形式のみで返してください（説明不要）:
{
  "recommendations": [
    {"id": "task-id", "suggestedPriority": "urgent|high|medium|low", "reason": "理由（1行）"}
  ],
  "summary": "全体的な優先度分析の要約（2〜3文）"
}`,
    }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}'
  const match = text.match(/\{[\s\S]*\}/)
  const result = match ? JSON.parse(match[0]) : { recommendations: [], summary: '' }

  return NextResponse.json(result)
}
