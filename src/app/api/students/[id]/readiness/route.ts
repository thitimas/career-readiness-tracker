import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { updateReadinessSchema } from '@/lib/validations/students'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const readiness = await db.studentReadiness.findUnique({ where: { studentId: id } })
    if (!readiness) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    return NextResponse.json({ data: readiness })
  } catch (err) {
    console.error('[GET /api/students/[id]/readiness]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const body = await req.json()
    const parsed = updateReadinessSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const readiness = await db.studentReadiness.upsert({
      where: { studentId: id },
      update: parsed.data,
      create: { studentId: id, ...parsed.data },
    })

    return NextResponse.json({ data: readiness })
  } catch (err) {
    console.error('[PATCH /api/students/[id]/readiness]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
