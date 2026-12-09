// 회원 세션 헬퍼. 구현은 @repo/auth(회원 Better Auth 인스턴스, web·qr 공용).
// requireLinkedStudent는 students 작업에서 추가한다(docs/specs/00-conventions.md).
export {
  getMemberSession,
  requireActiveMember,
  requireMember,
  type MemberSession,
  type SessionResult,
} from '@repo/auth';
