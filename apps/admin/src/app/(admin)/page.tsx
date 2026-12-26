import { utcToKstDate } from '@repo/utils';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { DashboardPage } from '@/components/pages/dashboard';
import { getAdminSession, hasAdminRole } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { dashboardKeys } from '@/lib/query/query-key';
import { listAuditLogs } from '@/lib/server/audit';
import { getWeekBlock } from '@/lib/server/cohort-detail';
import { getCohortsBlock, getStudentsBlock, getTodayBlock } from '@/lib/server/dashboard';
import { getPermissionsOf } from '@/lib/server/role-permissions';

export const generateMetadata = (): Metadata => createPageMetadata('대시보드');

// SPEC: 15 대시보드는 홈(/)에 둔다 (PM 결정)
const HomePage = async () => {
  const now = new Date();
  const session = await getAdminSession(await headers());
  // 권한이 없을 때 돌아오는 곳이라 requirePageAccess를 쓰지 않는다(무한 이동)
  if (!session) redirect('/login');
  const sessionRole = session.user.role;
  const role = hasAdminRole(sessionRole) ? sessionRole : undefined;
  const permissions = role ? await getPermissionsOf(role) : [];
  const queryClient = new QueryClient();

  // 처리 대기는 메뉴도 쓰므로 공통 레이아웃이 미리 채운다. 블록마다 Route Handler와 같은 권한일 때만 미리 채운다 (15번 API 권한 표)
  if (role) {
    await Promise.all([
      queryClient.prefetchQuery({ queryKey: dashboardKeys.today(), queryFn: getTodayBlock }),
      queryClient.prefetchQuery({
        queryKey: dashboardKeys.cohorts(),
        queryFn: () => getCohortsBlock(role),
      }),
      queryClient.prefetchQuery({
        queryKey: dashboardKeys.week(),
        queryFn: () => getWeekBlock(now),
      }),
      permissions.includes('STUDENTS_VIEW') &&
        queryClient.prefetchQuery({
          queryKey: dashboardKeys.students(),
          queryFn: getStudentsBlock,
        }),
      role === 'super_admin' &&
        queryClient.prefetchQuery({
          queryKey: dashboardKeys.system(),
          queryFn: async () => ({ logs: (await listAuditLogs({ page: 1, limit: 5 })).data }),
        }),
    ]);
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardPage role={role} permissions={permissions} today={utcToKstDate(now)} />
    </HydrationBoundary>
  );
};

export default HomePage;
