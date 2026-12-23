import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';

import { AdminSidebar, AdminTopbar } from '@/components/ui';
import { getAdminSession, hasAdminRole } from '@/lib/auth';
import { adminUserKeys, dashboardKeys } from '@/lib/query/query-key';
import { getAdminMe } from '@/lib/server/admin-users';
import { getPendingBlock } from '@/lib/server/dashboard';

/** ADM-00 공통 레이아웃. 사이드바가 없는 화면(/login, /cms/preview)은 이 그룹 밖에 둔다 (03번) */
const AdminLayout = async ({ children }: Readonly<{ children: ReactNode }>) => {
  const queryClient = new QueryClient();
  const session = await getAdminSession(await headers());
  const role = session?.user.role;
  if (session && hasAdminRole(role)) {
    await Promise.all([
      queryClient.prefetchQuery({
        queryKey: adminUserKeys.me(),
        queryFn: () => getAdminMe(session.user, role),
      }),
      queryClient.prefetchQuery({
        queryKey: dashboardKeys.pending(),
        queryFn: () => getPendingBlock(role),
      }),
    ]);
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {/* 38 = 맨 위 데모 배너 높이 */}
      <div className="flex min-h-[calc(100dvh-38px)] bg-bg-page">
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <AdminTopbar />
          <main>{children}</main>
        </div>
      </div>
    </HydrationBoundary>
  );
};

export default AdminLayout;
