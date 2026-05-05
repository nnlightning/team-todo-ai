import { NextRequest, NextResponse } from 'next/server'
import { anthropic, MODEL } from '@/lib/anthropic'
import { readDB } from '@/lib/storage'

export async function POST(req: NextRequest) {
  const { text } = await req.json()
  const db = readDB()
  const today = new Date().toISOString().split('T')[0]

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 512,
    messages: [{
      role: 'user',
      content: `今日は${today}です。以下の自然言語テキストからタスク情報を抽出してください。

テキスト: "${text}"

メンバー一覧:
${db.members.map(m => `- id: "${m.id}", 名前: "${m.name}"`).join('\n')}

以下のJSONのみを返してください（説明不要）:
{
  "title": "タスクタイトル",
  "description": "詳細説明",
  "priority": "low|medium|high|urgent",
  "dueDate": "YYYY-MM-DD または null",
  "assigneeId": "member id または null",
  "tags": ["タグ1", "タグ2"]
}`,
    }],
  })

  const raw = message.content[0].type === 'text' ? message.content[0].text : '{}'
  const match = raw.match(/\{[\s\S]*\}/)
  const parsed = match ? JSON.parse(match[0]) : {}

  return NextResponse.json(parsed)
}
