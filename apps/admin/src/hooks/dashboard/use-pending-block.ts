import { useQuery } from '@tanstack/react-query';

import { pendingBlockQueryOptions } from '@/lib/query/query-options/dashboard';

export const usePendingBlock = () => useQuery(pendingBlockQueryOptions());
