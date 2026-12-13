import { apiErrors } from '@repo/api';

import { auth, type MemberSession } from './auth';
import { isBannedMember } from './is-banned-member';

// 회원 세션 헬퍼 (docs/specs/00-conventions.md "인증·권한 헬퍼").
// 실패하면 ApiError를 던지고, createRouteHandler(@repo/api)가 00번 실패 응답으로 바꾼다.
// Route Handler에서: const session = await requireActiveMember(request.headers);

/** 회원 세션. 없으면 null */
export const getMemberSession = async (headers: Headers): Promise<MemberSession | null> =>
  auth.api.getSession({ headers });

/** 회원 세션이 없으면 401 UNAUTHENTICATED */
export const requireMember = async (headers: Headers): Promise<MemberSession> => {
  const session = await getMemberSession(headers);
  if (!session) {
    throw apiErrors.unauthenticated();
  }
  return session;
};

/** requireMember + 밴 회원이면 403 BANNED (글쓰기 등) */
export const requireActiveMember = async (headers: Headers): Promise<MemberSession> => {
  const session = await requireMember(headers);
  if (isBannedMember(session.user)) {
    throw apiErrors.banned();
  }
  return session;
};
