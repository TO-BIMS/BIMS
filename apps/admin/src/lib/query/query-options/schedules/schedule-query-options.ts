import { queryOptions } from '@tanstack/react-query';

import { getSchedules } from '@/api/schedules';
import { scheduleKeys } from '@/lib/query/query-key';
import type { ScheduleListQuery } from '@/lib/schema/schedules';

export const scheduleListQueryOptions = (query: ScheduleListQuery) =>
  queryOptions({ queryKey: scheduleKeys.list(query), queryFn: () => getSchedules(query) });
