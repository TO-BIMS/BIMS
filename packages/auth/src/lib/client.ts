import { createAuthClient } from 'better-auth/client';

// 브라우저용 회원 Better Auth 클라이언트 (02번). 같은 출처의 /api/auth/*로 요청한다.
// 서버 인스턴스(DB)를 불러오지 않게 `@repo/auth/client`로 따로 내보낸다.
export const authClient = createAuthClient();
