import { utcToKstDate } from '@repo/utils';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';

import { DashboardPage } from '@/components/pages/dashboard';
import { getAdminSession, hasAdminRole } from '@/lib/auth';
import { dashboardKeys } from '@/lib/query/query-key';
import { listAuditLogs } from '@/lib/server/audit';
import { getWeekBlock } from '@/lib/server/cohort-detail';
import {
  getCohortsBlock,
  getPendingBlock,
  getStudentsBlock,
  getTodayBlock,
} from '@/lib/server/dashboard';

// SPEC: 15 대시보드는 홈(/)에 둔다 (PM 결정)
const HomePage = async () => {
  const now = new Date();
  const session = await getAdminSession(await headers());
  const sessionRole = session?.user.role;
  const role = hasAdminRole(sessionRole) ? sessionRole : undefined;
  const queryClient = new QueryClient();

  // 블록마다 Route Handler와 같은 역할일 때만 미리 채운다 (15번 API 권한 표)
  if (role) {
    await Promise.all([
      queryClient.prefetchQuery({ queryKey: dashboardKeys.today(), queryFn: getTodayBlock }),
      queryClient.prefetchQuery({
        queryKey: dashboardKeys.pending(),
        queryFn: () => getPendingBlock(role),
      }),
      queryClient.prefetchQuery({
        queryKey: dashboardKeys.cohorts(),
        queryFn: () => getCohortsBlock(role),
      }),
      queryClient.prefetchQuery({
        queryKey: dashboardKeys.week(),
        queryFn: () => getWeekBlock(now),
      }),
      role !== 'manager' &&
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
      <DashboardPage role={role} today={utcToKstDate(now)} />
    </HydrationBoundary>
  );
};

export default HomePage;
