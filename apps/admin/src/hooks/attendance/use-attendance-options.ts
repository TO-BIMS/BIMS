import { useQuery } from '@tanstack/react-query';

import { attendanceOptionsQueryOptions } from '@/lib/query/query-options/attendance';

/** 기수를 고르기 전에는 요청하지 않는다 */
export const useAttendanceOptions = (cohortId: string, date: string) =>
  useQuery({ ...attendanceOptionsQueryOptions(cohortId, date), enabled: cohortId !== '' });
