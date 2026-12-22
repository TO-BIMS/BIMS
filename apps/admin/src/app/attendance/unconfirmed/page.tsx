import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';

import { UnconfirmedFilters, UnconfirmedResult } from '@/components/pages/attendance';
import { getAdminSession, hasAdminRole } from '@/lib/auth';
import { attendanceKeys, cohortKeys } from '@/lib/query/query-key';
import { unconfirmedItemSchema } from '@/lib/schema/attendance';
import { listUnconfirmed } from '@/lib/server/attendance';
import { listAdminCohorts } from '@/lib/server/cohorts';

const UnconfirmedAttendancePage = async ({
  searchParams,
}: PageProps<'/attendance/unconfirmed'>) => {
  const params = await searchParams;
  // 빈 값은 "모두". 모르는 사유는 무시한다
  const query = {
    courseId: String(params.courseId ?? ''),
    cohortId: String(params.cohortId ?? ''),
    reason: unconfirmedItemSchema.shape.reason.safeParse(params.reason).data ?? '',
  };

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

  return (
    <PageContainer
      variant="admin"
      bgClassName="min-h-screen bg-bg-page"
      className="flex flex-col gap-24"
    >
      <header>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          미확인 출결
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          입실이나 퇴실 기록이 없는 출결이에요. 확인 후 확정해 주세요.
        </p>
      </header>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <UnconfirmedFilters {...query} />
        <UnconfirmedResult
          {...query}
          // SPEC: 08 ADM-12 "수강생 정보"는 super_admin·admin만 (2026-12-22 PM 결정)
          canViewStudent={hasAdminRole(role, ['super_admin', 'admin'])}
        />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default UnconfirmedAttendancePage;
