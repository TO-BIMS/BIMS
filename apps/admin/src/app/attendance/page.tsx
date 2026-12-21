import { utcToKstDate } from '@repo/utils';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';

import { AttendancePage } from '@/components/pages/attendance';
import { getAdminSession, hasAdminRole } from '@/lib/auth';
import { attendanceKeys, cohortKeys } from '@/lib/query/query-key';
import type { AttendanceOptions } from '@/lib/schema/attendance';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';
import {
  getAttendanceOptions,
  getScheduleAttendance,
  listUnconfirmed,
} from '@/lib/server/attendance';
import { listAdminCohorts } from '@/lib/server/cohorts';

const Page = async () => {
  const today = utcToKstDate(new Date());
  const session = await getAdminSession(await headers());
  const role = session?.user.role;
  const queryClient = new QueryClient();

  if (hasAdminRole(role)) {
    await Promise.all([
      queryClient.prefetchQuery({
        queryKey: cohortKeys.list(),
        queryFn: () => listAdminCohorts(undefined, role),
      }),
      queryClient.prefetchQuery({
        queryKey: attendanceKeys.unconfirmed(),
        queryFn: () => listUnconfirmed(),
      }),
    ]);

    // 처음 고르는 기수와 수업은 AttendancePage와 같다
    const cohorts = queryClient.getQueryData<AdminCohortListItem[]>(cohortKeys.list());
    const cohortId = cohorts?.find((cohort) => cohort.status === 'IN_PROGRESS')?.id;
    if (cohortId) {
      const optionsKey = attendanceKeys.options(cohortId, today);
      await queryClient.prefetchQuery({
        queryKey: optionsKey,
        queryFn: () => getAttendanceOptions(cohortId, today),
      });
      const options = queryClient.getQueryData<AttendanceOptions>(optionsKey);
      const schedule = options?.schedules.find((item) => item.canceledAt === null);
      if (schedule) {
        await queryClient.prefetchQuery({
          queryKey: attendanceKeys.schedule(schedule.id),
          queryFn: () => getScheduleAttendance(schedule.id),
        });
      }
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AttendancePage today={today} />
    </HydrationBoundary>
  );
};

export default Page;
