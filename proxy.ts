import { parseSetCookie } from 'cookie';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { checkSession } from '@/lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

const matches = (pathname: string, routes: string[]) =>
  routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPrivate = matches(pathname, privateRoutes);
  const isPublic = matches(pathname, publicRoutes);

  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;
  const refreshToken = cookieStore.get('refreshToken')?.value;

  let isAuthenticated = Boolean(accessToken);
  let newCookies: string[] = [];

  if (accessToken === undefined && refreshToken) {
    try {
      const response = await checkSession();
      newCookies = response.headers['set-cookie'] ?? [];
      isAuthenticated = response.data.success && newCookies.length > 0;
    } catch {
      isAuthenticated = false;
    }
  }

  let response = NextResponse.next();

  if (isPrivate && isAuthenticated === false) {
    response = NextResponse.redirect(new URL('/sign-in', request.url));
  } else if (isPublic && isAuthenticated) {
    response = NextResponse.redirect(new URL('/', request.url));
  } else if (newCookies.length > 0) {
    // Повторний запит тієї ж сторінки: браузер надішле вже оновлені токени
    response = NextResponse.redirect(request.url);
  }

  for (const cookie of newCookies) {
    const parsed = parseSetCookie(cookie);

    if (parsed.value) {
      response.cookies.set(parsed.name, parsed.value, parsed);
    }
  }

  return response;
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};
