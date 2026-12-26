import { ApiError } from '@repo/api';
import { idSchema } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import { utcToKstDate } from '@repo/utils';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import {
  CohortAssignments,
  CohortBasicInfo,
  CohortDetailHeader,
  CohortDetailTabs,
  CohortMonitoring,
  CohortStudentList,
  CohortTeamProjects,
} from '@/components/pages/cohort-detail';
import { CalendarCreateButton, ScheduleCalendar } from '@/components/ui';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { cohortDetailKeys, cohortKeys, courseKeys, scheduleKeys } from '@/lib/query/query-key';
import type { Assignment } from '@/lib/schema/cohort-detail';
import {
  getCohortMonitor,
  listAssignments,
  listCohortStudents,
  listSubmissions,
  listTeamProjects,
} from '@/lib/server/cohort-detail';
import { findCohort, listAdminCohorts, toCohortDetail } from '@/lib/server/cohorts';
import { listAdminCourses } from '@/lib/server/courses';
import { canAccess } from '@/lib/server/role-permissions';
import { listSchedules } from '@/lib/server/schedules';
import { getMonthRange } from '@/lib/utils/schedules';

export const generateMetadata = (): Metadata => createPageMetadata('기수 상세');

const CohortDetailPage = async ({ params, searchParams }: PageProps<'/cohorts/[id]'>) => {
  const { role } = await requirePageAccess();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const record = await findCohort(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const { tab: tabParam } = await searchParams;
  const tab =
    tabParam === 'calendar' || tabParam === 'assignments' || tabParam === 'team-projects'
      ? tabParam
      : 'students';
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
  } else if (tab === 'assignments') {
    const queryKey = cohortDetailKeys.assignments(id);
    prefetches.push(
      queryClient.prefetchQuery({ queryKey, queryFn: () => listAssignments(id) }).then(async () => {
        // 처음 보이는 가장 최근 차수의 제출 표까지 채운다
        const latest = queryClient.getQueryData<Assignment[]>(queryKey)?.at(-1);
        if (!latest) return;
        await queryClient.prefetchQuery({
          queryKey: cohortDetailKeys.submissions(latest.id),
          queryFn: () => listSubmissions(latest.id),
        });
      }),
    );
  } else if (tab === 'team-projects') {
    prefetches.push(
      queryClient.prefetchQuery({
        queryKey: cohortDetailKeys.teamProjects(id),
        queryFn: () => listTeamProjects(id),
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
  const [cohort, canEditCohort, canEditSchedules, canEditAssignments, canViewStudents] =
    await Promise.all([
      toCohortDetail(record, role),
      canAccess(role, 'COHORTS_EDIT'),
      canAccess(role, 'SCHEDULES_EDIT'),
      canAccess(role, 'ASSIGNMENTS'),
      canAccess(role, 'STUDENTS_VIEW'),
      ...prefetches,
    ]);
  const cohortBadge = `${cohort.courseCode} ${cohort.number}`;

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
        {tab === 'assignments' && (
          <CohortAssignments cohortId={id} cohortBadge={cohortBadge} canEdit={canEditAssignments} />
        )}
        {tab === 'team-projects' && (
          <CohortTeamProjects
            cohortId={id}
            cohortBadge={cohortBadge}
            canEdit={canEditAssignments}
          />
        )}
        {(tab === 'students' || tab === 'calendar') && (
          <CohortDetailTabs
            cohortId={id}
            tab={tab}
            action={
              tab === 'calendar' &&
              canEditSchedules && <CalendarCreateButton cohortId={id} today={today} size="md" />
            }
          />
        )}
        {tab === 'students' && (
          <CohortStudentList cohortId={id} canViewStudents={canViewStudents} />
        )}
        {tab === 'calendar' && (
          <ScheduleCalendar cohortId={id} today={today} canEdit={canEditSchedules} />
        )}
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CohortDetailPage;
