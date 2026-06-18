import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { isAdmin } from '@/lib/permissions'
import { formatDate } from '@/lib/utils'
import {
  PROGRAM_TYPE_LABELS,
  ENROLLMENT_STATUS_LABELS,
  JOB_SEARCH_STATUS_LABELS,
} from '@/types'
import { PriorityBadge } from '@/components/students/priority-badge'
import type { Prisma } from '@prisma/client'

interface SearchParams {
  search?: string
  program?: string
  status?: string
  advisorId?: string
  page?: string
}

const LIMIT = 25

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const session = await getServerSession(authOptions)
  const admin = isAdmin(session)
  const sp = await searchParams

  const page = Math.max(1, parseInt(sp.page ?? '1', 10))

  const where: Prisma.StudentWhereInput = {}
  if (sp.search) {
    where.OR = [
      { firstName: { contains: sp.search, mode: 'insensitive' } },
      { lastName: { contains: sp.search, mode: 'insensitive' } },
      { email: { contains: sp.search, mode: 'insensitive' } },
      { studentId: { contains: sp.search, mode: 'insensitive' } },
    ]
  }
  if (sp.program) where.programType = sp.program as Prisma.EnumProgramTypeFilter
  if (sp.status) where.enrollmentStatus = sp.status as Prisma.EnumEnrollmentStatusFilter
  if (sp.advisorId) where.assignedAdvisorId = sp.advisorId

  const [students, total, advisors] = await Promise.all([
    db.student.findMany({
      where,
      include: {
        readiness: { select: { jobSearchStatus: true, resumeStatus: true, linkedinStatus: true, githubStatus: true } },
        assignedAdvisor: { select: { id: true, name: true } },
        _count: { select: { milestones: true } },
      },
      orderBy: { lastName: 'asc' },
      skip: (page - 1) * LIMIT,
      take: LIMIT,
    }),
    db.student.count({ where }),
    db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: 'asc' } }),
  ])

  const totalPages = Math.ceil(total / LIMIT)

  function buildUrl(params: Record<string, string>) {
    const merged = { ...sp, ...params }
    const qs = Object.entries(merged)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join('&')
    return `/students${qs ? `?${qs}` : ''}`
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Students</h1>
        {admin && (
          <div className="flex gap-2">
            <Link
              href="/students/import"
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Import CSV
            </Link>
            <Link
              href="/students/new"
              className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Add Student
            </Link>
          </div>
        )}
      </div>

      {/* Filters */}
      <form method="get" action="/students" className="flex flex-wrap gap-2">
        <input
          type="search"
          name="search"
          defaultValue={sp.search}
          placeholder="Search name, email, ID…"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <select
          name="program"
          defaultValue={sp.program}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">All Programs</option>
          {Object.entries(PROGRAM_TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select
          name="status"
          defaultValue={sp.status}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">All Statuses</option>
          {Object.entries(ENROLLMENT_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select
          name="advisorId"
          defaultValue={sp.advisorId}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">All Advisors</option>
          {advisors.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
        >
          Filter
        </button>
        {(sp.search || sp.program || sp.status || sp.advisorId) && (
          <Link
            href="/students"
            className="rounded-md px-3 py-2 text-sm text-gray-500 hover:text-gray-700"
          >
            Clear
          </Link>
        )}
      </form>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-100 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Name</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Program</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Priority</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Job Search</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Resume</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Advisor</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                  No students found.
                </td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link href={`/students/${s.id}`} className="font-medium text-blue-600 hover:underline">
                      {s.lastName}, {s.firstName}
                    </Link>
                    <p className="text-xs text-gray-400">{s.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {PROGRAM_TYPE_LABELS[s.programType]}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.enrollmentStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge status={s.priorityStatus} />
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {s.readiness?.jobSearchStatus
                      ? JOB_SEARCH_STATUS_LABELS[s.readiness.jobSearchStatus]
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {s.readiness?.resumeStatus ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {s.assignedAdvisor?.name ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{formatDate(s.updatedAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>
            Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total} students
          </span>
          <div className="flex gap-1">
            {page > 1 && (
              <Link href={buildUrl({ page: String(page - 1) })} className="rounded px-2 py-1 hover:bg-gray-100">
                ← Prev
              </Link>
            )}
            {page < totalPages && (
              <Link href={buildUrl({ page: String(page + 1) })} className="rounded px-2 py-1 hover:bg-gray-100">
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700',
    INACTIVE: 'bg-gray-100 text-gray-600',
    GRADUATED: 'bg-blue-100 text-blue-700',
  }
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${colors[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {ENROLLMENT_STATUS_LABELS[status] ?? status}
    </span>
  )
}
