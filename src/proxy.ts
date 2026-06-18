export { default as proxy } from 'next-auth/middleware'

export const config = {
  // Only protect UI pages — API routes handle auth themselves via getServerSession
  matcher: [
    '/((?!login|api/|_next/static|_next/image|favicon.ico).*)',
  ],
}
