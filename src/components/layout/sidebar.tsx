'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { cn, getInitials } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/students', label: 'Students' },
  { href: '/analytics', label: 'Analytics' },
]

const adminNavItems = [{ href: '/admin/users', label: 'User Management' }]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'ADMIN'

  return (
    <aside className="flex h-full w-64 flex-col border-r border-gray-200 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-gray-200 px-6">
        <span className="text-sm font-semibold text-gray-900">CS Career Tracker</span>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
        <p className="mb-1 px-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Main
        </p>
        {navItems.map((item) => (
          <NavLink key={item.href} href={item.href} label={item.label} pathname={pathname} />
        ))}

        {isAdmin && (
          <>
            <p className="mb-1 mt-4 px-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Admin
            </p>
            {adminNavItems.map((item) => (
              <NavLink key={item.href} href={item.href} label={item.label} pathname={pathname} />
            ))}
          </>
        )}
      </nav>

      {/* User footer */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-700">
            {getInitials(session?.user?.name ?? 'U')}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900">{session?.user?.name}</p>
            <p className="truncate text-xs text-gray-500">
              {session?.user?.role === 'ADMIN' ? 'Administrator' : 'Advisor'}
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Link
            href="/profile"
            className="flex-1 rounded-md px-2 py-1.5 text-center text-xs text-gray-600 hover:bg-gray-100"
          >
            Profile
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="flex-1 rounded-md px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-100"
          >
            Sign out
          </button>
        </div>
      </div>
    </aside>
  )
}

function NavLink({
  href,
  label,
  pathname,
}: {
  href: string
  label: string
  pathname: string
}) {
  const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))

  return (
    <Link
      href={href}
      className={cn(
        'rounded-md px-3 py-2 text-sm transition-colors',
        isActive
          ? 'bg-blue-50 font-medium text-blue-700'
          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
      )}
    >
      {label}
    </Link>
  )
}
