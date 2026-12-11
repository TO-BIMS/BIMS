import type { BoardAuthor } from '@/lib/schema/board';

import type { MockAuthorFields } from './mock-types';

/** 10번 `BoardAuthor`. 탈퇴면 nickname null·badges []. 밴 상태·작성자 id는 담지 않는다 */
export const toAuthor = (raw: MockAuthorFields): BoardAuthor => {
  const withdrawn = Boolean(raw.authorWithdrawn);
  return {
    nickname: withdrawn ? null : raw.authorNickname,
    badges: !withdrawn && Array.isArray(raw.authorBadges) ? raw.authorBadges : [],
    withdrawn,
  };
};
