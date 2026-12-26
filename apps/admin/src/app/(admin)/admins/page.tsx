import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { headers } from 'next/headers';

import { AdminUserCreateButton, AdminUsersView } from '@/components/pages/admin-users';
import { RolePermissionsSection } from '@/components/pages/role-permissions';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { adminUserKeys, rolePermissionKeys } from '@/lib/query/query-key';
import { listAdminUsers } from '@/lib/server/admin-users';
import { getRolePermissions } from '@/lib/server/role-permissions';

export const generateMetadata = (): Metadata => createPageMetadata('관리자 계정');

const AdminsPage = async () => {
  await requirePageAccess('super_admin');
  const requestHeaders = await headers();
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: adminUserKeys.list(),
      queryFn: () => listAdminUsers(requestHeaders),
    }),
    queryClient.prefetchQuery({
      queryKey: rolePermissionKeys.all,
      queryFn: getRolePermissions,
    }),
  ]);

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
              관리자 계정
            </h1>
            <p className="mt-4 text-14 leading-[20px] text-text-secondary">
              super_admin만 관리자 계정을 만들고 역할을 바꿀 수 있습니다.
            </p>
          </div>
          <AdminUserCreateButton />
        </div>
        <AdminUsersView />
        <RolePermissionsSection />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default AdminsPage;
