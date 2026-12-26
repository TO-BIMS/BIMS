import { useQuery } from '@tanstack/react-query';

import { unconfirmedQueryOptions } from '@/lib/query/query-options/attendance';

export const useUnconfirmed = () => useQuery(unconfirmedQueryOptions());
