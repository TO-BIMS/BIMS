import type { ScheduleListQuery } from '@/lib/schema/schedules';

export const scheduleKeys = {
  all: ['schedules'] as const,
  list: (query: ScheduleListQuery) => [...scheduleKeys.all, 'list', query] as const,
};
