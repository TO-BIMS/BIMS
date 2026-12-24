import { ApiError } from '@repo/api';
import { idSchema } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import { utcToKstDate } from '@repo/utils';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';

import {
  CohortBasicInfo,
  CohortDetailHeader,
  CohortDetailTabs,
  CohortMonitoring,
  CohortStudentList,
} from '@/components/pages/cohort-detail';
import { CalendarCreateButton, ScheduleCalendar } from '@/components/ui';
import { requirePageAccess } from '@/lib/auth';
import { cohortDetailKeys, cohortKeys, courseKeys, scheduleKeys } from '@/lib/query/query-key';
import { getCohortMonitor, listCohortStudents } from '@/lib/server/cohort-detail';
import { findCohort, listAdminCohorts, toCohortDetail } from '@/lib/server/cohorts';
import { listAdminCourses } from '@/lib/server/courses';
import { canAccess } from '@/lib/server/role-permissions';
import { listSchedules } from '@/lib/server/schedules';
import { getMonthRange } from '@/lib/utils/schedules';

const CohortDetailPage = async ({ params, searchParams }: PageProps<'/cohorts/[id]'>) => {
  const { role } = await requirePageAccess();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const record = await findCohort(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const tab = (await searchParams).tab === 'calendar' ? 'calendar' : 'students';
  const today = utcToKstDate(new Date());

  // 키는 화면의 훅과 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  const prefetches = [
    queryClient.prefetchQuery({
      queryKey: cohortDetailKeys.monitor(id),
      queryFn: () => getCohortMonitor(id, role),
    }),
  ];
  if (tab === 'students') {
    prefetches.push(
      queryClient.prefetchQuery({
        queryKey: cohortDetailKeys.students(id),
        queryFn: () => listCohortStudents(id),
      }),
    );
  } else {
    const query = { cohortId: id, ...getMonthRange(today.slice(0, 7)) };
    prefetches.push(
      queryClient.prefetchQuery({
        queryKey: scheduleKeys.list(query),
        queryFn: () => listSchedules(query),
      }),
      queryClient.prefetchQuery({
        queryKey: cohortKeys.list(),
        queryFn: () => listAdminCohorts(undefined, role),
      }),
      queryClient.prefetchQuery({ queryKey: courseKeys.list(), queryFn: listAdminCourses }),
    );
  }
  const [cohort, canEditCohort, canEditSchedules] = await Promise.all([
    toCohortDetail(record, role),
    canAccess(role, 'COHORTS_EDIT'),
    canAccess(role, 'SCHEDULES_EDIT'),
    ...prefetches,
  ]);

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CohortDetailHeader
          cohort={cohort}
          canEdit={canEditCohort}
          isSuperAdmin={role === 'super_admin'}
        />
        <CohortBasicInfo cohort={cohort} />
        <CohortMonitoring cohortId={id} today={today} />
        <CohortDetailTabs
          cohortId={id}
          tab={tab}
          action={
            tab === 'calendar' &&
            canEditSchedules && <CalendarCreateButton cohortId={id} today={today} />
          }
        />
        {tab === 'students' ? (
          <CohortStudentList cohortId={id} />
        ) : (
          <ScheduleCalendar cohortId={id} today={today} canEdit={canEditSchedules} />
        )}
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CohortDetailPage;
