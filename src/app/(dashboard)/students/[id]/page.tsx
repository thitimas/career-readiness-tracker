import { notFound } from 'next/navigation'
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
  EXPERIENCE_TYPE_LABELS,
} from '@/types'
import { MilestoneChecklist } from '@/components/students/milestone-checklist'
import { NotesList } from '@/components/students/notes-list'
import { AISummaryTab } from '@/components/students/ai-summary-tab'
import { DeleteStudentButton } from '@/components/students/delete-student-button'
import { PriorityBadge } from '@/components/students/priority-badge'

type Params = { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }

export default async function StudentDetailPage({ params, searchParams }: Params) {
  const { id } = await params
  const { tab = 'overview' } = await searchParams
  const session = await getServerSession(authOptions)
  const admin = isAdmin(session)

  const student = await db.student.findUnique({
    where: { id },
    include: {
      readiness: true,
      assignedAdvisor: { select: { id: true, name: true, email: true } },
      projects: { orderBy: { createdAt: 'desc' } },
      experiences: { orderBy: { startDate: 'desc' } },
      certifications: { orderBy: { issueDate: 'desc' } },
      milestones: {
        include: { recordedBy: { select: { id: true, name: true } } },
        orderBy: { completedAt: 'asc' },
      },
      notes: {
        include: { author: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      },
      aiSummaries: {
        include: { generatedByAdvisor: { select: { id: true, name: true } } },
        orderBy: { generatedAt: 'desc' },
      },
    },
  })

  if (!student) notFound()

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'readiness', label: 'Career & Readiness' },
    { key: 'projects', label: `Projects (${student.projects.length})` },
    { key: 'experience', label: `Experience (${student.experiences.length})` },
    { key: 'certifications', label: `Certifications (${student.certifications.length})` },
    { key: 'notes', label: `Notes (${student.notes.length})` },
    { key: 'ai', label: 'AI Summary' },
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Link href="/students" className="hover:text-gray-600">Students</Link>
            <span>/</span>
            <span>{student.firstName} {student.lastName}</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            {student.firstName} {student.lastName}
          </h1>
          <p className="text-sm text-gray-500">{student.email}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/students/${id}/edit`}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Edit
          </Link>
          {admin && <DeleteStudentButton studentId={id} />}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={`/students/${id}?tab=${t.key}`}
              className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                tab === t.key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        {tab === 'overview' && (
          <OverviewTab student={student} />
        )}
        {tab === 'readiness' && (
          <ReadinessTab student={student} sessionUserId={session?.user?.id ?? ''} />
        )}
        {tab === 'projects' && <ProjectsTab student={student} />}
        {tab === 'experience' && <ExperienceTab student={student} />}
        {tab === 'certifications' && <CertificationsTab student={student} />}
        {tab === 'notes' && (
          <NotesList
            studentId={id}
            notes={student.notes}
            currentUserId={session?.user?.id ?? ''}
            isAdmin={admin}
          />
        )}
        {tab === 'ai' && (
          <AISummaryTab studentId={id} summaries={student.aiSummaries} />
        )}
      </div>
    </div>
  )
}

// ── Tab components ─────────────────────────────────────────────────────────────

function OverviewTab({ student }: { student: Awaited<ReturnType<typeof db.student.findUnique>> & { assignedAdvisor: { name: string } | null } }) {
  if (!student) return null
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Student ID">{student.studentId ?? '—'}</Field>
        <Field label="Program">{PROGRAM_TYPE_LABELS[student.programType]}</Field>
        <Field label="Enrollment Status">
          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
            student.enrollmentStatus === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
          }`}>
            {ENROLLMENT_STATUS_LABELS[student.enrollmentStatus]}
          </span>
        </Field>
        <Field label="Priority Status">
          <PriorityBadge status={student.priorityStatus} />
        </Field>
        <Field label="Graduation Year">{student.graduationYear ?? '—'}</Field>
        <Field label="Phone">{student.phone ?? '—'}</Field>
        <Field label="Assigned Advisor">{student.assignedAdvisor?.name ?? '—'}</Field>
        <Field label="Created">{formatDate(student.createdAt)}</Field>
        <Field label="Last Updated">{formatDate(student.updatedAt)}</Field>
      </dl>

      <AdvisorActionPlanCard student={student} />
    </div>
  )
}

function AdvisorActionPlanCard({ student }: { student: { currentGoal: string | null; advisorAction: string | null; studentAction: string | null } }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-gray-700">Advisor Action Plan</h3>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Current Goal">{student.currentGoal ?? '—'}</Field>
        <Field label="Advisor Action">{student.advisorAction ?? '—'}</Field>
        <Field label="Student Action">{student.studentAction ?? '—'}</Field>
      </dl>
    </div>
  )
}

function ReadinessTab({ student, sessionUserId }: {
  student: NonNullable<Awaited<ReturnType<typeof db.student.findUnique>>> & {
    readiness: NonNullable<Awaited<ReturnType<typeof db.studentReadiness.findUnique>>> | null
    milestones: (NonNullable<Awaited<ReturnType<typeof db.careerMilestone.findMany>>>[number] & { recordedBy: { id: string; name: string } })[]
  }
  sessionUserId: string
}) {
  const r = student.readiness
  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-700">Career Information</h3>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Job Search Status">
            {r?.jobSearchStatus ? JOB_SEARCH_STATUS_LABELS[r.jobSearchStatus] : '—'}
          </Field>
          <Field label="Career Interests">{r?.careerInterests ?? '—'}</Field>
        </dl>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-700">Platform Status</h3>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Resume">
            <div className="space-y-0.5">
              <p>{r?.resumeStatus ?? 'NONE'}</p>
              {r?.resumeUrl && <a href={r.resumeUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">View Resume</a>}
            </div>
          </Field>
          <Field label="LinkedIn">
            <div className="space-y-0.5">
              <p>{r?.linkedinStatus ?? 'NONE'}</p>
              {r?.linkedinUrl && <a href={r.linkedinUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">View Profile</a>}
            </div>
          </Field>
          <Field label="GitHub">
            <div className="space-y-0.5">
              <p>{r?.githubStatus ?? 'NONE'}</p>
              {r?.githubUsername && <p className="text-xs text-gray-500">@{r.githubUsername}</p>}
              {r?.githubUrl && <a href={r.githubUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">View Profile</a>}
            </div>
          </Field>
        </dl>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-700">Career Milestones</h3>
        <MilestoneChecklist
          studentId={student.id}
          milestones={student.milestones}
          currentUserId={sessionUserId}
        />
      </section>
    </div>
  )
}

function ProjectsTab({ student }: { student: NonNullable<Awaited<ReturnType<typeof db.student.findUnique>>> & { projects: NonNullable<Awaited<ReturnType<typeof db.project.findMany>>> } }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Link href={`/students/${student.id}?tab=projects#add`} className="text-sm text-blue-600 hover:underline">
          + Add Project
        </Link>
      </div>
      {student.projects.length === 0 ? (
        <p className="text-sm text-gray-400">No projects recorded yet.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {student.projects.map((p) => (
            <div key={p.id} className="py-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900">{p.title}</p>
                  {p.description && <p className="mt-0.5 text-sm text-gray-600">{p.description}</p>}
                  {p.techStack.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {p.techStack.map((t) => (
                        <span key={t} className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">{t}</span>
                      ))}
                    </div>
                  )}
                  <div className="mt-1 flex gap-3 text-xs text-gray-400">
                    {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">Repo</a>}
                    {p.projectUrl && <a href={p.projectUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">Live</a>}
                  </div>
                </div>
                <span className="text-xs text-gray-400">{p.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ExperienceTab({ student }: { student: NonNullable<Awaited<ReturnType<typeof db.student.findUnique>>> & { experiences: NonNullable<Awaited<ReturnType<typeof db.experience.findMany>>> } }) {
  return (
    <div className="space-y-3">
      {student.experiences.length === 0 ? (
        <p className="text-sm text-gray-400">No experience recorded yet.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {student.experiences.map((e) => (
            <div key={e.id} className="py-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{e.role}</p>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600">
                      {EXPERIENCE_TYPE_LABELS[e.type]}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{e.organization}</p>
                  <p className="text-xs text-gray-400">
                    {e.startDate ? formatDate(e.startDate) : 'TBD'} –{' '}
                    {e.endDate ? formatDate(e.endDate) : 'Present'}
                    {e.isPaid === true && ' · Paid'}
                    {e.isRemote === true && ' · Remote'}
                  </p>
                  {e.notes && <p className="mt-1 text-sm text-gray-500">{e.notes}</p>}
                </div>
                <span className="text-xs text-gray-400">{e.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CertificationsTab({ student }: { student: NonNullable<Awaited<ReturnType<typeof db.student.findUnique>>> & { certifications: NonNullable<Awaited<ReturnType<typeof db.certification.findMany>>> } }) {
  return (
    <div className="space-y-3">
      {student.certifications.length === 0 ? (
        <p className="text-sm text-gray-400">No certifications recorded yet.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {student.certifications.map((c) => (
            <div key={c.id} className="py-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900">{c.name}</p>
                  {c.issuer && <p className="text-sm text-gray-600">{c.issuer}</p>}
                  <p className="text-xs text-gray-400">
                    {c.issueDate ? `Issued ${formatDate(c.issueDate)}` : ''}
                    {c.expiryDate ? ` · Expires ${formatDate(c.expiryDate)}` : ''}
                  </p>
                  {c.credentialUrl && (
                    <a href={c.credentialUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">
                      View Credential
                    </a>
                  )}
                </div>
                <span className="text-xs text-gray-400">{c.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm text-gray-900">{children}</dd>
    </div>
  )
}
