import { buttonVariants, PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import Link from 'next/link';

import { CohortsView } from '@/components/pages/cohorts';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { cohortKeys, courseKeys } from '@/lib/query/query-key';
import { listAdminCohorts } from '@/lib/server/cohorts';
import { listAdminCourses } from '@/lib/server/courses';
import { canAccess } from '@/lib/server/role-permissions';

export const generateMetadata = (): Metadata => createPageMetadata('기수');

const CohortsPage = async () => {
  const { role } = await requirePageAccess();
  // 조회는 모든 관리자, 등록·수정은 COHORTS_EDIT (21번)
  const canEdit = await canAccess(role, 'COHORTS_EDIT');

  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: cohortKeys.list(),
      queryFn: () => listAdminCohorts(undefined, role),
    }),
    queryClient.prefetchQuery({ queryKey: courseKeys.list(), queryFn: listAdminCourses }),
  ]);

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">기수</h1>
          <p className="mt-4 text-14 leading-[20px] text-text-secondary">
            {canEdit
              ? '기수를 저장하면 상세 페이지가 자동으로 만들어집니다.'
              : '담당 기수를 포함해 모든 기수를 조회만 할 수 있습니다.'}
          </p>
        </div>
        {canEdit && (
          <Link href="/cohorts/new" className={buttonVariants({})}>
            기수 등록
          </Link>
        )}
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CohortsView
          canEdit={canEdit}
          isSuperAdmin={role === 'super_admin'}
          webUrl={process.env.APP_BASE_URL}
        />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CohortsPage;
