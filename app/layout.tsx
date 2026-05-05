import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TeamAI - AI駆動プロジェクト管理',
  description: 'AIを活用したチームのTODO・プロジェクト管理アプリ',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}
