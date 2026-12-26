import { queryOptions } from '@tanstack/react-query';

import { getSettings } from '@/api/settings';
import { settingsKeys } from '@/lib/query/query-key';

export const settingsQueryOptions = () =>
  queryOptions({ queryKey: settingsKeys.all, queryFn: getSettings });
