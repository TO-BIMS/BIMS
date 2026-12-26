import { PageContainer } from '@repo/ui';
import { utcToKstDate } from '@repo/utils';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { ApplicationFilters, ApplicationsView } from '@/components/pages/applications';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { applicationKeys, cohortKeys } from '@/lib/query/query-key';
import { applicationListQuerySchema } from '@/lib/schema/applications';
import { listApplications } from '@/lib/server/applications';
import { listAdminCohorts } from '@/lib/server/cohorts';

export const generateMetadata = (): Metadata => createPageMetadata('신청 목록');

const ApplicationsPage = async ({ searchParams }: PageProps<'/applications'>) => {
  const { role } = await requirePageAccess('APPLICATIONS');
  // 주소의 조건이 잘못됐으면 전체 목록을 보여 준다
  const parsed = applicationListQuerySchema.safeParse(await searchParams);
  const query = parsed.data ?? applicationListQuerySchema.parse({});

  // 키는 useApplications·useCohorts와 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: applicationKeys.list(query),
      queryFn: () => listApplications(query),
    }),
    queryClient.prefetchQuery({
      queryKey: cohortKeys.list(),
      queryFn: () => listAdminCohorts(undefined, role),
    }),
  ]);

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          신청 목록
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          처리하면 포트폴리오 파일은 바로 삭제되고, 결과는 신청자에게 이메일로 안내됩니다.
        </p>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ApplicationFilters query={query} />
        <ApplicationsView query={query} today={utcToKstDate(new Date())} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default ApplicationsPage;
