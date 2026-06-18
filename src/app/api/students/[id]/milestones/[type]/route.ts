import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { isAdmin } from '@/lib/permissions'
import type { MilestoneType } from '@/generated/prisma/client'

type Params = { params: Promise<{ id: string; type: string }> }

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id, type } = await params
    const milestone = await db.careerMilestone.findUnique({
      where: { studentId_type: { studentId: id, type: type as MilestoneType } },
    })
    if (!milestone) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Only admin or the advisor who recorded it can un-mark
    if (!isAdmin(session) && milestone.recordedById !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await db.careerMilestone.delete({
      where: { studentId_type: { studentId: id, type: type as MilestoneType } },
    })
    return NextResponse.json({ data: { message: 'Milestone removed' } })
  } catch (err) {
    console.error('[DELETE /api/students/[id]/milestones/[type]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
