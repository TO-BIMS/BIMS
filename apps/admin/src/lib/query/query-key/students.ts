import type { StudentListQuery } from '@/lib/schema/students';

/** 목록은 필터·검색어·쪽마다, 출결은 쪽마다 따로 캐시한다 */
export const studentKeys = {
  all: ['students'] as const,
  list: (query: StudentListQuery) => [...studentKeys.all, 'list', query] as const,
  detail: (id: string) => [...studentKeys.all, 'detail', id] as const,
  attendance: (id: string, page: number) => [...studentKeys.all, 'attendance', id, page] as const,
};
