import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { isAdmin } from '@/lib/permissions'
import { CreateUserForm } from '@/components/forms/create-user-form'

export default async function NewUserPage() {
  const session = await getServerSession(authOptions)
  if (!isAdmin(session)) redirect('/dashboard')

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Create Advisor Account</h1>
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <CreateUserForm />
      </div>
    </div>
  )
}
