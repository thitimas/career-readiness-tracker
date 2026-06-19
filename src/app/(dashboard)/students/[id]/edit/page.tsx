import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { StudentForm } from '@/components/students/student-form'

type Params = { params: Promise<{ id: string }> }

export default async function EditStudentPage({ params }: Params) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const [student, advisors] = await Promise.all([
    db.student.findUnique({
      where: { id },
      select: {
        id: true,
        studentId: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        programType: true,
        enrollmentStatus: true,
        priorityStatus: true,
        graduationYear: true,
        assignedAdvisorId: true,
        currentGoal: true,
        advisorAction: true,
        studentAction: true,
      },
    }),
    db.user.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ])

  if (!student) notFound()

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Link href="/students" className="hover:text-gray-600">Students</Link>
          <span>/</span>
          <Link href={`/students/${id}`} className="hover:text-gray-600">
            {student.firstName} {student.lastName}
          </Link>
          <span>/</span>
          <span>Edit</span>
        </div>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Edit Student</h1>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <StudentForm
          advisors={advisors}
          defaultValues={student}
          studentId={id}
        />
      </div>
    </div>
  )
}
