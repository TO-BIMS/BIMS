import { apiErrors } from '@repo/api';
import { connectDB, memberUsers, toObjectId } from '@repo/db';
import { isBannedMember } from '@repo/db/constants';
import { cache } from 'react';

import { auth, type MemberSession } from './auth';
import { hasMemberSessionCookie } from './has-member-session-cookie';

// 회원 세션 헬퍼 (docs/specs/00-conventions.md "인증·권한 헬퍼").
// 실패하면 ApiError를 던지고, createRouteHandler(@repo/api)가 00번 실패 응답으로 바꾼다.
// Route Handler에서: const session = await requireActiveMember(request.headers);

/** 회원 세션. 없으면 null. layout과 page가 함께 불러도 요청 하나에 한 번만 조회한다 */
export const getMemberSession = cache(async (headers: Headers): Promise<MemberSession | null> => {
  // 첫 연결이 실패한 client는 connect()를 다시 불러야 회복한다. Better Auth는 부르지 않으므로 먼저 연결한다.
  // 비회원은 DB 없이 null이 나오므로, DB가 끊겨도 비회원 화면이 막히지 않게 연결하지 않는다
  if (hasMemberSessionCookie(headers)) await connectDB();
  return auth.api.getSession({ headers });
});

/** 회원 세션이 없으면 401 UNAUTHENTICATED */
export const requireMember = async (headers: Headers): Promise<MemberSession> => {
  const session = await getMemberSession(headers);
  if (!session) {
    throw apiErrors.unauthenticated();
  }
  return session;
};

/** requireMember + 밴 중인 회원이면 403 BANNED (글쓰기 등). 밴 기간이 지났으면 통과 */
export const requireActiveMember = async (headers: Headers): Promise<MemberSession> => {
  const session = await requireMember(headers);
  if (session.user.status !== 'BANNED') {
    return session;
  }
  // ban은 Better Auth 추가 필드가 아니라 세션 user에 없다. 만료 확인을 위해 문서에서 읽는다.
  const user = await memberUsers().findOne(
    { _id: toObjectId(session.user.id) },
    { projection: { status: 1, ban: 1 } },
  );
  if (user && isBannedMember(user)) {
    throw apiErrors.banned();
  }
  return session;
};
