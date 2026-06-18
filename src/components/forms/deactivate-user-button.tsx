'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function DeactivateUserButton({ userId, userName }: { userId: string; userName: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleDeactivate() {
    if (!confirm(`Deactivate ${userName}? They will no longer be able to sign in.`)) return
    setLoading(true)
    await fetch(`/api/users/${userId}`, { method: 'DELETE' })
    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={handleDeactivate}
      disabled={loading}
      className="text-xs text-red-600 hover:underline disabled:opacity-50"
    >
      {loading ? 'Deactivating…' : 'Deactivate'}
    </button>
  )
}
