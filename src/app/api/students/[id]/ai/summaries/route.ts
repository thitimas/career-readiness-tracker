import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const summaries = await db.aISummary.findMany({
      where: { studentId: id },
      include: { generatedByAdvisor: { select: { id: true, name: true } } },
      orderBy: { generatedAt: 'desc' },
    })
    return NextResponse.json({ data: summaries })
  } catch (err) {
    console.error('[GET /api/students/[id]/ai/summaries]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
