import { PageContainer } from '@repo/ui';
import { utcToKstDate } from '@repo/utils';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { ReportExports, ReportForm } from '@/components/pages/reports';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { cohortKeys, reportExportKeys } from '@/lib/query/query-key';
import { reportExportListQuerySchema } from '@/lib/schema/reports';
import { listAdminCohorts } from '@/lib/server/cohorts';
import { listReportExports } from '@/lib/server/reports';

export const generateMetadata = (): Metadata => createPageMetadata('보고서 출력');

const ReportsPage = async ({ searchParams }: PageProps<'/reports'>) => {
  const { role } = await requirePageAccess('REPORTS');
  const { page } = await searchParams;
  // 쪽 번호가 잘못됐으면 1쪽을 보여 준다
  const query =
    reportExportListQuerySchema.safeParse({ page }).data ?? reportExportListQuerySchema.parse({});

  // 키는 useReportExports·useCohorts와 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: reportExportKeys.list(query),
      queryFn: () => listReportExports(query),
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
          보고서 출력
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          기수별 출결 · 수강생 보고서를 파일로 내보냅니다.
        </p>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ReportForm today={utcToKstDate(new Date())} />
        <ReportExports query={query} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default ReportsPage;
