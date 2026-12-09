import { auth, type MemberSession } from './auth';

// 회원 세션 헬퍼 (docs/specs/00-conventions.md "인증·권한 헬퍼").
// Route Handler에서: const result = await requireMember(request.headers); if (!result.ok) return result.response;

type ErrorCode = 'UNAUTHENTICATED' | 'FORBIDDEN';

export type SessionResult =
  { ok: true; session: MemberSession } | { ok: false; response: Response };

const errorResponse = (status: 401 | 403, code: ErrorCode, message: string): Response =>
  Response.json({ error: { code, message } }, { status });

/** 회원 세션. 없으면 null */
export const getMemberSession = async (headers: Headers): Promise<MemberSession | null> =>
  auth.api.getSession({ headers });

/** 회원 세션이 없으면 401 */
export const requireMember = async (headers: Headers): Promise<SessionResult> => {
  const session = await getMemberSession(headers);
  if (!session) {
    return { ok: false, response: errorResponse(401, 'UNAUTHENTICATED', '로그인이 필요합니다.') };
  }
  return { ok: true, session };
};

/** requireMember + 밴(BANNED) 회원이면 403 (글쓰기 등) */
export const requireActiveMember = async (headers: Headers): Promise<SessionResult> => {
  const result = await requireMember(headers);
  if (!result.ok) {
    return result;
  }
  if (result.session.user.status === 'BANNED') {
    return {
      ok: false,
      response: errorResponse(403, 'FORBIDDEN', '커뮤니티 이용이 제한된 계정입니다.'),
    };
  }
  return result;
};
