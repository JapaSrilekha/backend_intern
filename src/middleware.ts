import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const sessionCookieName = 'api_fortress_session';
const protectedRoutes = ['/dashboard', '/tasks', '/docs', '/codegen'];

export function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get(sessionCookieName);
  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  // If there's no session cookie and the user is trying to access a protected route, redirect to login
  if (!sessionCookie && isProtectedRoute) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  // If there is a session cookie and the user is on the login page, redirect to dashboard
  if (sessionCookie && pathname === '/') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Match all routes except for static assets, /api routes, and Next.js specific files.
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
