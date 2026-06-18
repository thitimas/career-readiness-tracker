import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { createProjectSchema } from '@/lib/validations/students'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const projects = await db.project.findMany({
      where: { studentId: id },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ data: projects })
  } catch (err) {
    console.error('[GET /api/students/[id]/projects]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const body = await req.json()
    const parsed = createProjectSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const project = await db.project.create({ data: { ...parsed.data, studentId: id } })
    return NextResponse.json({ data: project }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/students/[id]/projects]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
