import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { updateExperienceSchema } from '@/lib/validations/students'

type Params = { params: Promise<{ id: string; eid: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id, eid } = await params
    const record = await db.experience.findFirst({ where: { id: eid, studentId: id } })
    if (!record) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const body = await req.json()
    const parsed = updateExperienceSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const updated = await db.experience.update({ where: { id: eid }, data: parsed.data })
    return NextResponse.json({ data: updated })
  } catch (err) {
    console.error('[PATCH /api/students/[id]/experiences/[eid]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id, eid } = await params
    const record = await db.experience.findFirst({ where: { id: eid, studentId: id } })
    if (!record) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await db.experience.delete({ where: { id: eid } })
    return NextResponse.json({ data: { message: 'Deleted' } })
  } catch (err) {
    console.error('[DELETE /api/students/[id]/experiences/[eid]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
