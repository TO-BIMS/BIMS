import { currentUser } from '@/mocks/current-user';

import type { MockAuthorFields } from './mock-types';

/**
 * SPEC: 10 MockAPI 단계에서는 작성자 정보를 글·댓글에 복사해 저장한다.
 * 실서버에서는 서버가 세션으로 작성자를 정하고 뱃지는 조회 시 계산하므로 이 함수는 지운다.
 */
export const toMockAuthorFields = (): MockAuthorFields => {
  if (!currentUser) throw new Error('로그인한 회원만 작성할 수 있습니다.');
  return {
    authorId: currentUser.id,
    authorNickname: currentUser.nickname,
    authorBadges: currentUser.badges,
    authorWithdrawn: false,
  };
};
