import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { buildPaginationMeta } from '@/lib/utils'
import { createStudentSchema, studentListQuerySchema } from '@/lib/validations/students'
import { isAdmin } from '@/lib/permissions'
import type { Prisma } from '@/generated/prisma/client'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const parsed = studentListQuerySchema.safeParse(Object.fromEntries(searchParams))
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { search, program, status, jobSearchStatus, advisorId, page, limit, sort, order } =
      parsed.data

    const where: Prisma.StudentWhereInput = {}

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { studentId: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (program) where.programType = program
    if (status) where.enrollmentStatus = status
    if (advisorId) where.assignedAdvisorId = advisorId
    if (jobSearchStatus) {
      where.readiness = { jobSearchStatus }
    }

    const [students, total] = await Promise.all([
      db.student.findMany({
        where,
        include: {
          readiness: { select: { jobSearchStatus: true, resumeStatus: true, linkedinStatus: true, githubStatus: true } },
          assignedAdvisor: { select: { id: true, name: true } },
          _count: { select: { milestones: true, notes: true } },
        },
        orderBy: sort === 'firstName' || sort === 'lastName' || sort === 'email'
          ? { [sort]: order }
          : { [sort]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.student.count({ where }),
    ])

    return NextResponse.json({ data: { students, meta: buildPaginationMeta(total, page, limit) } })
  } catch (err) {
    console.error('[GET /api/students]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!isAdmin(session)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const body = await req.json()
    const parsed = createStudentSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { email, ...rest } = parsed.data
    const existing = await db.student.findUnique({ where: { email: email.toLowerCase() } })
    if (existing) {
      return NextResponse.json({ error: 'A student with this email already exists' }, { status: 409 })
    }

    const student = await db.student.create({
      data: {
        ...rest,
        email: email.toLowerCase(),
        readiness: { create: {} },
      },
    })

    return NextResponse.json({ data: student }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/students]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
