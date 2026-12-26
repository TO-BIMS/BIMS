import { ApiError } from '@repo/api';
import { idSchema } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import { CohortForm } from '@/components/pages/cohorts';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { adminUserKeys, courseKeys } from '@/lib/query/query-key';
import { listAdminUserOptions } from '@/lib/server/admin-users';
import { findCohort, toCohortDetail } from '@/lib/server/cohorts';
import { listAdminCourses } from '@/lib/server/courses';

export const generateMetadata = (): Metadata => createPageMetadata('기수 수정');

const CohortEditPage = async ({ params }: PageProps<'/cohorts/[id]/edit'>) => {
  const { role } = await requirePageAccess('COHORTS_EDIT');
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const cohort = await findCohort(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  // SPEC: 04 PM 결정(2026-12-24) 종료된 기수는 super_admin만 수정한다
  if (cohort.status === 'ENDED' && role !== 'super_admin') redirect('/cohorts');

  const queryClient = new QueryClient();
  const [detail] = await Promise.all([
    toCohortDetail(cohort, role),
    queryClient.prefetchQuery({ queryKey: courseKeys.list(), queryFn: listAdminCourses }),
    queryClient.prefetchQuery({ queryKey: adminUserKeys.options(), queryFn: listAdminUserOptions }),
  ]);

  return (
    <PageContainer variant="admin">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CohortForm
          cohort={detail}
          isSuperAdmin={role === 'super_admin'}
          webUrl={process.env.APP_BASE_URL}
        />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CohortEditPage;
