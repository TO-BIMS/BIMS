import { queryOptions } from '@tanstack/react-query';

import { getInquiries, getInquiry } from '@/api/inquiries';
import { inquiryKeys } from '@/lib/query/query-key';
import type { InquiryListQuery } from '@/lib/schema/inquiries';

export const inquiryListQueryOptions = (query: InquiryListQuery) =>
  queryOptions({
    queryKey: inquiryKeys.list(query),
    queryFn: () => getInquiries(query),
  });

export const inquiryDetailQueryOptions = (inquiryId: string) =>
  queryOptions({
    queryKey: inquiryKeys.detail(inquiryId),
    queryFn: () => getInquiry(inquiryId),
  });
