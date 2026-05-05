import { NextRequest, NextResponse } from 'next/server'
import { anthropic, MODEL } from '@/lib/anthropic'
import { readDB } from '@/lib/storage'

export async function POST(req: NextRequest) {
  const { projectId } = await req.json()
  const db = readDB()
  const tasks = db.tasks.filter(t => !projectId || t.projectId === projectId)
  const members = db.members
  const today = new Date().toISOString().split('T')[0]

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `今日(${today})のデイリースタンドアップレポートを日本語で生成してください。

タスク状況:
${JSON.stringify(tasks, null, 2)}

メンバー:
${members.map(m => `- ${m.id}: ${m.name}`).join('\n')}

以下の形式でレポートを作成してください:
## デイリースタンドアップ ${today}

### ✅ 完了・進行中
(進行中・完了タスクの要約)

### 🔥 本日の優先事項
(urgent/highで未完了のタスク)

### ⚠️ リスク・ブロッカー
(期限超過・遅延リスクのあるタスク)

### 📊 チーム状況
(メンバーごとの作業状況)`,
    }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  return NextResponse.json({ report: text })
}
