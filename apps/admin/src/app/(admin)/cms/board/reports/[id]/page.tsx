import { ApiError } from '@repo/api';
import { idParam } from '@repo/db/schemas';
import { buttonVariants, Icon, PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ReportReviewView } from '@/components/pages/board';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { postKeys, reportKeys } from '@/lib/query/query-key';
import { getAdminPostDetail, getAdminReport } from '@/lib/server/board';

export const generateMetadata = (): Metadata => createPageMetadata('신고 검토');

const CmsBoardReportPage = async ({
  params,
  searchParams,
}: PageProps<'/cms/board/reports/[id]'>) => {
  await requirePageAccess('BOARD');
  const { id } = await params;
  // 들어온 목록의 조건. 주소로 바로 들어왔으면 없다
  const list = (await searchParams).list?.toString() ?? 'tab=reports';

  // 형식이 틀린 id로 조회하면 DB 오류(500)가 나서 먼저 막는다
  if (!idParam.safeParse(id).success) notFound();
  const report = await getAdminReport(id).catch((error: unknown) => {
    // 없는 신고만 404로 보내고 DB 장애 등은 에러 화면으로 넘긴다
    if (error instanceof ApiError) return null;
    throw error;
  });
  if (!report) notFound();

  const queryClient = new QueryClient();
  queryClient.setQueryData(reportKeys.detail(id), report);
  // 삭제된 글은 조회할 수 없다
  if (report.targetState !== 'DELETED') {
    await queryClient.prefetchQuery({
      queryKey: postKeys.detail(report.post.id),
      queryFn: () => getAdminPostDetail(report.post.id),
    });
  }

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div className="flex flex-col items-start gap-16">
        <Link
          href={`/cms/board?${list}`}
          className={buttonVariants({ variant: 'link', className: 'text-15' })}
        >
          <Icon type="chevron-left" className="size-16" />
          목록으로
        </Link>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          신고 검토
        </h1>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ReportReviewView reportId={id} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CmsBoardReportPage;
