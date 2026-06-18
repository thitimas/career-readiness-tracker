import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { createExperienceSchema } from '@/lib/validations/students'
import type { ExperienceType } from '@/generated/prisma/client'

type Params = { params: Promise<{ id: string }> }

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const type = req.nextUrl.searchParams.get('type') as ExperienceType | null
    const experiences = await db.experience.findMany({
      where: { studentId: id, ...(type ? { type } : {}) },
      orderBy: { startDate: 'desc' },
    })
    return NextResponse.json({ data: experiences })
  } catch (err) {
    console.error('[GET /api/students/[id]/experiences]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const body = await req.json()
    const parsed = createExperienceSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    const experience = await db.experience.create({ data: { ...parsed.data, studentId: id } })
    return NextResponse.json({ data: experience }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/students/[id]/experiences]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
