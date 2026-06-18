import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { updateCertificationSchema } from '@/lib/validations/students'

type Params = { params: Promise<{ id: string; cid: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id, cid } = await params
    const record = await db.certification.findFirst({ where: { id: cid, studentId: id } })
    if (!record) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const body = await req.json()
    const parsed = updateCertificationSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const updated = await db.certification.update({ where: { id: cid }, data: parsed.data })
    return NextResponse.json({ data: updated })
  } catch (err) {
    console.error('[PATCH /api/students/[id]/certifications/[cid]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id, cid } = await params
    const record = await db.certification.findFirst({ where: { id: cid, studentId: id } })
    if (!record) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await db.certification.delete({ where: { id: cid } })
    return NextResponse.json({ data: { message: 'Deleted' } })
  } catch (err) {
    console.error('[DELETE /api/students/[id]/certifications/[cid]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
