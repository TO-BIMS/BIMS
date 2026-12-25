import type { ApplicationListQuery } from '@/lib/schema/applications';

/** 필터·검색어·쪽마다 따로 캐시한다 */
export const applicationKeys = {
  all: ['applications'] as const,
  list: (query: ApplicationListQuery) => [...applicationKeys.all, 'list', query] as const,
  detail: (id: string) => [...applicationKeys.all, 'detail', id] as const,
};
