import { useQuery } from '@tanstack/react-query';

import { scheduleListQueryOptions } from '@/lib/query/query-options/schedules';
import type { ScheduleListQuery } from '@/lib/schema/schedules';

// SPEC: ADM-06 담당 팀원 결정(2026-12-22) 불러오기에 실패하면 global-error로 넘긴다
export const useSchedules = (query: ScheduleListQuery) =>
  useQuery({ ...scheduleListQueryOptions(query), throwOnError: true });
