import { isoDateSchema } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import { utcToKstDate } from '@repo/utils';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';

import {
  AttendanceFilters,
  AttendanceHeader,
  AttendanceResult,
} from '@/components/pages/attendance';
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
import { pickSchedule } from '@/lib/utils/attendance';

const AttendancePage = async ({ searchParams }: PageProps<'/attendance'>) => {
  const params = await searchParams;
  const today = utcToKstDate(new Date());
  // 주소의 날짜가 잘못됐거나 미래면 오늘을 보여 준다
  const requestedDate = isoDateSchema.safeParse(params.date).data ?? today;
  const date = requestedDate > today ? today : requestedDate;
  const scheduleId = String(params.scheduleId ?? '');

  // 키는 화면의 훅과 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  const session = await getAdminSession(await headers());
  const role = session?.user.role;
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
  }

  // 처음 들어오면 개강일이 가장 늦은 진행 중 기수를 고른다(목록이 개강일 내림차순)
  const cohorts = queryClient.getQueryData<AdminCohortListItem[]>(cohortKeys.list()) ?? [];
  const cohort =
    params.cohortId === undefined
      ? cohorts.find((item) => item.status === 'IN_PROGRESS')
      : cohorts.find((item) => item.id === params.cohortId);

  if (cohort) {
    const optionsKey = attendanceKeys.options(cohort.id, date);
    await queryClient.prefetchQuery({
      queryKey: optionsKey,
      queryFn: () => getAttendanceOptions(cohort.id, date),
    });
    const options = queryClient.getQueryData<AttendanceOptions>(optionsKey);
    const schedule = pickSchedule(options?.schedules ?? [], scheduleId);
    if (schedule && !schedule.canceledAt) {
      await queryClient.prefetchQuery({
        queryKey: attendanceKeys.schedule(schedule.id),
        queryFn: () => getScheduleAttendance(schedule.id),
      });
    }
  }

  const query = {
    courseId: cohort?.courseId ?? String(params.courseId ?? ''),
    cohortId: cohort?.id ?? '',
    date,
    scheduleId,
  };

  return (
    <PageContainer
      variant="admin"
      bgClassName="min-h-screen bg-bg-page"
      className="flex flex-col gap-24"
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <AttendanceHeader />
        <AttendanceFilters {...query} today={today} />
        <AttendanceResult
          cohortId={query.cohortId}
          date={date}
          scheduleId={scheduleId}
          today={today}
        />
      </HydrationBoundary>
      <p className="text-13 leading-[18px] text-text-secondary">
        시간은 한국 시간, 판정은 서버 시각 기준이에요. 수강생 이름만 표시하고 다른 개인정보는 보여
        주지 않아요.
      </p>
    </PageContainer>
  );
};

export default AttendancePage;
