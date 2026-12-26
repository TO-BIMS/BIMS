import { Notice, PageContainer } from '@repo/ui';
import { utcToKstDate } from '@repo/utils';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { CalendarFilters } from '@/components/pages/calendar';
import { CalendarCreateButton, ScheduleCalendar } from '@/components/ui';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { cohortKeys, courseKeys, scheduleKeys } from '@/lib/query/query-key';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';
import { listAdminCohorts } from '@/lib/server/cohorts';
import { listAdminCourses } from '@/lib/server/courses';
import { canAccess } from '@/lib/server/role-permissions';
import { listSchedules } from '@/lib/server/schedules';
import { getMonthRange } from '@/lib/utils/schedules';

export const generateMetadata = (): Metadata => createPageMetadata('캘린더');

const CalendarPage = async ({ searchParams }: PageProps<'/calendar'>) => {
  const { role } = await requirePageAccess();
  const params = await searchParams;
  const today = utcToKstDate(new Date());
  // 조회는 모든 관리자, 등록·수정·삭제는 SCHEDULES_EDIT (21번)
  const canEdit = await canAccess(role, 'SCHEDULES_EDIT');

  // 키는 화면의 훅과 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: cohortKeys.list(),
      queryFn: () => listAdminCohorts(undefined, role),
    }),
    queryClient.prefetchQuery({ queryKey: courseKeys.list(), queryFn: listAdminCourses }),
  ]);
  // 주소의 기수가 목록에 없으면 주요 일정을 보여 준다
  const cohorts = queryClient.getQueryData<AdminCohortListItem[]>(cohortKeys.list()) ?? [];
  const cohort = cohorts.find((item) => item.id === params.cohortId);
  const query = {
    courseId: cohort?.courseId ?? String(params.courseId ?? ''),
    cohortId: cohort?.id ?? '',
  };

  const range = getMonthRange(today.slice(0, 7));
  const listQuery = cohort ? { cohortId: cohort.id, ...range } : range;
  await queryClient.prefetchQuery({
    queryKey: scheduleKeys.list(listQuery),
    queryFn: () => listSchedules(listQuery),
  });

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <header className="flex items-center justify-between">
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">캘린더</h1>
        {canEdit && (
          <CalendarCreateButton
            cohortId={cohort?.id ?? null}
            today={today}
            disabled={query.courseId !== '' && !cohort}
          />
        )}
      </header>
      <Notice
        tone="info"
        title={
          canEdit
            ? '출석 · 지각 · 조퇴 · 퇴실 판정은 이 일정의 시작 · 종료 시각을 기준으로 동작합니다.'
            : '조회만 가능합니다'
        }
      />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ScheduleCalendar cohortId={cohort?.id ?? null} today={today} canEdit={canEdit}>
          <CalendarFilters {...query} />
        </ScheduleCalendar>
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CalendarPage;
