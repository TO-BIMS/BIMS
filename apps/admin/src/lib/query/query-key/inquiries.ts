import type { InquiryListQuery } from '@/lib/schema/inquiries';

export const inquiryKeys = {
  all: ['inquiries'] as const,
  lists: () => [...inquiryKeys.all, 'list'] as const,
  /** 필터·검색어·쪽마다 따로 캐시한다. 상태 변경·답변 뒤에는 lists()로 모두 무효화한다 */
  list: (query: InquiryListQuery) => [...inquiryKeys.lists(), query] as const,
  details: () => [...inquiryKeys.all, 'detail'] as const,
  detail: (inquiryId: string) => [...inquiryKeys.details(), inquiryId] as const,
};
