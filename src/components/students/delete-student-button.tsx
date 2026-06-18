'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function DeleteStudentButton({ studentId }: { studentId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!confirm('Permanently delete this student and all associated data? This cannot be undone.')) return
    setLoading(true)
    const res = await fetch(`/api/students/${studentId}`, { method: 'DELETE' })
    setLoading(false)
    if (res.ok) {
      router.push('/students')
      router.refresh()
    } else {
      const json = await res.json()
      alert(json.error ?? 'Failed to delete student')
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="rounded-md border border-red-300 bg-white px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
    >
      {loading ? 'Deleting…' : 'Delete'}
    </button>
  )
}
