import { adminAuthHandler } from '@/lib/auth';

// 관리자 Better Auth 핸들러 (/api/auth/*). 쿠키 prefix admin, 회원과 분리.
export const { GET, POST } = adminAuthHandler;
