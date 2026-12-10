import { currentUser } from '@/mocks/current-user';
import type { Author } from '@/types';

/**
 * 현재 회원 정보.
 * 지금은 mocks/current-user.ts 상수를 돌려주고, 회원 세션(GET /api/me)이 생기면 이 훅 안만 바꾼다.
 * 화면은 반환값(user, author, isLoggedIn, isBanned, canWrite)만 쓴다.
 */
export const useCurrentUser = () => {
  const user = currentUser;
  const isLoggedIn = user !== null;
  const isBanned = user?.status === 'BANNED';
  // 글·댓글 작성·수정·삭제는 활성 회원만 (docs/specs/10 API 표 "작성자(활성)")
  const canWrite = isLoggedIn && !isBanned;

  const author: Author | null = user
    ? {
        id: user.id,
        nickname: user.nickname,
        badges: user.badges,
        withdrawn: false,
        banned: user.status === 'BANNED',
      }
    : null;

  return { user, author, isLoggedIn, isBanned, canWrite };
};
