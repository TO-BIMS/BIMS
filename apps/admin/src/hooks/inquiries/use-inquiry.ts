import { useQuery } from '@tanstack/react-query';

import { inquiryDetailQueryOptions } from '@/lib/query/query-options/inquiries';

export const useInquiry = (inquiryId: string) => useQuery(inquiryDetailQueryOptions(inquiryId));
