import type { CmsPostCard } from '@/lib/schema/cms';

export const cmsPostKeys = {
  all: ['cms-posts'] as const,
  /** 뉴스·인터뷰를 type으로 나누고, 검색어·쪽마다 따로 캐시한다 */
  list: (type: CmsPostCard['type'], page: number, q = '') =>
    [...cmsPostKeys.all, 'list', type, q, page] as const,
  detail: (postId: string) => [...cmsPostKeys.all, 'detail', postId] as const,
};
