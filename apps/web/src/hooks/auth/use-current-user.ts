import { useQuery } from '@tanstack/react-query';

import { meQueryOptions } from '@/lib/query/query-options/me';

/**
 * 현재 회원 정보 (GET /api/me, 개발 중에는 MSW가 src/mocks/data/me 값으로 응답).
 * 화면은 반환값(user, isLoggedIn, isBanned, canWrite, isPending, error, refetch)만 쓴다.
 */
export const useCurrentUser = () => {
  const { data, isPending, error, refetch } = useQuery(meQueryOptions());
  const user = data ?? null;
  const isLoggedIn = user !== null;
  const isBanned = user?.status === 'BANNED';
  // 글·댓글 작성·수정·삭제는 활성 회원만 (docs/specs/10 API 표 "작성자(활성)")
  const canWrite = isLoggedIn && !isBanned;

  return { user, isLoggedIn, isBanned, canWrite, isPending, error, refetch };
};
