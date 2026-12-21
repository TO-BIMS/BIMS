import { useQuery } from '@tanstack/react-query';

import { systemBlockQueryOptions } from '@/lib/query/query-options/dashboard';

export const useSystemBlock = () => useQuery(systemBlockQueryOptions());
