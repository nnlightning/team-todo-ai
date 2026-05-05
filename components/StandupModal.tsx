'use client'

import { X, Copy, Check } from 'lucide-react'
import { useState } from 'react'

interface Props {
  report: string
  onClose: () => void
}

function renderMarkdown(text: string): string {
  return text
    .replace(/^### (.+)$/gm, '<h3 style="color:#c4b5fd;margin:10px 0 4px;font-size:0.9rem;font-weight:600">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="color:#a78bfa;margin:14px 0 6px;font-size:1rem;font-weight:700;border-bottom:1px solid #2a2a50;padding-bottom:4px">$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.+)$/gm, '<li style="margin:2px 0">$1</li>')
    .replace(/(<li.*<\/li>(\n|$))+/g, '<ul style="padding-left:1.25em;margin:4px 0">$&</ul>')
    .replace(/\n/g, '<br/>')
}

export default function StandupModal({ report, onClose }: Props) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(report)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#13132a] border border-purple-600/30 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl ai-glow animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2a50]">
          <div className="flex items-center gap-2">
            <span className="text-lg">📋</span>
            <h2 className="text-base font-semibold text-[#e8e8f0]">デイリースタンドアップ</h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={copy} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-[#2a2a50] text-[#c8c8e0] hover:bg-[#3a3a60] transition-colors">
              {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
              {copied ? 'コピー済み' : 'コピー'}
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg text-[#8888aa] hover:bg-[#2a2a50]">
              <X size={15} />
            </button>
          </div>
        </div>
        <div
          className="overflow-y-auto p-6 text-sm text-[#d8d8f0] leading-relaxed"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(report) }}
        />
      </div>
    </div>
  )
}
