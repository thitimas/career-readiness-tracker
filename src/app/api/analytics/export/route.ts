import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const students = await db.student.findMany({
      include: {
        readiness: true,
        assignedAdvisor: { select: { name: true } },
        _count: { select: { projects: true, experiences: true, certifications: true, milestones: true } },
      },
      orderBy: { lastName: 'asc' },
    })

    const headers = [
      'Student ID', 'First Name', 'Last Name', 'Email', 'Phone',
      'Program', 'Enrollment Status', 'Graduation Year', 'Assigned Advisor',
      'Job Search Status', 'Career Interests',
      'Resume Status', 'Resume URL',
      'LinkedIn Status', 'LinkedIn URL',
      'GitHub Status', 'GitHub URL', 'GitHub Username',
      'Projects', 'Experiences', 'Certifications', 'Milestones Achieved',
    ]

    const rows = students.map((s) => [
      s.studentId ?? '',
      s.firstName,
      s.lastName,
      s.email,
      s.phone ?? '',
      s.programType,
      s.enrollmentStatus,
      s.graduationYear ?? '',
      s.assignedAdvisor?.name ?? '',
      s.readiness?.jobSearchStatus ?? '',
      s.readiness?.careerInterests ?? '',
      s.readiness?.resumeStatus ?? '',
      s.readiness?.resumeUrl ?? '',
      s.readiness?.linkedinStatus ?? '',
      s.readiness?.linkedinUrl ?? '',
      s.readiness?.githubStatus ?? '',
      s.readiness?.githubUrl ?? '',
      s.readiness?.githubUsername ?? '',
      s._count.projects,
      s._count.experiences,
      s._count.certifications,
      s._count.milestones,
    ])

    const csvLines = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ]
    const csv = csvLines.join('\n')

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="students-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    })
  } catch (err) {
    console.error('[GET /api/analytics/export]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
