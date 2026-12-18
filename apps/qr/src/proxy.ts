import { hasMemberSessionCookie } from '@repo/auth/session-cookie';
import { NextResponse, type NextRequest } from 'next/server';

// 1차 관문: 세션 쿠키가 있는지만 본다. 연동 수강생인지는 page와 API가 확인한다 (docs/specs/03-proxy-access.md)
export const proxy = (request: NextRequest) => {
  const webUrl = process.env.APP_BASE_URL;
  // Preview에는 APP_BASE_URL이 없어 보낼 로그인 주소가 없다
  if (!webUrl || hasMemberSessionCookie(request.headers)) return NextResponse.next();

  const loginUrl = new URL('/login', webUrl);
  loginUrl.searchParams.set('returnTo', request.nextUrl.href);
  return NextResponse.redirect(loginUrl);
};

export const config = {
  matcher: ['/'],
};
