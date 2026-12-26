import { ATTENDANCE_REFETCH_MS } from '@repo/db/constants';
import { useQuery } from '@tanstack/react-query';

import { scheduleAttendanceQueryOptions } from '@/lib/query/query-options/attendance';

/** 오늘 수업만 5초마다 다시 불러온다 (08번 "자동 반영") */
export const useScheduleAttendance = (scheduleId: string, isToday: boolean) =>
  useQuery({
    ...scheduleAttendanceQueryOptions(scheduleId),
    refetchInterval: isToday ? ATTENDANCE_REFETCH_MS : false,
  });
