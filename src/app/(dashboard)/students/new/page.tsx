import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { isAdmin } from '@/lib/permissions'
import { StudentForm } from '@/components/students/student-form'
import { db } from '@/lib/db'

export default async function NewStudentPage() {
  const session = await getServerSession(authOptions)
  if (!isAdmin(session)) redirect('/students')

  const advisors = await db.user.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Add Student</h1>
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <StudentForm advisors={advisors} />
      </div>
    </div>
  )
}
