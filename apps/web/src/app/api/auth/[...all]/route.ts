import { memberAuthHandler } from '@repo/auth';

// 회원 Better Auth 핸들러 (/api/auth/*). qr은 핸들러 없이 같은 인스턴스로 세션만 읽는다.
export const { GET, POST } = memberAuthHandler;
