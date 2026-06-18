import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { csvImportRowSchema } from '@/lib/validations/students'
import { isAdmin } from '@/lib/permissions'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!isAdmin(session)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const body = await req.json()
    const { rows, preview } = body as { rows: Record<string, string>[]; preview?: boolean }

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'No rows provided' }, { status: 400 })
    }

    // Validate all rows
    const results = rows.map((row, i) => {
      const parsed = csvImportRowSchema.safeParse({
        ...row,
        graduationYear: row.graduationYear ? Number(row.graduationYear) : undefined,
      })
      return { row: i + 2, valid: parsed.success, data: parsed.success ? parsed.data : null, error: parsed.success ? null : parsed.error.flatten() }
    })

    const errors = results.filter((r) => !r.valid)
    if (errors.length > 0) {
      return NextResponse.json({ error: 'Validation errors', details: errors }, { status: 422 })
    }

    // If preview mode, return validated data without persisting
    if (preview) {
      return NextResponse.json({ data: { rows: results.map((r) => r.data), count: results.length } })
    }

    // Upsert students
    let created = 0
    let updated = 0
    for (const result of results) {
      if (!result.data) continue
      const { email, ...rest } = result.data
      const existing = await db.student.findUnique({ where: { email: email.toLowerCase() } })
      if (existing) {
        await db.student.update({ where: { email: email.toLowerCase() }, data: rest })
        updated++
      } else {
        await db.student.create({
          data: { ...rest, email: email.toLowerCase(), readiness: { create: {} } },
        })
        created++
      }
    }

    return NextResponse.json({ data: { created, updated, total: created + updated } })
  } catch (err) {
    console.error('[POST /api/students/import]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
