import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { updateProjectSchema } from '@/lib/validations/students'

type Params = { params: Promise<{ id: string; pid: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id, pid } = await params
    const project = await db.project.findFirst({ where: { id: pid, studentId: id } })
    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const body = await req.json()
    const parsed = updateProjectSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const updated = await db.project.update({ where: { id: pid }, data: parsed.data })
    return NextResponse.json({ data: updated })
  } catch (err) {
    console.error('[PATCH /api/students/[id]/projects/[pid]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id, pid } = await params
    const project = await db.project.findFirst({ where: { id: pid, studentId: id } })
    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await db.project.delete({ where: { id: pid } })
    return NextResponse.json({ data: { message: 'Deleted' } })
  } catch (err) {
    console.error('[DELETE /api/students/[id]/projects/[pid]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
