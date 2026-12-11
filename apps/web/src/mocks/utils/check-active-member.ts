import type { Me } from '@/lib/schema/me';
import { mockSession } from '@/mocks/data/me';

import { errorResponse } from './error-response';

/**
 * 쓰기 API 공통 검사 (00번 requireActiveMember): 비로그인 401, 밴 403.
 * 통과하면 { me }, 아니면 { response }(그대로 돌려준다).
 */
export const checkActiveMember = ():
  { me: Me; response?: never } | { me?: never; response: Response } => {
  const { me } = mockSession;
  if (!me) return { response: errorResponse(401, 'UNAUTHENTICATED', '로그인이 필요합니다.') };
  if (me.status === 'BANNED') {
    return { response: errorResponse(403, 'BANNED', '커뮤니티 이용이 제한된 계정입니다.') };
  }
  return { me };
};
