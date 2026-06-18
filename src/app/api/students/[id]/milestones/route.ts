import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { createMilestoneSchema } from '@/lib/validations/students'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const milestones = await db.careerMilestone.findMany({
      where: { studentId: id },
      include: { recordedBy: { select: { id: true, name: true } } },
      orderBy: { completedAt: 'desc' },
    })
    return NextResponse.json({ data: milestones })
  } catch (err) {
    console.error('[GET /api/students/[id]/milestones]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const body = await req.json()
    const parsed = createMilestoneSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

    const milestone = await db.careerMilestone.create({
      data: {
        ...parsed.data,
        studentId: id,
        recordedById: session.user.id,
        completedAt: new Date(parsed.data.completedAt),
      },
    })
    return NextResponse.json({ data: milestone }, { status: 201 })
  } catch (err: unknown) {
    if ((err as { code?: string }).code === 'P2002') {
      return NextResponse.json({ error: 'This milestone is already recorded for this student' }, { status: 409 })
    }
    console.error('[POST /api/students/[id]/milestones]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
