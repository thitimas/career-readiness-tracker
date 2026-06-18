'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatDateTime } from '@/lib/utils'
import type { NoteType } from '@/generated/prisma/client'

const NOTE_TYPE_LABELS: Record<NoteType, string> = {
  GENERAL: 'General',
  CAREER: 'Career',
  RESUME: 'Resume',
  EXPERIENCE: 'Experience',
  FOLLOWUP: 'Follow-up',
}

interface Note {
  id: string
  content: string
  noteType: NoteType
  createdAt: Date
  updatedAt: Date
  author: { id: string; name: string }
}

interface Props {
  studentId: string
  notes: Note[]
  currentUserId: string
  isAdmin: boolean
}

export function NotesList({ studentId, notes, currentUserId, isAdmin }: Props) {
  const router = useRouter()
  const [filter, setFilter] = useState<NoteType | ''>('')
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [newNote, setNewNote] = useState({ content: '', noteType: 'GENERAL' as NoteType })
  const [editNote, setEditNote] = useState({ content: '', noteType: 'GENERAL' as NoteType })

  const filtered = filter ? notes.filter((n) => n.noteType === filter) : notes

  async function addNote(e: React.FormEvent) {
    e.preventDefault()
    setLoadingId('new')
    const res = await fetch(`/api/students/${studentId}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newNote),
    })
    setLoadingId(null)
    if (!res.ok) {
      const json = await res.json()
      alert(json.error ?? 'Failed to add note')
      return
    }
    setAdding(false)
    setNewNote({ content: '', noteType: 'GENERAL' })
    router.refresh()
  }

  async function saveEdit(noteId: string) {
    setLoadingId(noteId)
    const res = await fetch(`/api/students/${studentId}/notes/${noteId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editNote),
    })
    setLoadingId(null)
    if (!res.ok) {
      const json = await res.json()
      alert(json.error ?? 'Failed to update note')
      return
    }
    setEditingId(null)
    router.refresh()
  }

  async function deleteNote(noteId: string) {
    if (!confirm('Delete this note?')) return
    setLoadingId(noteId)
    const res = await fetch(`/api/students/${studentId}/notes/${noteId}`, { method: 'DELETE' })
    setLoadingId(null)
    if (!res.ok) {
      const json = await res.json()
      alert(json.error ?? 'Failed to delete note')
      return
    }
    router.refresh()
  }

  function startEdit(note: Note) {
    setEditingId(note.id)
    setEditNote({ content: note.content, noteType: note.noteType })
  }

  return (
    <div className="space-y-4">
      {/* Filter + Add */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1 flex-wrap">
          <button
            onClick={() => setFilter('')}
            className={`rounded-full px-3 py-1 text-xs font-medium ${filter === '' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            All ({notes.length})
          </button>
          {(Object.keys(NOTE_TYPE_LABELS) as NoteType[]).map((t) => {
            const count = notes.filter((n) => n.noteType === t).length
            if (count === 0) return null
            return (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${filter === t ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {NOTE_TYPE_LABELS[t]} ({count})
              </button>
            )
          })}
        </div>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="shrink-0 text-sm text-blue-600 hover:underline"
          >
            + Add Note
          </button>
        )}
      </div>

      {/* Add note form */}
      {adding && (
        <form onSubmit={addNote} className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-3">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">Note Type</label>
              <select
                value={newNote.noteType}
                onChange={(e) => setNewNote((f) => ({ ...f, noteType: e.target.value as NoteType }))}
                className="block w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:outline-none"
              >
                {(Object.entries(NOTE_TYPE_LABELS) as [NoteType, string][]).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Note</label>
            <textarea
              required
              rows={4}
              value={newNote.content}
              onChange={(e) => setNewNote((f) => ({ ...f, content: e.target.value }))}
              placeholder="Enter note…"
              className="block w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => { setAdding(false); setNewNote({ content: '', noteType: 'GENERAL' }) }}
              className="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loadingId === 'new'}
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loadingId === 'new' ? 'Saving…' : 'Save Note'}
            </button>
          </div>
        </form>
      )}

      {/* Notes feed */}
      {filtered.length === 0 ? (
        <p className="text-sm text-gray-400">No notes yet.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {filtered.map((note) => {
            const canEdit = isAdmin || note.author.id === currentUserId
            const isEditing = editingId === note.id
            return (
              <div key={note.id} className="py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                        {NOTE_TYPE_LABELS[note.noteType]}
                      </span>
                      <span className="text-xs text-gray-400">
                        {note.author.name} · {formatDateTime(note.updatedAt)}
                        {note.updatedAt > note.createdAt && ' (edited)'}
                      </span>
                    </div>
                    {isEditing ? (
                      <div className="space-y-2">
                        <select
                          value={editNote.noteType}
                          onChange={(e) => setEditNote((f) => ({ ...f, noteType: e.target.value as NoteType }))}
                          className="block rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none"
                        >
                          {(Object.entries(NOTE_TYPE_LABELS) as [NoteType, string][]).map(([k, v]) => (
                            <option key={k} value={k}>{v}</option>
                          ))}
                        </select>
                        <textarea
                          rows={4}
                          value={editNote.content}
                          onChange={(e) => setEditNote((f) => ({ ...f, content: e.target.value }))}
                          className="block w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(note.id)}
                            disabled={loadingId === note.id}
                            className="rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                          >
                            {loadingId === note.id ? 'Saving…' : 'Save'}
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="rounded border border-gray-300 px-3 py-1 text-xs text-gray-700 hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-900 whitespace-pre-wrap">{note.content}</p>
                    )}
                  </div>
                  {canEdit && !isEditing && (
                    <div className="flex gap-3 shrink-0">
                      <button
                        onClick={() => startEdit(note)}
                        className="text-xs text-gray-400 hover:text-gray-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteNote(note.id)}
                        disabled={loadingId === note.id}
                        className="text-xs text-red-400 hover:text-red-600 disabled:opacity-50"
                      >
                        {loadingId === note.id ? '…' : 'Delete'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
