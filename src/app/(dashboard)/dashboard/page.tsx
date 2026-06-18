import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDate } from '@/lib/utils'
import { PriorityBadge } from '@/components/students/priority-badge'

async function getStats() {
  const [
    totalStudents,
    activeStudents,
    resumeReviewed,
    placed,
    milestonesThisMonth,
    recentNotes,
    priorityCounts,
  ] = await Promise.all([
    db.student.count(),
    db.student.count({ where: { enrollmentStatus: 'ACTIVE' } }),
    db.studentReadiness.count({ where: { resumeStatus: { in: ['REVIEWED', 'FINAL'] } } }),
    db.studentReadiness.count({ where: { jobSearchStatus: { in: ['OFFER_RECEIVED', 'PLACED'] } } }),
    db.careerMilestone.count({
      where: { completedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
    }),
    db.advisorNote.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { name: true } },
        student: { select: { firstName: true, lastName: true, id: true } },
      },
    }),
    db.student.groupBy({ by: ['priorityStatus'], _count: true }),
  ])

  const resumePct = totalStudents ? Math.round((resumeReviewed / totalStudents) * 100) : 0
  const priorityStatusCounts = priorityCounts.reduce<Record<string, number>>((acc, row) => {
    acc[row.priorityStatus] = row._count
    return acc
  }, {})

  return { totalStudents, activeStudents, resumePct, placed, milestonesThisMonth, recentNotes, priorityStatusCounts }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const stats = await getStats()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back, {session?.user?.name?.split(' ')[0]}
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Students" value={stats.totalStudents} sub={`${stats.activeStudents} active`} />
        <StatCard label="Resume Reviewed" value={`${stats.resumePct}%`} sub="of all students" />
        <StatCard label="Offer / Placed" value={stats.placed} sub="students" />
        <StatCard label="Milestones This Month" value={stats.milestonesThisMonth} sub="achieved" />
        <PriorityStatusCard counts={stats.priorityStatusCounts} />
      </div>

      {/* Recent notes */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-gray-700">Recent Advisor Notes</h2>
        {stats.recentNotes.length === 0 ? (
          <p className="text-sm text-gray-400">No notes yet.</p>
        ) : (
          <div className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
            {stats.recentNotes.map((note) => (
              <div key={note.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <a
                      href={`/students/${note.studentId}`}
                      className="text-sm font-medium text-blue-600 hover:underline"
                    >
                      {note.student.firstName} {note.student.lastName}
                    </a>
                    <p className="mt-0.5 line-clamp-2 text-sm text-gray-600">{note.content}</p>
                  </div>
                  <div className="shrink-0 text-right text-xs text-gray-400">
                    <p>{note.author.name}</p>
                    <p>{formatDate(note.createdAt)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub: string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-5 py-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
      <p className="mt-0.5 text-xs text-gray-400">{sub}</p>
    </div>
  )
}

function PriorityStatusCard({ counts }: { counts: Record<string, number> }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-5 py-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Priority Status</p>
      <div className="mt-2 space-y-1.5">
        {(['HIGH_PRIORITY', 'NEEDS_ATTENTION', 'ON_TRACK'] as const).map((status) => (
          <div key={status} className="flex items-center justify-between">
            <PriorityBadge status={status} />
            <span className="text-sm font-semibold text-gray-900">{counts[status] ?? 0}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
