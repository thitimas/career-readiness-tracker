import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { updateUserSchema, changePasswordSchema } from '@/lib/validations/users'
import { isAdmin } from '@/lib/permissions'
import bcrypt from 'bcryptjs'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const isSelf = session.user.id === id

    // Admins can update anyone; users can only update themselves (password change handled separately)
    if (!isAdmin(session) && !isSelf) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()

    // Password change path
    if ('currentPassword' in body) {
      const parsed = changePasswordSchema.safeParse(body)
      if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

      const user = await db.user.findUnique({ where: { id } })
      if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

      const match = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash)
      if (!match) return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })

      const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12)
      await db.user.update({ where: { id }, data: { passwordHash } })
      return NextResponse.json({ data: { message: 'Password updated' } })
    }

    // Profile update path (admin only for role/isActive changes)
    const parsed = updateUserSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

    // Non-admins cannot change role or active status
    if (!isAdmin(session)) {
      delete parsed.data.role
      delete parsed.data.isActive
    }

    const updated = await db.user.update({
      where: { id },
      data: parsed.data,
      select: { id: true, email: true, name: true, role: true, isActive: true },
    })
    return NextResponse.json({ data: updated })
  } catch (err) {
    console.error('[PATCH /api/users/[id]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!isAdmin(session)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const { id } = await params
    if (session.user.id === id) {
      return NextResponse.json({ error: 'Cannot deactivate your own account' }, { status: 400 })
    }

    const user = await db.user.findUnique({ where: { id } })
    if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    await db.user.update({ where: { id }, data: { isActive: false } })
    return NextResponse.json({ data: { message: 'User deactivated' } })
  } catch (err) {
    console.error('[DELETE /api/users/[id]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
