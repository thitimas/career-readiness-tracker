import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { createNoteSchema } from '@/lib/validations/students'
import type { NoteType } from '@/generated/prisma/client'

type Params = { params: Promise<{ id: string }> }

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const noteType = req.nextUrl.searchParams.get('noteType') as NoteType | null
    const notes = await db.advisorNote.findMany({
      where: { studentId: id, ...(noteType ? { noteType } : {}) },
      include: { author: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ data: notes })
  } catch (err) {
    console.error('[GET /api/students/[id]/notes]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const body = await req.json()
    const parsed = createNoteSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const note = await db.advisorNote.create({
      data: { ...parsed.data, studentId: id, authorId: session.user.id },
      include: { author: { select: { id: true, name: true } } },
    })
    return NextResponse.json({ data: note }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/students/[id]/notes]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
