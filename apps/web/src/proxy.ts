import { hasMemberSessionCookie } from '@repo/auth/session-cookie';
import { NextResponse, type NextRequest } from 'next/server';

// 1차 관문: 세션 쿠키가 있는지만 본다. 유효한 세션·밴·내 글인지는 page와 API가 다시 확인한다 (docs/specs/03-proxy-access.md)
export const proxy = (request: NextRequest) => {
  if (hasMemberSessionCookie(request.headers)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('returnTo', `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
};

// 로그인이 필요한 경로만 적는다. 새 회원 전용 화면은 여기에 더한다
export const config = {
  matcher: ['/mypage/:path*', '/board/write', '/board/:id/edit'],
};
