import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { updateNoteSchema } from '@/lib/validations/students'
import { isAdmin } from '@/lib/permissions'

type Params = { params: Promise<{ id: string; nid: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id, nid } = await params
    const note = await db.advisorNote.findFirst({ where: { id: nid, studentId: id } })
    if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (!isAdmin(session) && note.authorId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    const body = await req.json()
    const parsed = updateNoteSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const updated = await db.advisorNote.update({
      where: { id: nid },
      data: parsed.data,
      include: { author: { select: { id: true, name: true } } },
    })
    return NextResponse.json({ data: updated })
  } catch (err) {
    console.error('[PATCH /api/students/[id]/notes/[nid]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id, nid } = await params
    const note = await db.advisorNote.findFirst({ where: { id: nid, studentId: id } })
    if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (!isAdmin(session) && note.authorId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    await db.advisorNote.delete({ where: { id: nid } })
    return NextResponse.json({ data: { message: 'Deleted' } })
  } catch (err) {
    console.error('[DELETE /api/students/[id]/notes/[nid]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
