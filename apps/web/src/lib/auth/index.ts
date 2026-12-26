// 회원 세션 헬퍼. 구현은 @repo/auth(회원 Better Auth 인스턴스, web·qr 공용).
// 실패하면 ApiError(401 UNAUTHENTICATED, 403 BANNED)를 던진다 → createRouteHandler(@repo/api)가 응답으로 바꾼다.
// requireLinkedStudent는 students 작업에서 추가한다(docs/specs/00-conventions.md).
export {
  auth,
  getMemberSession,
  isBannedMember,
  isSafeReturnTo,
  requireActiveMember,
  requireMember,
  type MemberSession,
} from '@repo/auth';
