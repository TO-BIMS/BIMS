import { NextResponse, type NextRequest } from 'next/server';

// 골격: 아직 아무것도 막지 않고 통과시킨다.
// 접근 규칙은 docs/specs/03-proxy-access.md 작업에서 추가한다.
export const proxy = (_request: NextRequest) => NextResponse.next();

export const config = {
  // 정적 파일과 Next 내부 경로는 제외
  matcher: ['/((?!_next/static|_next/image|favicon.ico|mockServiceWorker.js).*)'],
};
