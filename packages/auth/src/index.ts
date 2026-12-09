// 서버 전용: "use client" 파일에서 import하면 빌드 오류가 난다.
import 'server-only';

export { auth, memberAuthHandler, type MemberSession } from './lib/auth';
export {
  getMemberSession,
  requireActiveMember,
  requireMember,
  type SessionResult,
} from './lib/session';
