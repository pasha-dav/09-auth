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

  if (!accessToken && refreshToken) {
    try {
      const response = await checkSession();
      isAuthenticated = response.data.success;
      newCookies = response.headers['set-cookie'] ?? [];
    } catch {
      isAuthenticated = false;
    }
  }

  // Оновлені токени мають бачити і поточний рендер, і браузер
  for (const cookie of newCookies) {
    const { name, value } = parseSetCookie(cookie);
    if (value) request.cookies.set(name, value);
  }

  let response: NextResponse;

  if (isPrivate && !isAuthenticated) {
    response = NextResponse.redirect(new URL('/sign-in', request.url));
  } else if (isPublic && isAuthenticated) {
    response = NextResponse.redirect(new URL('/profile', request.url));
  } else {
    response = NextResponse.next({ request: { headers: request.headers } });
  }

  for (const cookie of newCookies) {
    response.headers.append('Set-Cookie', cookie);
  }

  return response;
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};
