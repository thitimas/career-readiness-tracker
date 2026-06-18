'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ALL_MILESTONE_TYPES, MILESTONE_LABELS } from '@/types'
import { formatDate } from '@/lib/utils'
import type { MilestoneType } from '@/generated/prisma/client'

interface Milestone {
  id: string
  type: MilestoneType
  completedAt: Date
  notes: string | null
  recordedBy: { id: string; name: string }
}

interface Props {
  studentId: string
  milestones: Milestone[]
  currentUserId: string
}

export function MilestoneChecklist({ studentId, milestones }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [addingType, setAddingType] = useState<MilestoneType | null>(null)
  const [noteInput, setNoteInput] = useState('')

  const achieved = new Map(milestones.map((m) => [m.type, m]))

  async function markComplete(type: MilestoneType) {
    setLoading(type)
    const res = await fetch(`/api/students/${studentId}/milestones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, notes: noteInput || undefined, completedAt: new Date().toISOString() }),
    })
    setLoading(null)
    setAddingType(null)
    setNoteInput('')
    if (!res.ok) {
      const json = await res.json()
      alert(json.error ?? 'Failed to mark milestone')
      return
    }
    router.refresh()
  }

  async function unmark(type: MilestoneType) {
    if (!confirm(`Un-mark "${MILESTONE_LABELS[type]}"?`)) return
    setLoading(type)
    const res = await fetch(`/api/students/${studentId}/milestones/${type}`, { method: 'DELETE' })
    setLoading(null)
    if (!res.ok) {
      const json = await res.json()
      alert(json.error ?? 'Failed to un-mark milestone')
      return
    }
    router.refresh()
  }

  return (
    <div className="divide-y divide-gray-100">
      {ALL_MILESTONE_TYPES.map((type) => {
        const m = achieved.get(type)
        const isLoading = loading === type
        return (
          <div key={type} className="flex items-start gap-3 py-3">
            <div className="mt-0.5">
              {m ? (
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              ) : (
                <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${m ? 'text-gray-900' : 'text-gray-500'}`}>
                {MILESTONE_LABELS[type]}
              </p>
              {m && (
                <p className="text-xs text-gray-400">
                  Completed {formatDate(m.completedAt)} · by {m.recordedBy.name}
                  {m.notes && ` · ${m.notes}`}
                </p>
              )}
              {addingType === type && (
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    placeholder="Optional note…"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    className="flex-1 rounded border border-gray-300 px-2 py-1 text-xs focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    onClick={() => markComplete(type)}
                    disabled={isLoading}
                    className="rounded bg-green-600 px-2 py-1 text-xs text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {isLoading ? '…' : 'Save'}
                  </button>
                  <button
                    onClick={() => { setAddingType(null); setNoteInput('') }}
                    className="rounded border border-gray-300 px-2 py-1 text-xs text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="shrink-0">
              {m ? (
                <button
                  onClick={() => unmark(type)}
                  disabled={isLoading}
                  className="text-xs text-gray-400 hover:text-red-500 disabled:opacity-50"
                >
                  {isLoading ? '…' : 'Un-mark'}
                </button>
              ) : addingType !== type ? (
                <button
                  onClick={() => setAddingType(type)}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Mark complete
                </button>
              ) : null}
            </div>
          </div>
        )
      })}
    </div>
  )
}
