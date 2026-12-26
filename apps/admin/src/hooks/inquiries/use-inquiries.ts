import { useQuery } from '@tanstack/react-query';

import { inquiryListQueryOptions } from '@/lib/query/query-options/inquiries';
import type { InquiryListQuery } from '@/lib/schema/inquiries';

export const useInquiries = (query: InquiryListQuery) => useQuery(inquiryListQueryOptions(query));
