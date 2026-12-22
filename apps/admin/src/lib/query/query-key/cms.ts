import type { AdminCmsPostListQuery } from '@/lib/schema/cms';

export const cmsPostKeys = {
  all: ['cms-posts'] as const,
  lists: () => [...cmsPostKeys.all, 'list'] as const,
  /** 유형·상태·검색어·쪽마다 따로 캐시한다. 삭제 뒤에는 lists()로 모두 무효화한다 */
  list: (query: AdminCmsPostListQuery) => [...cmsPostKeys.lists(), query] as const,
  detail: (postId: string) => [...cmsPostKeys.all, 'detail', postId] as const,
};
