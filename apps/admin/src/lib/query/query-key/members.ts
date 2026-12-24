import type { MemberListQuery } from '@/lib/schema/members';

/** 상태·검색어·쪽마다 따로 캐시한다 */
export const memberKeys = {
  all: ['members'] as const,
  list: (query: MemberListQuery) => [...memberKeys.all, 'list', query] as const,
};
