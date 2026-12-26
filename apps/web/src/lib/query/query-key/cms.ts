import type { CmsPostCard } from '@/lib/schema/cms';

export const cmsPostKeys = {
  all: ['cms-posts'] as const,
  /** 뉴스·인터뷰를 type으로 나누고, 검색어·쪽마다 따로 캐시한다 */
  list: (type: CmsPostCard['type'], page: number, q = '') =>
    [...cmsPostKeys.all, 'list', type, q, page] as const,
  /** 메인 홈 최신 n개. 목록 쪽과 limit이 달라 따로 캐시한다 */
  latest: (type: CmsPostCard['type'], limit: number) =>
    [...cmsPostKeys.all, 'latest', type, limit] as const,
  detail: (postId: string) => [...cmsPostKeys.all, 'detail', postId] as const,
};

export const bannerKeys = {
  all: ['banners'] as const,
  list: () => [...bannerKeys.all, 'list'] as const,
};
