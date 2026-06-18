import { type Session } from 'next-auth'

export function isAdmin(session: Session | null): boolean {
  return session?.user?.role === 'ADMIN'
}

export function isAdvisor(session: Session | null): boolean {
  return session?.user?.role === 'ADVISOR' || isAdmin(session)
}

export function requireAdmin(session: Session | null): void {
  if (!isAdmin(session)) {
    throw new Error('FORBIDDEN')
  }
}

export function requireAdvisor(session: Session | null): void {
  if (!isAdvisor(session)) {
    throw new Error('FORBIDDEN')
  }
}
