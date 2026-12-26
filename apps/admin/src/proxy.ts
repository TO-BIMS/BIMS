import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';

// 1차 관문: 관리자 세션 쿠키가 있는지만 본다. 유효한 세션·역할은 page와 API가 다시 확인한다 (docs/specs/03-proxy-access.md)
export const proxy = (request: NextRequest) => {
  // 'admin'은 lib/auth/auth.ts의 cookiePrefix와 같다. 그 파일은 불러올 때 DB를 열어 import하지 않는다.
  // 배포 환경의 __Secure- 쿠키도 getSessionCookie가 함께 찾는다
  if (getSessionCookie(request.headers, { cookiePrefix: 'admin' })) return NextResponse.next();
  return NextResponse.redirect(new URL('/login', request.url));
};

// 로그인 화면, API(401 JSON으로 응답), 정적 파일, robots.txt를 뺀 모든 화면
export const config = {
  matcher: ['/((?!login$|api(?:/|$)|_next/|favicon\\.ico$|robots\\.txt$).*)'],
};
