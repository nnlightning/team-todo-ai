import { DB, Project, TeamMember } from './types'

const STORAGE_KEY = 'team-todo-ai-db'

export const INITIAL_DATA: DB = {
  projects: [
    { id: 'proj-1', name: 'Webアプリ開発', description: 'メインのWebアプリケーション開発プロジェクト', color: '#7c3aed', createdAt: '2026-05-01T00:00:00.000Z' },
    { id: 'proj-2', name: 'マーケティング', description: 'マーケティングキャンペーンと施策', color: '#059669', createdAt: '2026-05-01T00:00:00.000Z' },
  ],
  members: [
    { id: 'm1', name: 'Alice Tanaka', avatar: 'AT', role: 'フロントエンドエンジニア' },
    { id: 'm2', name: 'Bob Sato', avatar: 'BS', role: 'バックエンドエンジニア' },
    { id: 'm3', name: 'Carol Yamada', avatar: 'CY', role: 'デザイナー' },
    { id: 'm4', name: 'David Ito', avatar: 'DI', role: 'プロジェクトマネージャー' },
  ],
  tasks: [
    {
      id: 'task-1', projectId: 'proj-1', title: 'ログイン画面のリデザイン',
      description: 'ユーザビリティ向上のためログイン画面のUIを全面リニューアルする',
      status: 'in_progress', priority: 'high', assigneeId: 'm3', dueDate: '2026-05-10',
      tags: ['UI', 'デザイン'],
      subtasks: [
        { id: 'st-1', title: 'Figmaでモックアップ作成', done: true },
        { id: 'st-2', title: 'レビュー・承認', done: false },
        { id: 'st-3', title: '実装', done: false },
      ],
      createdAt: '2026-05-01T00:00:00.000Z', updatedAt: '2026-05-03T00:00:00.000Z',
    },
    {
      id: 'task-2', projectId: 'proj-1', title: 'APIのパフォーマンス改善',
      description: 'レスポンスタイムを現在の200msから50ms以下に改善する',
      status: 'todo', priority: 'urgent', assigneeId: 'm2', dueDate: '2026-05-08',
      tags: ['バックエンド', 'パフォーマンス'], subtasks: [],
      createdAt: '2026-05-02T00:00:00.000Z', updatedAt: '2026-05-02T00:00:00.000Z',
    },
    {
      id: 'task-3', projectId: 'proj-1', title: 'ユニットテストの追加',
      description: '認証モジュールのテストカバレッジを80%以上にする',
      status: 'todo', priority: 'medium', assigneeId: 'm1', dueDate: '2026-05-15',
      tags: ['テスト', '品質'], subtasks: [],
      createdAt: '2026-05-02T00:00:00.000Z', updatedAt: '2026-05-02T00:00:00.000Z',
    },
    {
      id: 'task-4', projectId: 'proj-1', title: 'ダッシュボードのバグ修正',
      description: 'グラフが特定のデータセットで正しく表示されない問題を修正',
      status: 'review', priority: 'high', assigneeId: 'm1', dueDate: '2026-05-06',
      tags: ['バグ修正'],
      subtasks: [
        { id: 'st-4', title: '再現手順の確認', done: true },
        { id: 'st-5', title: '修正実装', done: true },
        { id: 'st-6', title: 'テスト', done: false },
      ],
      createdAt: '2026-05-03T00:00:00.000Z', updatedAt: '2026-05-04T00:00:00.000Z',
    },
    {
      id: 'task-5', projectId: 'proj-1', title: 'デプロイパイプラインの整備',
      description: 'CI/CDパイプラインを最適化し、デプロイ時間を短縮する',
      status: 'done', priority: 'medium', assigneeId: 'm2', dueDate: '2026-05-03',
      tags: ['DevOps', 'インフラ'], subtasks: [],
      createdAt: '2026-04-28T00:00:00.000Z', updatedAt: '2026-05-03T00:00:00.000Z',
    },
    {
      id: 'task-6', projectId: 'proj-2', title: 'SNSキャンペーン計画',
      description: '5月のプロダクトローンチに向けたSNSキャンペーンを計画・実行する',
      status: 'in_progress', priority: 'high', assigneeId: 'm4', dueDate: '2026-05-12',
      tags: ['マーケティング', 'SNS'], subtasks: [],
      createdAt: '2026-05-01T00:00:00.000Z', updatedAt: '2026-05-01T00:00:00.000Z',
    },
  ],
}

export function loadDB(): DB {
  if (typeof window === 'undefined') return INITIAL_DATA
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : INITIAL_DATA
  } catch {
    return INITIAL_DATA
  }
}

export function saveDB(db: DB): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}
