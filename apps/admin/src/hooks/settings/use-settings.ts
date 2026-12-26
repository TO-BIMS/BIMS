import { useQuery } from '@tanstack/react-query';

import { settingsQueryOptions } from '@/lib/query/query-options/settings';

export const useSettings = () => useQuery(settingsQueryOptions());
