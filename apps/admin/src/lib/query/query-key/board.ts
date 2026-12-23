import type { AdminPostListQuery } from '@/lib/schema/board';

export const postKeys = {
  all: ['board-posts'] as const,
  /** 상태·검색어·쪽마다 따로 캐시한다. 숨김·삭제 뒤에는 all로 모두 무효화한다 */
  list: (query: AdminPostListQuery) => [...postKeys.all, 'list', query] as const,
};
