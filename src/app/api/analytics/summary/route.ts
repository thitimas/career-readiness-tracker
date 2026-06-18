import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const [
      totalStudents,
      activeStudents,
      graduatedStudents,
      byProgram,
      experienceByType,
      milestoneByType,
      recentNotes,
    ] = await Promise.all([
      db.student.count(),
      db.student.count({ where: { enrollmentStatus: 'ACTIVE' } }),
      db.student.count({ where: { enrollmentStatus: 'GRADUATED' } }),
      db.student.groupBy({ by: ['programType'], _count: true }),
      db.experience.groupBy({ by: ['type'], _count: true }),
      db.careerMilestone.groupBy({ by: ['type'], _count: true }),
      db.advisorNote.count({
        where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
      }),
    ])

    // Compute resume completion %
    const resumeCompleted = await db.studentReadiness.count({
      where: { resumeStatus: { in: ['REVIEWED', 'FINAL'] } },
    })
    const linkedinComplete = await db.studentReadiness.count({
      where: { linkedinStatus: 'COMPLETE' },
    })
    const githubActive = await db.studentReadiness.count({
      where: { githubStatus: 'ACTIVE' },
    })
    const placed = await db.studentReadiness.count({
      where: { jobSearchStatus: { in: ['OFFER_RECEIVED', 'PLACED'] } },
    })

    const milestonesThisMonth = await db.careerMilestone.count({
      where: { completedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
    })

    return NextResponse.json({
      data: {
        totals: { total: totalStudents, active: activeStudents, graduated: graduatedStudents },
        completion: {
          resume: totalStudents ? Math.round((resumeCompleted / totalStudents) * 100) : 0,
          linkedin: totalStudents ? Math.round((linkedinComplete / totalStudents) * 100) : 0,
          github: totalStudents ? Math.round((githubActive / totalStudents) * 100) : 0,
          placed: totalStudents ? Math.round((placed / totalStudents) * 100) : 0,
        },
        byProgram,
        experienceByType,
        milestoneByType,
        activity: { recentNotes, milestonesThisMonth },
      },
    })
  } catch (err) {
    console.error('[GET /api/analytics/summary]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
