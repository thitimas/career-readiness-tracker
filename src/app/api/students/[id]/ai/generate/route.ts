import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { generateStudentSummary } from '@/lib/ai'
import type { StudentDetail } from '@/types'

type Params = { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    const student = await db.student.findUnique({
      where: { id },
      include: {
        readiness: true,
        assignedAdvisor: { select: { id: true, name: true, email: true } },
        projects: true,
        experiences: true,
        certifications: true,
        milestones: true,
        notes: { include: { author: { select: { id: true, name: true } } }, take: 5, orderBy: { createdAt: 'desc' } },
        aiSummaries: { where: { isLatest: true }, take: 1 },
        _count: { select: { projects: true, experiences: true, certifications: true, milestones: true, notes: true } },
      },
    })

    if (!student) return NextResponse.json({ error: 'Student not found' }, { status: 404 })

    const summaryContent = await generateStudentSummary(student as StudentDetail)

    // Mark previous summaries as not latest
    await db.aISummary.updateMany({
      where: { studentId: id, isLatest: true },
      data: { isLatest: false },
    })

    const summary = await db.aISummary.create({
      data: {
        studentId: id,
        generatedByAdvisorId: session.user.id,
        summaryContent,
        isLatest: true,
      },
    })

    return NextResponse.json({ data: summary }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    if (message.includes('LLM_API_KEY')) {
      return NextResponse.json({ error: 'AI summary is not configured yet' }, { status: 503 })
    }
    console.error('[POST /api/students/[id]/ai/generate]', err)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
