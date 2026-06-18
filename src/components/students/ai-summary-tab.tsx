'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatDateTime } from '@/lib/utils'

interface Summary {
  id: string
  summaryContent: string
  isLatest: boolean
  generatedAt: Date
  generatedByAdvisor: { id: string; name: string }
}

interface Props {
  studentId: string
  summaries: Summary[]
}

export function AISummaryTab({ studentId, summaries }: Props) {
  const router = useRouter()
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)

  const latest = summaries.find((s) => s.isLatest) ?? summaries[0]
  const history = summaries.filter((s) => s.id !== latest?.id)

  async function generate() {
    setError('')
    setGenerating(true)
    const res = await fetch(`/api/students/${studentId}/ai/generate`, { method: 'POST' })
    const json = await res.json()
    setGenerating(false)
    if (!res.ok) {
      setError(json.error ?? 'Failed to generate summary')
      return
    }
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">AI Career Summary</h3>
        <button
          onClick={generate}
          disabled={generating}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {generating ? 'Generating…' : latest ? 'Regenerate Summary' : 'Generate Summary'}
        </button>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {generating && (
        <div className="rounded-lg border border-blue-100 bg-blue-50 p-6 text-center">
          <p className="text-sm text-blue-600">Generating summary from student data…</p>
          <p className="mt-1 text-xs text-blue-400">This may take a few seconds.</p>
        </div>
      )}

      {!generating && latest ? (
        <div className="space-y-3">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs text-gray-400 mb-3">
              Generated {formatDateTime(latest.generatedAt)} by {latest.generatedByAdvisor.name}
            </p>
            <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap text-sm leading-relaxed">
              {latest.summaryContent}
            </div>
          </div>
        </div>
      ) : !generating && (
        <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
          <p className="text-sm text-gray-500">No summary generated yet.</p>
          <p className="mt-1 text-xs text-gray-400">
            Click &quot;Generate Summary&quot; to create an AI-powered career readiness summary from this student&apos;s data.
          </p>
        </div>
      )}

      {history.length > 0 && (
        <div>
          <button
            onClick={() => setHistoryOpen((v) => !v)}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
          >
            <svg
              className={`h-4 w-4 transition-transform ${historyOpen ? 'rotate-90' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            Previous summaries ({history.length})
          </button>

          {historyOpen && (
            <div className="mt-3 space-y-3">
              {history.map((s) => (
                <div key={s.id} className="rounded-lg border border-gray-100 p-4">
                  <p className="text-xs text-gray-400 mb-2">
                    {formatDateTime(s.generatedAt)} · by {s.generatedByAdvisor.name}
                  </p>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap line-clamp-4">{s.summaryContent}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
