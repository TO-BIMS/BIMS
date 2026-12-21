import { queryOptions } from '@tanstack/react-query';

import { getAttendanceOptions, getScheduleAttendance, getUnconfirmed } from '@/api/attendance';
import { attendanceKeys } from '@/lib/query/query-key';

export const attendanceOptionsQueryOptions = (cohortId: string, date: string) =>
  queryOptions({
    queryKey: attendanceKeys.options(cohortId, date),
    queryFn: () => getAttendanceOptions(cohortId, date),
  });

export const scheduleAttendanceQueryOptions = (scheduleId: string) =>
  queryOptions({
    queryKey: attendanceKeys.schedule(scheduleId),
    queryFn: () => getScheduleAttendance(scheduleId),
  });

export const unconfirmedQueryOptions = () =>
  queryOptions({ queryKey: attendanceKeys.unconfirmed(), queryFn: getUnconfirmed });
