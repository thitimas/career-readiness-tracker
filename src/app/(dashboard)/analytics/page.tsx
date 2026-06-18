import { db } from '@/lib/db'
import { PROGRAM_TYPE_LABELS, EXPERIENCE_TYPE_LABELS, MILESTONE_LABELS } from '@/types'

async function getAnalyticsData() {
  const [total, active, graduated, byProgram, byJobSearch, expByType, milestoneByType,
    resumePct, linkedinPct, githubPct] = await Promise.all([
    db.student.count(),
    db.student.count({ where: { enrollmentStatus: 'ACTIVE' } }),
    db.student.count({ where: { enrollmentStatus: 'GRADUATED' } }),
    db.student.groupBy({ by: ['programType'], _count: true }),
    db.studentReadiness.groupBy({ by: ['jobSearchStatus'], _count: true }),
    db.experience.groupBy({ by: ['type'], _count: true }),
    db.careerMilestone.groupBy({ by: ['type'], _count: true }),
    db.studentReadiness.count({ where: { resumeStatus: { in: ['REVIEWED', 'FINAL'] } } }),
    db.studentReadiness.count({ where: { linkedinStatus: 'COMPLETE' } }),
    db.studentReadiness.count({ where: { githubStatus: 'ACTIVE' } }),
  ])

  return {
    totals: { total, active, graduated },
    byProgram,
    byJobSearch,
    expByType,
    milestoneByType,
    completion: {
      resume: total ? Math.round((resumePct / total) * 100) : 0,
      linkedin: total ? Math.round((linkedinPct / total) * 100) : 0,
      github: total ? Math.round((githubPct / total) * 100) : 0,
    },
  }
}

export default async function AnalyticsPage() {
  const data = await getAnalyticsData()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <a
          href="/api/analytics/export"
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Export CSV
        </a>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Students" value={data.totals.total} />
        <StatCard label="Active" value={data.totals.active} />
        <StatCard label="Graduated" value={data.totals.graduated} />
      </div>

      {/* Completion rates */}
      <Section title="Career Readiness Completion">
        <div className="space-y-3">
          <ProgressBar label="Resume (Reviewed/Final)" pct={data.completion.resume} />
          <ProgressBar label="LinkedIn (Complete)" pct={data.completion.linkedin} />
          <ProgressBar label="GitHub (Active)" pct={data.completion.github} />
        </div>
      </Section>

      {/* Program breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Section title="Students by Program">
          <BarChart
            data={data.byProgram.map((d) => ({
              label: PROGRAM_TYPE_LABELS[d.programType] ?? d.programType,
              value: d._count,
            }))}
            total={data.totals.total}
          />
        </Section>

        <Section title="Experience Type Breakdown">
          <BarChart
            data={data.expByType.map((d) => ({
              label: EXPERIENCE_TYPE_LABELS[d.type] ?? d.type,
              value: d._count,
            }))}
            total={data.expByType.reduce((sum, d) => sum + d._count, 0)}
          />
        </Section>
      </div>

      {/* Milestone completion */}
      <Section title="Milestone Completion">
        <BarChart
          data={data.milestoneByType.map((d) => ({
            label: MILESTONE_LABELS[d.type] ?? d.type,
            value: d._count,
          }))}
          total={data.totals.total}
        />
      </Section>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-5 py-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold text-gray-700">{title}</h2>
      {children}
    </div>
  )
}

function ProgressBar({ label, pct }: { label: string; pct: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-900">{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div className="h-2 rounded-full bg-blue-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function BarChart({ data, total }: { data: { label: string; value: number }[]; total: number }) {
  if (data.length === 0) return <p className="text-sm text-gray-400">No data yet.</p>
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.label}>
          <div className="mb-0.5 flex justify-between text-xs text-gray-600">
            <span>{d.label}</span>
            <span className="font-medium">{d.value}{total > 0 ? ` (${Math.round((d.value / total) * 100)}%)` : ''}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-1.5 rounded-full bg-blue-400"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
