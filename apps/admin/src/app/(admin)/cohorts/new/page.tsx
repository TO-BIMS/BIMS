import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { CohortForm } from '@/components/pages/cohorts';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { adminUserKeys, courseKeys } from '@/lib/query/query-key';
import { listAdminUserOptions } from '@/lib/server/admin-users';
import { listAdminCourses } from '@/lib/server/courses';

export const generateMetadata = (): Metadata => createPageMetadata('기수 등록');

const CohortNewPage = async () => {
  const { role } = await requirePageAccess('COHORTS_EDIT');
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({ queryKey: courseKeys.list(), queryFn: listAdminCourses }),
    queryClient.prefetchQuery({ queryKey: adminUserKeys.options(), queryFn: listAdminUserOptions }),
  ]);

  return (
    <PageContainer variant="admin">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CohortForm isSuperAdmin={role === 'super_admin'} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CohortNewPage;
